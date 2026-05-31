package services

import (
	"database/sql"
	"errors"

	"phd-command-center/internal/models"
)

func (s *Store) ListPrograms() ([]models.Program, error) {
	rows, err := s.database.Conn.Query(`
SELECT p.id, p.program_name, coalesce(p.degree_level, ''), coalesce(p.university_id, ''), coalesce(u.name, ''),
  coalesce(p.department_id, ''), coalesce(d.name, ''), coalesce(p.official_url, ''), coalesce(p.application_url, ''),
  coalesce(p.funding_url, ''), coalesce(p.deadline, ''), coalesce(p.intake, ''), coalesce(p.requirements, ''),
  coalesce(p.ielts_requirement, ''), coalesce(p.gre_requirement, ''), coalesce(p.supervisor_required, 0),
  coalesce(p.application_style, ''), coalesce(p.notes, ''), coalesce(p.status, ''), p.created_at, p.updated_at
FROM programs p
LEFT JOIN universities u ON u.id = p.university_id
LEFT JOIN departments d ON d.id = p.department_id
ORDER BY coalesce(p.deadline, '9999-12-31'), p.program_name
`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	programs := []models.Program{}
	for rows.Next() {
		var program models.Program
		var supervisorRequired int
		if err := rows.Scan(&program.ID, &program.ProgramName, &program.DegreeLevel, &program.UniversityID, &program.UniversityName, &program.DepartmentID, &program.DepartmentName, &program.OfficialURL, &program.ApplicationURL, &program.FundingURL, &program.Deadline, &program.Intake, &program.Requirements, &program.IELTSRequirement, &program.GRERequirement, &supervisorRequired, &program.ApplicationStyle, &program.Notes, &program.Status, &program.CreatedAt, &program.UpdatedAt); err != nil {
			return nil, err
		}
		program.SupervisorRequired = supervisorRequired == 1
		programs = append(programs, program)
	}
	return programs, rows.Err()
}

func (s *Store) GetProgramRow(id string) (models.Program, error) {
	programs, err := s.ListPrograms()
	if err != nil {
		return models.Program{}, err
	}
	for _, program := range programs {
		if program.ID == id {
			return program, nil
		}
	}
	return models.Program{}, sql.ErrNoRows
}

func (s *Store) CreateProgram(input models.ProgramInput) (models.Program, error) {
	name := clean(input.ProgramName)
	if name == "" {
		return models.Program{}, errors.New("program name is required")
	}
	universityID := clean(input.UniversityID)
	if universityID == "" && clean(input.UniversityName) != "" {
		countryID, _, err := s.ensureCountry("", "Unknown")
		if err != nil {
			return models.Program{}, err
		}
		universityID, _, err = s.ensureUniversity("", input.UniversityName, countryID)
		if err != nil {
			return models.Program{}, err
		}
	}
	id := newID()
	stamp := now()
	_, err := s.database.Conn.Exec(`
INSERT INTO programs(
  id, program_name, degree_level, university_id, department_id, official_url, application_url, funding_url,
  deadline, intake, requirements, ielts_requirement, gre_requirement, supervisor_required, application_style,
  notes, status, created_at, updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`, id, name, valueOr(input.DegreeLevel, "PhD"), nullable(universityID), nullable(input.DepartmentID), nullable(input.OfficialURL), nullable(input.ApplicationURL), nullable(input.FundingURL),
		nullable(input.Deadline), nullable(input.Intake), nullable(input.Requirements), nullable(input.IELTSRequirement), nullable(input.GRERequirement), boolInt(input.SupervisorRequired), nullable(input.ApplicationStyle),
		nullable(input.Notes), valueOr(input.Status, "active"), stamp, stamp)
	if err != nil {
		return models.Program{}, err
	}
	_ = s.insertTimeline("program", id, "", "created", "Program added", name)
	s.upsertSearch("program", id, name, input.UniversityName+" "+input.Requirements+" "+input.Notes)
	return s.GetProgramRow(id)
}

func (s *Store) UpdateProgram(id string, input models.ProgramInput) (models.Program, error) {
	if clean(id) == "" {
		return models.Program{}, errors.New("program id is required")
	}
	existing, err := s.GetProgramRow(id)
	if err != nil {
		return models.Program{}, err
	}
	universityID := existing.UniversityID
	if clean(input.UniversityID) != "" || clean(input.UniversityName) != "" {
		countryID, _, err := s.ensureCountry("", "Unknown")
		if err != nil {
			return models.Program{}, err
		}
		universityID, _, err = s.ensureUniversity(input.UniversityID, valueOr(input.UniversityName, existing.UniversityName), countryID)
		if err != nil {
			return models.Program{}, err
		}
	}
	_, err = s.database.Conn.Exec(`
UPDATE programs SET
  program_name = ?, degree_level = ?, university_id = ?, department_id = ?, official_url = ?, application_url = ?, funding_url = ?,
  deadline = ?, intake = ?, requirements = ?, ielts_requirement = ?, gre_requirement = ?, supervisor_required = ?, application_style = ?,
  notes = ?, status = ?, updated_at = ?
WHERE id = ?
`, valueOr(input.ProgramName, existing.ProgramName), valueOr(input.DegreeLevel, existing.DegreeLevel), nullable(universityID), nullable(input.DepartmentID), nullable(input.OfficialURL), nullable(input.ApplicationURL), nullable(input.FundingURL),
		nullable(input.Deadline), nullable(input.Intake), nullable(input.Requirements), nullable(input.IELTSRequirement), nullable(input.GRERequirement), boolInt(input.SupervisorRequired), nullable(input.ApplicationStyle),
		nullable(input.Notes), valueOr(input.Status, existing.Status), now(), id)
	if err != nil {
		return models.Program{}, err
	}
	_ = s.insertTimeline("program", id, "", "updated", "Program updated", valueOr(input.ProgramName, existing.ProgramName))
	s.upsertSearch("program", id, valueOr(input.ProgramName, existing.ProgramName), input.UniversityName+" "+input.Requirements+" "+input.Notes)
	return s.GetProgramRow(id)
}

func (s *Store) DeleteProgram(id string) error {
	id = clean(id)
	if id == "" {
		return errors.New("program id is required")
	}
	return s.withTx(func(tx *sql.Tx) error {
		if err := execDeleteStatements(tx, id, []string{
			"UPDATE application_folders SET program_id = NULL WHERE program_id = ?",
			"UPDATE scholarships SET program_id = NULL WHERE program_id = ?",
			"UPDATE document_versions SET program_id = NULL WHERE program_id = ?",
			"DELETE FROM source_records WHERE entity_type = 'program' AND entity_id = ?",
			"DELETE FROM search_index WHERE entity_type = 'program' AND entity_id = ?",
			"DELETE FROM timeline_events WHERE entity_type = 'program' AND entity_id = ?",
		}); err != nil {
			return err
		}
		_, err := tx.Exec("DELETE FROM programs WHERE id = ?", id)
		return err
	})
}
