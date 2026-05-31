package services

import (
	"database/sql"
	"errors"
	"strings"

	"phd-command-center/internal/models"
)

func (s *Store) ListProfessors() ([]models.Professor, error) {
	rows, err := s.database.Conn.Query(professorSelect + "ORDER BY pr.updated_at DESC, pr.full_name")
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanProfessors(rows)
}

func (s *Store) GetProfessor(id string) (models.ProfessorDetail, error) {
	row := s.database.Conn.QueryRow(professorSelect+"WHERE pr.id = ?", id)
	professor, err := scanProfessor(row)
	if err != nil {
		return models.ProfessorDetail{}, err
	}

	links, _ := s.listProfessorLinks(id)
	folders, _ := s.listFoldersForProfessor(id)
	outreach, _ := s.listOpportunityProfessorsForProfessor(id)
	papers, _ := s.listPublicationsForProfessor(id)
	emails, _ := s.listEmailsForProfessor(id)
	documents, _ := s.listDocumentsForProfessor(id)
	timeline, _ := s.listTimelineForProfessor(id)

	return models.ProfessorDetail{
		Professor:           professor,
		Links:               links,
		Folders:             folders,
		OpportunityOutreach: outreach,
		Papers:              papers,
		Emails:              emails,
		Documents:           documents,
		Timeline:            timeline,
	}, nil
}

func (s *Store) CreateProfessor(input models.ProfessorInput) (models.Professor, error) {
	fullName := clean(input.FullName)
	if fullName == "" {
		return models.Professor{}, errors.New("professor name is required")
	}

	universityID := clean(input.UniversityID)
	if universityID == "" && input.UniversityName != "" {
		countryID, _, err := s.ensureCountry("", "Unknown")
		if err != nil {
			return models.Professor{}, err
		}
		universityID, _, err = s.ensureUniversity("", input.UniversityName, countryID)
		if err != nil {
			return models.Professor{}, err
		}
	}

	id := newID()
	stamp := now()
	photoURL, photoPath := normalizeProfessorPhoto(input.ProfilePhotoURL)
	_, err := s.database.Conn.Exec(`
INSERT INTO professors(
  id, full_name, title, university_id, department_id, email, phone, office_location,
  profile_photo_url, profile_photo_path, official_profile_url, biography, research_interests_json,
  supervision_status, funding_status, fit_score, outreach_status, personal_notes,
  last_checked_at, created_at, updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`, id, fullName, nullable(input.Title), nullable(universityID), nullable(input.DepartmentID),
		nullable(input.Email), nullable(input.Phone), nullable(input.OfficeLocation), nullable(photoURL), nullable(photoPath),
		nullable(input.OfficialProfileURL), nullable(input.Biography), nullable(input.ResearchInterests),
		nullable(input.SupervisionStatus), nullable(input.FundingStatus), input.FitScore,
		valueOr(input.OutreachStatus, "Not contacted"), nullable(input.PersonalNotes), now(), stamp, stamp)
	if err != nil {
		return models.Professor{}, err
	}
	if err := s.syncProfessorLinks(id, input.OfficialProfileURL, input.Links, true); err != nil {
		return models.Professor{}, err
	}
	if err := s.syncProfessorPublications(id, input.Publications); err != nil {
		return models.Professor{}, err
	}

	_ = s.insertTimeline("professor", id, "", "created", "Professor added", fullName)
	s.upsertSearch("professor", id, fullName, input.ResearchInterests+" "+input.Biography+" "+input.PersonalNotes)
	return s.GetProfessorRow(id)
}

func (s *Store) GetProfessorRow(id string) (models.Professor, error) {
	row := s.database.Conn.QueryRow(professorSelect+"WHERE pr.id = ?", id)
	return scanProfessor(row)
}

const professorSelect = `
SELECT
  pr.id, pr.full_name, coalesce(pr.title, ''), coalesce(pr.university_id, ''), coalesce(u.name, ''),
  coalesce(pr.department_id, ''), coalesce(d.name, ''), coalesce(pr.email, ''), coalesce(pr.phone, ''),
  coalesce(pr.office_location, ''), coalesce(pr.profile_photo_url, ''), coalesce(pr.profile_photo_path, ''),
  coalesce(pr.official_profile_url, ''), coalesce(pr.biography, ''), coalesce(pr.research_interests_json, ''),
  coalesce(pr.supervision_status, ''), coalesce(pr.funding_status, ''), coalesce(pr.fit_score, 0),
  coalesce(pr.outreach_status, ''), coalesce(pr.vault_path, ''), coalesce(pr.personal_notes, ''),
  coalesce(pr.last_checked_at, ''), pr.created_at, pr.updated_at
FROM professors pr
LEFT JOIN universities u ON u.id = pr.university_id
LEFT JOIN departments d ON d.id = pr.department_id
`

func scanProfessor(row rowScanner) (models.Professor, error) {
	var professor models.Professor
	err := row.Scan(
		&professor.ID, &professor.FullName, &professor.Title, &professor.UniversityID, &professor.UniversityName,
		&professor.DepartmentID, &professor.DepartmentName, &professor.Email, &professor.Phone,
		&professor.OfficeLocation, &professor.ProfilePhotoURL, &professor.ProfilePhotoPath,
		&professor.OfficialProfileURL, &professor.Biography, &professor.ResearchInterests,
		&professor.SupervisionStatus, &professor.FundingStatus, &professor.FitScore,
		&professor.OutreachStatus, &professor.VaultPath, &professor.PersonalNotes,
		&professor.LastCheckedAt, &professor.CreatedAt, &professor.UpdatedAt,
	)
	if err == nil {
		hydrateProfessorPhoto(&professor)
	}
	return professor, err
}

func scanProfessors(rows *sql.Rows) ([]models.Professor, error) {
	professors := []models.Professor{}
	for rows.Next() {
		professor, err := scanProfessor(rows)
		if err != nil {
			return nil, err
		}
		professors = append(professors, professor)
	}
	return professors, rows.Err()
}

func linkCategory(linkType string) string {
	switch strings.ToLower(clean(linkType)) {
	case "facebook", "instagram", "linkedin", "x_twitter", "twitter", "youtube":
		return "social"
	case "google_scholar", "orcid", "semantic_scholar", "openalex", "scopus", "researchgate":
		return "scholar"
	default:
		return "academic"
	}
}

func linkLabel(linkType string) string {
	switch strings.ToLower(clean(linkType)) {
	case "university_profile":
		return "Official profile"
	case "google_scholar":
		return "Google Scholar"
	case "semantic_scholar":
		return "Semantic Scholar"
	case "openalex":
		return "OpenAlex"
	case "researchgate":
		return "ResearchGate"
	case "x_twitter", "twitter":
		return "X / Twitter"
	case "personal_website":
		return "Personal website"
	case "lab_page":
		return "Lab page"
	default:
		value := strings.ReplaceAll(clean(linkType), "_", " ")
		if value == "" {
			return "Link"
		}
		return strings.Title(value)
	}
}

func (s *Store) listProfessorLinks(professorID string) ([]models.ProfessorLink, error) {
	rows, err := s.database.Conn.Query(`
SELECT id, professor_id, coalesce(category, ''), link_type, url, coalesce(label, ''),
  coalesce(source_url, ''), coalesce(verification_status, ''), coalesce(is_primary, 0),
  coalesce(last_checked_at, ''), created_at, coalesce(updated_at, created_at)
FROM professor_links
WHERE professor_id = ?
ORDER BY is_primary DESC,
  CASE coalesce(category, '')
    WHEN 'academic' THEN 0
    WHEN 'scholar' THEN 1
    WHEN 'social' THEN 2
    ELSE 3
  END,
  label, link_type
`, professorID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	links := []models.ProfessorLink{}
	for rows.Next() {
		var link models.ProfessorLink
		var isPrimary int
		if err := rows.Scan(&link.ID, &link.ProfessorID, &link.Category, &link.LinkType, &link.URL, &link.Label, &link.SourceURL, &link.VerificationStatus, &isPrimary, &link.LastCheckedAt, &link.CreatedAt, &link.UpdatedAt); err != nil {
			return nil, err
		}
		link.IsPrimary = isPrimary == 1
		links = append(links, link)
	}
	return links, rows.Err()
}

func (s *Store) syncProfessorLinks(professorID string, officialProfileURL string, links []models.ProfessorLinkInput, replace bool) error {
	professorID = clean(professorID)
	if professorID == "" {
		return nil
	}
	if replace {
		if _, err := s.database.Conn.Exec("DELETE FROM professor_links WHERE professor_id = ?", professorID); err != nil {
			return err
		}
	}

	officialURL := clean(officialProfileURL)
	if officialURL != "" {
		links = append([]models.ProfessorLinkInput{{
			Category:           "academic",
			LinkType:           "university_profile",
			URL:                officialURL,
			Label:              "Official profile",
			VerificationStatus: "unverified",
			IsPrimary:          true,
		}}, links...)
	}

	seen := map[string]bool{}
	for _, link := range links {
		linkType := valueOr(link.LinkType, "other")
		linkURL := clean(link.URL)
		if linkURL == "" {
			continue
		}
		key := strings.ToLower(linkType + "\x00" + linkURL)
		if seen[key] {
			continue
		}
		seen[key] = true

		category := valueOr(link.Category, linkCategory(linkType))
		label := valueOr(link.Label, linkLabel(linkType))
		verification := valueOr(link.VerificationStatus, "unverified")
		isPrimary := boolInt(link.IsPrimary)
		stamp := now()

		var existingID string
		err := s.database.Conn.QueryRow(`
SELECT id FROM professor_links
WHERE professor_id = ? AND lower(link_type) = lower(?) AND lower(url) = lower(?)
`, professorID, linkType, linkURL).Scan(&existingID)
		if err != nil && !errors.Is(err, sql.ErrNoRows) {
			return err
		}
		if existingID != "" {
			_, err = s.database.Conn.Exec(`
UPDATE professor_links
SET category = ?, label = ?, source_url = ?, verification_status = ?, is_primary = ?, updated_at = ?
WHERE id = ?
`, category, label, nullable(link.SourceURL), verification, isPrimary, stamp, existingID)
			if err != nil {
				return err
			}
			continue
		}

		_, err = s.database.Conn.Exec(`
INSERT INTO professor_links(
  id, professor_id, category, link_type, url, label, source_url, verification_status, is_primary, created_at, updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`, newID(), professorID, category, linkType, linkURL, label, nullable(link.SourceURL), verification, isPrimary, stamp, stamp)
		if err != nil {
			return err
		}
	}
	return nil
}

func (s *Store) UpdateProfessor(id string, input models.ProfessorInput) (models.Professor, error) {
	if clean(id) == "" {
		return models.Professor{}, errors.New("professor id is required")
	}
	existing, err := s.GetProfessorRow(id)
	if err != nil {
		return models.Professor{}, err
	}
	universityID := existing.UniversityID
	if clean(input.UniversityID) != "" || clean(input.UniversityName) != "" {
		countryID, _, err := s.ensureCountry("", "Unknown")
		if err != nil {
			return models.Professor{}, err
		}
		universityID, _, err = s.ensureUniversity(input.UniversityID, valueOr(input.UniversityName, existing.UniversityName), countryID)
		if err != nil {
			return models.Professor{}, err
		}
	}
	photoURL, photoPath := normalizeProfessorPhoto(input.ProfilePhotoURL)
	if clean(photoURL) == "" {
		photoURL = existing.ProfilePhotoURL
	}
	if clean(photoPath) == "" {
		photoPath = existing.ProfilePhotoPath
	}
	_, err = s.database.Conn.Exec(`
UPDATE professors SET
  full_name = ?, title = ?, university_id = ?, department_id = ?, email = ?, phone = ?, office_location = ?,
  profile_photo_url = ?, profile_photo_path = ?, official_profile_url = ?, biography = ?, research_interests_json = ?, supervision_status = ?,
  funding_status = ?, fit_score = ?, outreach_status = ?, personal_notes = ?, last_checked_at = ?, updated_at = ?
WHERE id = ?
`, valueOr(input.FullName, existing.FullName), nullable(input.Title), nullable(universityID), nullable(input.DepartmentID),
		nullable(input.Email), nullable(input.Phone), nullable(input.OfficeLocation), nullable(photoURL), nullable(photoPath),
		nullable(input.OfficialProfileURL), nullable(input.Biography), nullable(input.ResearchInterests), nullable(input.SupervisionStatus),
		nullable(input.FundingStatus), input.FitScore, valueOr(input.OutreachStatus, existing.OutreachStatus), nullable(input.PersonalNotes), now(), now(), id)
	if err != nil {
		return models.Professor{}, err
	}
	if input.Links != nil {
		if err := s.syncProfessorLinks(id, input.OfficialProfileURL, input.Links, true); err != nil {
			return models.Professor{}, err
		}
	} else if clean(input.OfficialProfileURL) != "" && input.OfficialProfileURL != existing.OfficialProfileURL {
		if err := s.syncProfessorLinks(id, input.OfficialProfileURL, nil, false); err != nil {
			return models.Professor{}, err
		}
	}
	if clean(input.OutreachStatus) != "" && clean(input.OutreachStatus) != clean(existing.OutreachStatus) {
		_ = s.insertTimeline("professor", id, "", "outreach", "Outreach status changed", existing.OutreachStatus+" -> "+input.OutreachStatus)
	}
	if err := s.syncProfessorPublications(id, input.Publications); err != nil {
		return models.Professor{}, err
	}
	s.upsertSearch("professor", id, valueOr(input.FullName, existing.FullName), input.ResearchInterests+" "+input.Biography+" "+input.PersonalNotes)
	return s.GetProfessorRow(id)
}

func (s *Store) DeleteProfessor(id string) error {
	id = clean(id)
	if id == "" {
		return errors.New("professor id is required")
	}
	return s.withTx(func(tx *sql.Tx) error {
		if err := execDeleteStatements(tx, id, []string{
			"UPDATE application_folders SET primary_professor_id = NULL WHERE primary_professor_id = ?",
			"UPDATE labs SET director_professor_id = NULL WHERE director_professor_id = ?",
			"UPDATE document_versions SET professor_id = NULL WHERE professor_id = ?",
			"UPDATE emails SET professor_id = NULL WHERE professor_id = ?",
			"DELETE FROM folder_professors WHERE professor_id = ?",
			"DELETE FROM professor_publications WHERE professor_id = ?",
			"DELETE FROM professor_links WHERE professor_id = ?",
			"DELETE FROM professor_social_links WHERE professor_id = ?",
			"DELETE FROM source_records WHERE entity_type = 'professor' AND entity_id = ?",
			"DELETE FROM vault_files WHERE entity_type = 'professor' AND entity_id = ?",
			"DELETE FROM search_index WHERE entity_type = 'professor' AND entity_id = ?",
			"DELETE FROM timeline_events WHERE entity_type = 'professor' AND entity_id = ?",
		}); err != nil {
			return err
		}
		_, err := tx.Exec("DELETE FROM professors WHERE id = ?", id)
		return err
	})
}
