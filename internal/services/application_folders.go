package services

import (
	"database/sql"
	"errors"
	"fmt"
	"strings"

	"phd-command-center/internal/models"
)

func buildFolderTitle(programmeName string, programName string, professorName string, topic string, universityName string) string {
	if clean(programmeName) != "" {
		return clean(programmeName)
	}
	if clean(programName) != "" {
		return clean(programName)
	}
	if clean(professorName) != "" && clean(topic) != "" {
		return clean(professorName) + " - " + clean(topic)
	}
	if clean(topic) != "" {
		return clean(topic)
	}
	if clean(universityName) != "" {
		return clean(universityName)
	}
	return "Untitled application"
}

func resolveNextAction(status string, requested string, source string) (generated string, manual string, resolvedSource string, current string) {
	requested = clean(requested)
	source = clean(source)
	if source == "manual" && requested != "" {
		return "", requested, "manual", requested
	}
	return "", "", "generated", ""
}

func applicationProgrammeName(input models.ApplicationFolderInput) string {
	return valueOr(input.ProgrammeName, input.ProgramName)
}

func applicationHasScholarship(input models.ApplicationFolderInput) bool {
	if input.HasScholarship {
		return true
	}
	return clean(input.ScholarshipID) != "" || clean(input.ScholarshipName) != ""
}

func (s *Store) CreateApplicationFolder(input models.ApplicationFolderInput) (models.ApplicationFolder, error) {
	countryID, _, err := s.ensureCountry(input.CountryID, input.CountryName)
	if err != nil {
		return models.ApplicationFolder{}, err
	}
	universityID, universityName, err := s.ensureUniversity(input.UniversityID, input.UniversityName, countryID)
	if err != nil {
		return models.ApplicationFolder{}, err
	}
	programID := clean(input.ProgramID)
	programName := applicationProgrammeName(input)
	if programID != "" && programName == "" {
		_ = s.database.Conn.QueryRow("SELECT program_name FROM programs WHERE id = ?", programID).Scan(&programName)
	}
	professorID, professorName, err := s.ensureProfessor(input.PrimaryProfessorID, input.ProfessorName, universityID)
	if err != nil {
		return models.ApplicationFolder{}, err
	}

	id := newID()
	stamp := now()
	status := valueOr(input.Status, "Idea")
	priority := valueOr(input.Priority, "Medium")
	programmeName := applicationProgrammeName(input)
	title := valueOr(input.DisplayTitleOverride, buildFolderTitle(programmeName, programName, professorName, input.ResearchTopic, universityName))
	nextGenerated, nextManual, nextSource, nextAction := resolveNextAction(status, input.NextAction, input.NextActionSource)
	hasScholarship := applicationHasScholarship(input)

	_, err = s.database.Conn.Exec(`
INSERT INTO application_folders(
  id, title, display_title, display_title_override, country_id, university_id, department_id, program_id, lab_id,
  primary_professor_id, scholarship_id, research_topic, application_style,
  funding_status, official_url, priority, fit_score, status, deadline, next_action, next_action_generated, next_action_manual, next_action_source, notes,
  programme_name, programme_degree_level, programme_url, programme_application_url, programme_funding_url, programme_intake,
  programme_requirements, programme_ielts_requirement, programme_gre_requirement, programme_supervisor_required,
  has_scholarship, scholarship_name, scholarship_funding_type, scholarship_amount, scholarship_coverage, scholarship_eligibility,
  scholarship_application_url, scholarship_required_documents, scholarship_deadline, legacy_title, source_program_id, source_scholarship_id,
  created_at, updated_at
) VALUES (
  ?, ?, ?, ?, ?, ?, ?, ?, ?,
  ?, ?, ?, ?,
  ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
  ?, ?, ?, ?, ?, ?,
  ?, ?, ?, ?,
  ?, ?, ?, ?, ?, ?,
  ?, ?, ?, ?, ?, ?,
  ?, ?
)
`, id, title, title, nullable(input.DisplayTitleOverride), countryID, universityID, nullable(input.DepartmentID), nullable(programID), nullable(input.LabID),
		nullable(professorID), nullable(input.ScholarshipID), nullable(input.ResearchTopic), nullable(input.ApplicationStyle),
		valueOr(input.FundingStatus, "Unknown"), nullable(input.OfficialURL), priority, input.FitScore, status, nullable(input.Deadline), nullable(nextAction), nullable(nextGenerated), nullable(nextManual), nextSource, nullable(input.Notes),
		nullable(programmeName), nullable(input.ProgrammeDegreeLevel), nullable(input.ProgrammeURL), nullable(input.ProgrammeApplicationURL), nullable(input.ProgrammeFundingURL), nullable(input.ProgrammeIntake),
		nullable(input.ProgrammeRequirements), nullable(input.ProgrammeIELTSRequirement), nullable(input.ProgrammeGRERequirement), boolInt(input.ProgrammeSupervisorRequired),
		boolInt(hasScholarship), nullable(input.ScholarshipName), nullable(input.ScholarshipFundingType), nullable(input.ScholarshipAmount), nullable(input.ScholarshipCoverage), nullable(input.ScholarshipEligibility),
		nullable(input.ScholarshipApplicationURL), nullable(input.ScholarshipRequiredDocuments), nullable(input.ScholarshipDeadline), nullable(input.LegacyTitle), nullable(valueOr(input.SourceProgramID, programID)), nullable(valueOr(input.SourceScholarshipID, input.ScholarshipID)),
		stamp, stamp)
	if err != nil {
		return models.ApplicationFolder{}, err
	}

	if professorID != "" {
		_, _ = s.database.Conn.Exec(`
INSERT INTO folder_professors(id, folder_id, professor_id, role, outreach_stage, created_at, updated_at)
VALUES (?, ?, ?, 'primary supervisor', 'Not contacted', ?, ?)
`, newID(), id, professorID, stamp, stamp)
	}

	folder, err := s.GetApplicationFolderRow(id)
	if err != nil {
		return models.ApplicationFolder{}, err
	}
	vaultPath, err := s.vault.CreateApplicationFolderVault(folder, universityName, professorName)
	if err != nil {
		return models.ApplicationFolder{}, err
	}
	stamp = now()
	_, _ = s.database.Conn.Exec("UPDATE application_folders SET vault_path = ?, updated_at = ? WHERE id = ?", vaultPath, stamp, id)
	_, _ = s.database.Conn.Exec(`
INSERT INTO vault_files(id, entity_type, entity_id, file_path, file_role, status, last_synced_at, created_at, updated_at)
VALUES (?, 'application', ?, ?, 'folder_root', 'active', ?, ?, ?)
`, newID(), id, vaultPath, stamp, stamp, stamp)
	_ = s.setSetting("last_vault_sync", stamp)
	_ = s.insertTimeline("application", id, id, "created", "Application created", title)
	s.upsertSearch("application", id, title, strings.Join([]string{input.ResearchTopic, input.Notes, programmeName, input.ScholarshipName, input.FundingStatus}, " "))
	_ = s.syncOpportunitySetupTasks(id, input)
	_ = s.refreshOpportunityWorkflow(id)

	return s.GetApplicationFolderRow(id)
}

func (s *Store) UpdateApplicationFolder(id string, input models.ApplicationFolderInput) (models.ApplicationFolder, error) {
	if clean(id) == "" {
		return models.ApplicationFolder{}, errors.New("folder id is required")
	}
	existing, err := s.GetApplicationFolderRow(id)
	if err != nil {
		return models.ApplicationFolder{}, err
	}

	countryID := existing.CountryID
	if clean(input.CountryID) != "" || clean(input.CountryName) != "" {
		countryID, _, err = s.ensureCountry(input.CountryID, valueOr(input.CountryName, existing.CountryName))
		if err != nil {
			return models.ApplicationFolder{}, err
		}
	}

	universityID := existing.UniversityID
	if clean(input.UniversityID) != "" || clean(input.UniversityName) != "" {
		universityID, _, err = s.ensureUniversity(input.UniversityID, valueOr(input.UniversityName, existing.UniversityName), countryID)
		if err != nil {
			return models.ApplicationFolder{}, err
		}
	}

	programID := clean(input.ProgramID)
	programName := applicationProgrammeName(input)
	if programID != "" && programName == "" {
		_ = s.database.Conn.QueryRow("SELECT program_name FROM programs WHERE id = ?", programID).Scan(&programName)
	}

	professorID := existing.PrimaryProfessorID
	professorName := existing.PrimaryProfessorName
	if clean(input.PrimaryProfessorID) == "" && clean(input.ProfessorName) == "" {
		professorID = ""
		professorName = ""
	} else if clean(input.PrimaryProfessorID) != "" {
		professorID = clean(input.PrimaryProfessorID)
		professorName = clean(input.ProfessorName)
		if professorName == "" {
			_ = s.database.Conn.QueryRow("SELECT full_name FROM professors WHERE id = ?", professorID).Scan(&professorName)
		}
	} else if clean(input.ProfessorName) != "" {
		professorID, professorName, err = s.ensureProfessor("", input.ProfessorName, universityID)
		if err != nil {
			return models.ApplicationFolder{}, err
		}
	}

	status := valueOr(input.Status, existing.Status)
	programmeName := applicationProgrammeName(input)
	title := valueOr(input.DisplayTitleOverride, buildFolderTitle(programmeName, programName, professorName, valueOr(input.ResearchTopic, existing.ResearchTopic), valueOr(input.UniversityName, existing.UniversityName)))
	nextGenerated, nextManual, nextSource, nextAction := resolveNextAction(status, input.NextAction, input.NextActionSource)
	hasScholarship := applicationHasScholarship(input)

	stamp := now()
	_, err = s.database.Conn.Exec(`
UPDATE application_folders SET
  title = ?, display_title = ?, display_title_override = ?, country_id = ?, university_id = ?, department_id = ?, program_id = ?, lab_id = ?,
  primary_professor_id = ?, scholarship_id = ?, research_topic = ?, application_style = ?,
  funding_status = ?, official_url = ?, priority = ?, fit_score = ?, status = ?, deadline = ?, next_action = ?, next_action_generated = ?, next_action_manual = ?, next_action_source = ?, notes = ?,
  programme_name = ?, programme_degree_level = ?, programme_url = ?, programme_application_url = ?, programme_funding_url = ?, programme_intake = ?,
  programme_requirements = ?, programme_ielts_requirement = ?, programme_gre_requirement = ?, programme_supervisor_required = ?,
  has_scholarship = ?, scholarship_name = ?, scholarship_funding_type = ?, scholarship_amount = ?, scholarship_coverage = ?, scholarship_eligibility = ?,
  scholarship_application_url = ?, scholarship_required_documents = ?, scholarship_deadline = ?, source_program_id = ?, source_scholarship_id = ?, updated_at = ?
WHERE id = ?
`, title, title, nullable(input.DisplayTitleOverride), countryID, universityID, nullable(input.DepartmentID), nullable(programID), nullable(input.LabID),
		nullable(professorID), nullable(input.ScholarshipID), nullable(input.ResearchTopic), nullable(input.ApplicationStyle),
		valueOr(input.FundingStatus, existing.FundingStatus), nullable(valueOr(input.OfficialURL, existing.OfficialURL)), valueOr(input.Priority, existing.Priority), input.FitScore, status,
		nullable(input.Deadline), nullable(nextAction), nullable(nextGenerated), nullable(nextManual), nextSource, nullable(input.Notes),
		nullable(programmeName), nullable(input.ProgrammeDegreeLevel), nullable(input.ProgrammeURL), nullable(input.ProgrammeApplicationURL), nullable(input.ProgrammeFundingURL), nullable(input.ProgrammeIntake),
		nullable(input.ProgrammeRequirements), nullable(input.ProgrammeIELTSRequirement), nullable(input.ProgrammeGRERequirement), boolInt(input.ProgrammeSupervisorRequired),
		boolInt(hasScholarship), nullable(input.ScholarshipName), nullable(input.ScholarshipFundingType), nullable(input.ScholarshipAmount), nullable(input.ScholarshipCoverage), nullable(input.ScholarshipEligibility),
		nullable(input.ScholarshipApplicationURL), nullable(input.ScholarshipRequiredDocuments), nullable(input.ScholarshipDeadline), nullable(valueOr(input.SourceProgramID, programID)), nullable(valueOr(input.SourceScholarshipID, input.ScholarshipID)), stamp, id)
	if err != nil {
		return models.ApplicationFolder{}, err
	}

	if professorID != "" {
		if err := s.linkProfessorToFolder(id, professorID, "primary supervisor"); err != nil {
			return models.ApplicationFolder{}, err
		}
	}

	_ = s.insertTimeline("application", id, id, "updated", "Application updated", title)
	s.upsertSearch("application", id, title, strings.Join([]string{input.ResearchTopic, input.Notes, programmeName, input.ScholarshipName, input.FundingStatus}, " "))
	_ = s.syncOpportunitySetupTasks(id, input)
	_ = s.refreshOpportunityWorkflow(id)
	return s.GetApplicationFolderRow(id)
}

func (s *Store) linkProfessorToFolder(folderID string, professorID string, role string) error {
	folderID = clean(folderID)
	professorID = clean(professorID)
	if folderID == "" || professorID == "" {
		return nil
	}
	role = valueOr(role, "supervisor")
	if count(s.database.Conn, "SELECT COUNT(*) FROM folder_professors WHERE folder_id = ? AND professor_id = ?", folderID, professorID) > 0 {
		_, err := s.database.Conn.Exec("UPDATE folder_professors SET role = ?, updated_at = ? WHERE folder_id = ? AND professor_id = ?", role, now(), folderID, professorID)
		return err
	}
	stamp := now()
	_, err := s.database.Conn.Exec(`
INSERT INTO folder_professors(id, folder_id, professor_id, role, outreach_stage, created_at, updated_at)
VALUES (?, ?, ?, ?, 'Not contacted', ?, ?)
`, newID(), folderID, professorID, role, stamp, stamp)
	return err
}

func (s *Store) LinkProfessorToFolder(folderID string, professorID string) (models.Professor, error) {
	if clean(folderID) == "" || clean(professorID) == "" {
		return models.Professor{}, errors.New("folder id and professor id are required")
	}
	folder, err := s.GetApplicationFolderRow(folderID)
	if err != nil {
		return models.Professor{}, err
	}
	professor, err := s.GetProfessorRow(professorID)
	if err != nil {
		return models.Professor{}, err
	}
	if err := s.linkProfessorToFolder(folderID, professorID, "supervisor"); err != nil {
		return models.Professor{}, err
	}
	if folder.PrimaryProfessorID == "" {
		_, _ = s.database.Conn.Exec("UPDATE application_folders SET primary_professor_id = ?, updated_at = ? WHERE id = ?", professorID, now(), folderID)
	}
	_ = s.insertTimeline("professor", professorID, folderID, "linked", "Professor linked to application", professor.FullName)
	_ = s.ensureGeneratedTask(models.TaskInput{
		Title:           "Add/read professor papers",
		FolderID:        folderID,
		ProfessorID:     professorID,
		Priority:        "High",
		ActionType:      "Read paper",
		ActionKey:       "add_professor_papers",
		GeneratedByRule: "professor_added",
	}, "professor_added")
	_ = s.refreshOpportunityWorkflow(folderID)
	return professor, nil
}

func (s *Store) AddProfessorToFolder(folderID string, input models.ProfessorInput) (models.Professor, error) {
	folder, err := s.GetApplicationFolderRow(folderID)
	if err != nil {
		return models.Professor{}, err
	}
	if clean(input.UniversityID) == "" && clean(input.UniversityName) == "" {
		input.UniversityID = folder.UniversityID
		input.UniversityName = folder.UniversityName
	}
	professor, err := s.CreateProfessor(input)
	if err != nil {
		return models.Professor{}, err
	}
	if folder.PrimaryProfessorID == "" {
		_, _ = s.database.Conn.Exec("UPDATE application_folders SET primary_professor_id = ?, updated_at = ? WHERE id = ?", professor.ID, now(), folderID)
	}
	if err := s.linkProfessorToFolder(folderID, professor.ID, "supervisor"); err != nil {
		return models.Professor{}, err
	}
	_ = s.insertTimeline("professor", professor.ID, folderID, "linked", "Professor linked to application", professor.FullName)
	_ = s.ensureGeneratedTask(models.TaskInput{
		Title:           "Add/read professor papers",
		FolderID:        folderID,
		ProfessorID:     professor.ID,
		Priority:        "High",
		ActionType:      "Read paper",
		ActionKey:       "add_professor_papers",
		GeneratedByRule: "professor_added",
	}, "professor_added")
	_ = s.refreshOpportunityWorkflow(folderID)
	return professor, nil
}

func (s *Store) ArchiveApplicationFolder(id string) error {
	if clean(id) == "" {
		return errors.New("folder id is required")
	}
	_, err := s.database.Conn.Exec(`
UPDATE application_folders SET status = 'Archived', updated_at = ? WHERE id = ?
`, now(), id)
	if err != nil {
		return err
	}
	return s.insertTimeline("application", id, id, "archived", "Application archived", "")
}

func (s *Store) ListApplicationFolders() ([]models.ApplicationFolder, error) {
	rows, err := s.database.Conn.Query(applicationFolderSelect + `
ORDER BY
  CASE WHEN af.status IN ('Archived', 'Closed') THEN 1 ELSE 0 END,
  CASE af.priority WHEN 'High' THEN 0 WHEN 'Medium' THEN 1 ELSE 2 END,
  coalesce(af.deadline, '9999-12-31') ASC,
  af.updated_at DESC
`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	folders, err := scanApplicationFolders(rows)
	if err != nil {
		return nil, err
	}
	for index := range folders {
		if folders[index].NextActionSource == "manual" {
			continue
		}
		if action, err := s.computeNextActionForFolderID(folders[index].ID); err == nil && action != "" {
			folders[index].NextActionGenerated = action
			folders[index].NextAction = action
		}
	}
	return folders, nil
}

func (s *Store) GetApplicationFolderRow(id string) (models.ApplicationFolder, error) {
	row := s.database.Conn.QueryRow(applicationFolderSelect+"WHERE af.id = ?", id)
	return scanApplicationFolder(row)
}

func (s *Store) GetApplicationFolder(id string) (models.ApplicationFolderDetail, error) {
	folder, err := s.GetApplicationFolderRow(id)
	if err != nil {
		return models.ApplicationFolderDetail{}, err
	}

	professors, err := s.listProfessorsForFolder(id)
	if err != nil {
		return models.ApplicationFolderDetail{}, fmt.Errorf("list folder professors: %w", err)
	}
	documents, err := s.listDocumentsForFolder(id)
	if err != nil {
		return models.ApplicationFolderDetail{}, fmt.Errorf("list folder documents: %w", err)
	}
	publications, err := s.listPublicationsForFolder(id)
	if err != nil {
		return models.ApplicationFolderDetail{}, fmt.Errorf("list folder publications: %w", err)
	}
	emails, err := s.listEmailsForFolder(id)
	if err != nil {
		return models.ApplicationFolderDetail{}, fmt.Errorf("list folder emails: %w", err)
	}
	tasks, err := s.listTasksForFolder(id)
	if err != nil {
		return models.ApplicationFolderDetail{}, fmt.Errorf("list folder tasks: %w", err)
	}
	timeline, err := s.listTimelineForFolder(id)
	if err != nil {
		return models.ApplicationFolderDetail{}, fmt.Errorf("list folder timeline: %w", err)
	}
	outreach, err := s.listOpportunityProfessorsForFolder(id)
	if err != nil {
		return models.ApplicationFolderDetail{}, fmt.Errorf("list folder professor outreach: %w", err)
	}
	sourceCount := count(s.database.Conn, "SELECT COUNT(*) FROM source_records WHERE entity_id = ?", id)
	nextAction := s.computeNextAction(folder, professors, emails, publications, tasks, outreach)
	if folder.NextActionSource != "manual" {
		folder.NextActionGenerated = nextAction
		folder.NextAction = nextAction
	}

	return models.ApplicationFolderDetail{
		Folder:              folder,
		Professors:          professors,
		Documents:           documents,
		Publications:        publications,
		Emails:              emails,
		Tasks:               tasks,
		Timeline:            timeline,
		ProfessorOutreach:   outreach,
		ActionRoadmap:       s.buildActionRoadmap(folder, professors, emails, publications, tasks, outreach),
		CompletenessChecks:  s.completenessChecks(folder, professors, documents, emails, publications),
		SourceEvidenceCount: sourceCount,
	}, nil
}

const applicationFolderSelect = `
SELECT
  af.id, coalesce(af.display_title_override, af.display_title, af.title),
  coalesce(af.display_title_override, ''), coalesce(af.next_action_generated, ''), coalesce(af.next_action_manual, ''), coalesce(af.next_action_source, 'generated'), coalesce(af.source_verification_status, 'unverified'),
  af.country_id, coalesce(c.name, ''),
  af.university_id, coalesce(u.name, ''),
  coalesce(af.department_id, ''), coalesce(d.name, ''),
  coalesce(af.program_id, ''), coalesce(af.programme_name, p.program_name, ''),
  coalesce(af.programme_name, p.program_name, ''), coalesce(af.programme_degree_level, p.degree_level, ''),
  coalesce(af.programme_url, p.official_url, ''), coalesce(af.programme_application_url, p.application_url, ''),
  coalesce(af.programme_funding_url, p.funding_url, ''), coalesce(af.programme_intake, p.intake, ''),
  coalesce(af.programme_requirements, p.requirements, ''), coalesce(af.programme_ielts_requirement, p.ielts_requirement, ''),
  coalesce(af.programme_gre_requirement, p.gre_requirement, ''), coalesce(af.programme_supervisor_required, p.supervisor_required, 0),
  coalesce(af.lab_id, ''), coalesce(l.lab_name, ''),
  coalesce(af.primary_professor_id, ''), coalesce(pr.full_name, ''),
  coalesce(af.scholarship_id, ''), coalesce(af.scholarship_name, sc.name, ''),
  coalesce(af.has_scholarship, 0), coalesce(af.scholarship_funding_type, sc.funding_type, ''),
  coalesce(af.scholarship_amount, sc.amount, ''), coalesce(af.scholarship_coverage, sc.coverage, ''),
  coalesce(af.scholarship_eligibility, sc.eligibility, ''), coalesce(af.scholarship_application_url, sc.application_url, ''),
  coalesce(af.scholarship_required_documents, sc.required_documents, ''), coalesce(af.scholarship_deadline, sc.deadline, ''),
  coalesce(af.research_topic, ''), coalesce(af.application_style, ''),
  coalesce(af.funding_status, ''), coalesce(af.official_url, ''),
  coalesce(af.priority, ''), coalesce(af.fit_score, 0), af.status,
  coalesce(af.deadline, ''), coalesce(af.next_action, ''),
  coalesce(af.vault_path, ''), coalesce(af.notes, ''), coalesce(af.legacy_title, ''),
  coalesce(af.source_program_id, ''), coalesce(af.source_scholarship_id, ''), af.created_at, af.updated_at
FROM application_folders af
JOIN countries c ON c.id = af.country_id
JOIN universities u ON u.id = af.university_id
LEFT JOIN departments d ON d.id = af.department_id
LEFT JOIN programs p ON p.id = af.program_id
LEFT JOIN labs l ON l.id = af.lab_id
LEFT JOIN professors pr ON pr.id = af.primary_professor_id
LEFT JOIN scholarships sc ON sc.id = af.scholarship_id
`

func scanApplicationFolder(row rowScanner) (models.ApplicationFolder, error) {
	var folder models.ApplicationFolder
	var programmeSupervisorRequired int
	var hasScholarship int
	err := row.Scan(
		&folder.ID, &folder.Title,
		&folder.DisplayTitleOverride, &folder.NextActionGenerated, &folder.NextActionManual, &folder.NextActionSource, &folder.SourceVerificationStatus,
		&folder.CountryID, &folder.CountryName,
		&folder.UniversityID, &folder.UniversityName,
		&folder.DepartmentID, &folder.DepartmentName,
		&folder.ProgramID, &folder.ProgramName,
		&folder.ProgrammeName, &folder.ProgrammeDegreeLevel, &folder.ProgrammeURL, &folder.ProgrammeApplicationURL,
		&folder.ProgrammeFundingURL, &folder.ProgrammeIntake, &folder.ProgrammeRequirements,
		&folder.ProgrammeIELTSRequirement, &folder.ProgrammeGRERequirement, &programmeSupervisorRequired,
		&folder.LabID, &folder.LabName,
		&folder.PrimaryProfessorID, &folder.PrimaryProfessorName,
		&folder.ScholarshipID, &folder.ScholarshipName,
		&hasScholarship, &folder.ScholarshipFundingType, &folder.ScholarshipAmount, &folder.ScholarshipCoverage,
		&folder.ScholarshipEligibility, &folder.ScholarshipApplicationURL, &folder.ScholarshipRequiredDocuments, &folder.ScholarshipDeadline,
		&folder.ResearchTopic, &folder.ApplicationStyle,
		&folder.FundingStatus, &folder.OfficialURL,
		&folder.Priority, &folder.FitScore, &folder.Status,
		&folder.Deadline, &folder.NextAction,
		&folder.VaultPath, &folder.Notes, &folder.LegacyTitle, &folder.SourceProgramID, &folder.SourceScholarshipID, &folder.CreatedAt, &folder.UpdatedAt,
	)
	folder.ProgrammeSupervisorRequired = programmeSupervisorRequired == 1
	folder.HasScholarship = hasScholarship == 1
	return folder, err
}

func scanApplicationFolders(rows *sql.Rows) ([]models.ApplicationFolder, error) {
	folders := []models.ApplicationFolder{}
	for rows.Next() {
		folder, err := scanApplicationFolder(rows)
		if err != nil {
			return nil, err
		}
		folders = append(folders, folder)
	}
	return folders, rows.Err()
}

func (s *Store) completenessChecks(folder models.ApplicationFolder, professors []models.Professor, documents []models.DocumentVersion, emails []models.Email, publications []models.Publication) []models.ChecklistItem {
	hasDoc := func(kind string) bool {
		for _, document := range documents {
			if strings.EqualFold(document.DocumentType, kind) || (kind == "Proposal" && strings.Contains(strings.ToLower(document.DocumentType), "proposal")) {
				return true
			}
		}
		return false
	}
	hasProfessorEmail := false
	for _, professor := range professors {
		if clean(professor.Email) != "" {
			hasProfessorEmail = true
			break
		}
	}
	hasSentEmail := false
	for _, email := range emails {
		if strings.EqualFold(email.Direction, "outbound") || strings.Contains(strings.ToLower(email.Status), "sent") {
			hasSentEmail = true
			break
		}
	}
	hasFollowup := count(s.database.Conn, "SELECT COUNT(*) FROM tasks WHERE folder_id = ? AND lower(action_type) LIKE '%follow%'", folder.ID) > 0
	return []models.ChecklistItem{
		{Label: "Programme name entered", Done: folder.ProgrammeName != "" || (folder.Title != "" && !strings.EqualFold(folder.Title, folder.UniversityName))},
		{Label: "University linked", Done: folder.UniversityID != ""},
		{Label: "Funding status recorded", Done: folder.FundingStatus != ""},
		{Label: "Official URL/source added", Done: folder.OfficialURL != ""},
		{Label: "Programme details recorded", Done: folder.ProgrammeName != "" || folder.ProgramName != "" || folder.Title != ""},
		{Label: "Professor linked", Done: len(professors) > 0 || folder.PrimaryProfessorID != ""},
		{Label: "Professor email added", Done: hasProfessorEmail},
		{Label: "Research topic entered", Done: folder.ResearchTopic != ""},
		{Label: "At least one paper linked or reviewed", Done: len(publications) >= 1},
		{Label: "CV attached", Done: hasDoc("CV")},
		{Label: "SOP attached", Done: hasDoc("SOP")},
		{Label: "Proposal attached", Done: hasDoc("Proposal")},
		{Label: "First email recorded", Done: len(emails) > 0 || hasSentEmail},
		{Label: "Follow-up task scheduled", Done: hasFollowup},
		{Label: "Scholarship/funding checked", Done: folder.HasScholarship || folder.FundingStatus != ""},
		{Label: "Deadline verified", Done: folder.Deadline != ""},
		{Label: "Application portal link added", Done: folder.ApplicationStyle != ""},
	}
}

func (s *Store) listProfessorsForFolder(folderID string) ([]models.Professor, error) {
	rows, err := s.database.Conn.Query(professorSelect+`
WHERE pr.id IN (
  SELECT primary_professor_id FROM application_folders WHERE id = ? AND primary_professor_id IS NOT NULL
  UNION
  SELECT professor_id FROM folder_professors WHERE folder_id = ?
)
ORDER BY pr.full_name
`, folderID, folderID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanProfessors(rows)
}

func (s *Store) listFoldersForProfessor(professorID string) ([]models.ApplicationFolder, error) {
	rows, err := s.database.Conn.Query(applicationFolderSelect+`
WHERE af.primary_professor_id = ? OR af.id IN (SELECT folder_id FROM folder_professors WHERE professor_id = ?)
ORDER BY af.updated_at DESC
`, professorID, professorID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanApplicationFolders(rows)
}

func (s *Store) DeleteApplicationFolder(id string) error {
	id = clean(id)
	if id == "" {
		return errors.New("folder id is required")
	}
	return s.withTx(func(tx *sql.Tx) error {
		return s.deleteApplicationFolderTx(tx, id)
	})
}

func (s *Store) deleteApplicationFolderTx(exec dbExecutor, id string) error {
	if err := execDeleteStatements(exec, id, []string{
		"DELETE FROM email_attachments WHERE email_id IN (SELECT id FROM emails WHERE folder_id = ?)",
		"DELETE FROM emails WHERE folder_id = ?",
		"DELETE FROM email_threads WHERE folder_id = ?",
		"DELETE FROM folder_documents WHERE folder_id = ?",
		"DELETE FROM folder_publications WHERE folder_id = ?",
		"DELETE FROM folder_professors WHERE folder_id = ?",
		"DELETE FROM tasks WHERE folder_id = ?",
		"DELETE FROM source_records WHERE entity_type IN ('application', 'application_folder') AND entity_id = ?",
		"DELETE FROM vault_files WHERE entity_type IN ('application', 'application_folder') AND entity_id = ?",
		"DELETE FROM search_index WHERE entity_type IN ('application', 'application_folder') AND entity_id = ?",
		"UPDATE document_versions SET folder_id = NULL WHERE folder_id = ?",
		"UPDATE professor_publications SET folder_id = NULL WHERE folder_id = ?",
		"DELETE FROM timeline_events WHERE folder_id = ? OR (entity_type IN ('application', 'application_folder') AND entity_id = ?)",
	}); err != nil {
		return err
	}
	_, err := exec.Exec("DELETE FROM application_folders WHERE id = ?", id)
	return err
}

func (s *Store) ListApplications() ([]models.Application, error) {
	return s.ListApplicationFolders()
}

func (s *Store) GetApplication(id string) (models.ApplicationDetail, error) {
	return s.GetApplicationFolder(id)
}

func (s *Store) CreateApplication(input models.ApplicationInput) (models.Application, error) {
	return s.CreateApplicationFolder(input)
}

func (s *Store) UpdateApplication(id string, input models.ApplicationInput) (models.Application, error) {
	return s.UpdateApplicationFolder(id, input)
}

func (s *Store) DeleteApplication(id string) error {
	return s.DeleteApplicationFolder(id)
}

func (s *Store) ArchiveApplication(id string) error {
	return s.ArchiveApplicationFolder(id)
}

func (s *Store) LinkProfessorToApplication(applicationID string, professorID string) (models.Professor, error) {
	return s.LinkProfessorToFolder(applicationID, professorID)
}

func (s *Store) AddProfessorToApplication(applicationID string, input models.ProfessorInput) (models.Professor, error) {
	return s.AddProfessorToFolder(applicationID, input)
}
