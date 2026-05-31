package services

import (
	"database/sql"
	"errors"

	"phd-command-center/internal/models"
)

func (s *Store) ListLabs() ([]models.Lab, error) {
	rows, err := s.database.Conn.Query(`
SELECT l.id, l.lab_name, coalesce(l.university_id, ''), coalesce(u.name, ''), coalesce(l.department_id, ''), coalesce(d.name, ''),
  coalesce(l.official_url, ''), coalesce(l.research_areas, ''), coalesce(l.director_professor_id, ''), coalesce(pr.full_name, ''),
  coalesce(l.members, ''), coalesce(l.current_projects, ''), coalesce(l.funding_notes, ''), coalesce(l.status, ''),
  coalesce(l.notes, ''), l.created_at, l.updated_at
FROM labs l
LEFT JOIN universities u ON u.id = l.university_id
LEFT JOIN departments d ON d.id = l.department_id
LEFT JOIN professors pr ON pr.id = l.director_professor_id
ORDER BY l.lab_name
`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	labs := []models.Lab{}
	for rows.Next() {
		var lab models.Lab
		if err := rows.Scan(&lab.ID, &lab.LabName, &lab.UniversityID, &lab.UniversityName, &lab.DepartmentID, &lab.DepartmentName, &lab.OfficialURL, &lab.ResearchAreas, &lab.DirectorProfessorID, &lab.DirectorName, &lab.Members, &lab.CurrentProjects, &lab.FundingNotes, &lab.Status, &lab.Notes, &lab.CreatedAt, &lab.UpdatedAt); err != nil {
			return nil, err
		}
		labs = append(labs, lab)
	}
	return labs, rows.Err()
}

func (s *Store) GetLabRow(id string) (models.Lab, error) {
	labs, err := s.ListLabs()
	if err != nil {
		return models.Lab{}, err
	}
	for _, lab := range labs {
		if lab.ID == id {
			return lab, nil
		}
	}
	return models.Lab{}, sql.ErrNoRows
}

func (s *Store) CreateLab(input models.LabInput) (models.Lab, error) {
	name := clean(input.LabName)
	if name == "" {
		return models.Lab{}, errors.New("lab name is required")
	}
	universityID := clean(input.UniversityID)
	if universityID == "" && clean(input.UniversityName) != "" {
		countryID, _, err := s.ensureCountry("", "Unknown")
		if err != nil {
			return models.Lab{}, err
		}
		universityID, _, err = s.ensureUniversity("", input.UniversityName, countryID)
		if err != nil {
			return models.Lab{}, err
		}
	}
	id := newID()
	stamp := now()
	_, err := s.database.Conn.Exec(`
INSERT INTO labs(
  id, lab_name, university_id, department_id, official_url, research_areas, director_professor_id,
  members, current_projects, funding_notes, status, notes, created_at, updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`, id, name, nullable(universityID), nullable(input.DepartmentID), nullable(input.OfficialURL), nullable(input.ResearchAreas), nullable(input.DirectorProfessorID), nullable(input.Members), nullable(input.CurrentProjects), nullable(input.FundingNotes), valueOr(input.Status, "active"), nullable(input.Notes), stamp, stamp)
	if err != nil {
		return models.Lab{}, err
	}
	_ = s.insertTimeline("lab", id, "", "created", "Lab added", name)
	s.upsertSearch("lab", id, name, input.ResearchAreas+" "+input.CurrentProjects+" "+input.Notes)
	return s.GetLabRow(id)
}

func (s *Store) UpdateLab(id string, input models.LabInput) (models.Lab, error) {
	if clean(id) == "" {
		return models.Lab{}, errors.New("lab id is required")
	}
	existing, err := s.GetLabRow(id)
	if err != nil {
		return models.Lab{}, err
	}
	universityID := existing.UniversityID
	if clean(input.UniversityID) != "" || clean(input.UniversityName) != "" {
		countryID, _, err := s.ensureCountry("", "Unknown")
		if err != nil {
			return models.Lab{}, err
		}
		universityID, _, err = s.ensureUniversity(input.UniversityID, valueOr(input.UniversityName, existing.UniversityName), countryID)
		if err != nil {
			return models.Lab{}, err
		}
	}
	_, err = s.database.Conn.Exec(`
UPDATE labs SET
  lab_name = ?, university_id = ?, department_id = ?, official_url = ?, research_areas = ?, director_professor_id = ?,
  members = ?, current_projects = ?, funding_notes = ?, status = ?, notes = ?, updated_at = ?
WHERE id = ?
`, valueOr(input.LabName, existing.LabName), nullable(universityID), nullable(input.DepartmentID), nullable(input.OfficialURL), nullable(input.ResearchAreas), nullable(input.DirectorProfessorID), nullable(input.Members), nullable(input.CurrentProjects), nullable(input.FundingNotes), valueOr(input.Status, existing.Status), nullable(input.Notes), now(), id)
	if err != nil {
		return models.Lab{}, err
	}
	_ = s.insertTimeline("lab", id, "", "updated", "Lab updated", valueOr(input.LabName, existing.LabName))
	s.upsertSearch("lab", id, valueOr(input.LabName, existing.LabName), input.ResearchAreas+" "+input.CurrentProjects+" "+input.Notes)
	return s.GetLabRow(id)
}

func (s *Store) DeleteLab(id string) error {
	id = clean(id)
	if id == "" {
		return errors.New("lab id is required")
	}
	return s.withTx(func(tx *sql.Tx) error {
		if err := execDeleteStatements(tx, id, []string{
			"UPDATE application_folders SET lab_id = NULL WHERE lab_id = ?",
			"DELETE FROM source_records WHERE entity_type = 'lab' AND entity_id = ?",
			"DELETE FROM search_index WHERE entity_type = 'lab' AND entity_id = ?",
			"DELETE FROM timeline_events WHERE entity_type = 'lab' AND entity_id = ?",
		}); err != nil {
			return err
		}
		_, err := tx.Exec("DELETE FROM labs WHERE id = ?", id)
		return err
	})
}
