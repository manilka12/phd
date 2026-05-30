package services

import (
	"database/sql"
	"errors"
)

func (s *Store) ensureCountry(id string, name string) (string, string, error) {
	if clean(id) != "" {
		var countryName string
		err := s.database.Conn.QueryRow("SELECT name FROM countries WHERE id = ?", id).Scan(&countryName)
		return id, countryName, err
	}

	name = valueOr(name, "Unknown")
	var existingID string
	err := s.database.Conn.QueryRow("SELECT id FROM countries WHERE lower(name) = lower(?)", name).Scan(&existingID)
	if err == nil {
		return existingID, name, nil
	}
	if !errors.Is(err, sql.ErrNoRows) {
		return "", "", err
	}

	id = newID()
	stamp := now()
	_, err = s.database.Conn.Exec(`
INSERT INTO countries(id, name, created_at, updated_at)
VALUES (?, ?, ?, ?)
`, id, name, stamp, stamp)
	return id, name, err
}

func (s *Store) ensureUniversity(id string, name string, countryID string) (string, string, error) {
	if clean(id) != "" {
		var universityName string
		err := s.database.Conn.QueryRow("SELECT name FROM universities WHERE id = ?", id).Scan(&universityName)
		return id, universityName, err
	}

	name = valueOr(name, "Unknown University")
	var existingID string
	err := s.database.Conn.QueryRow("SELECT id FROM universities WHERE lower(name) = lower(?)", name).Scan(&existingID)
	if err == nil {
		return existingID, name, nil
	}
	if !errors.Is(err, sql.ErrNoRows) {
		return "", "", err
	}

	id = newID()
	stamp := now()
	_, err = s.database.Conn.Exec(`
INSERT INTO universities(id, name, country_id, priority, status, created_at, updated_at)
VALUES (?, ?, ?, 'Medium', 'active', ?, ?)
`, id, name, countryID, stamp, stamp)
	return id, name, err
}

func (s *Store) ensureProgram(id string, name string, universityID string) (string, string, error) {
	if clean(id) != "" {
		var programName string
		err := s.database.Conn.QueryRow("SELECT program_name FROM programs WHERE id = ?", id).Scan(&programName)
		return id, programName, err
	}
	if clean(name) == "" {
		return "", "", nil
	}

	var existingID string
	err := s.database.Conn.QueryRow(`
SELECT id FROM programs
WHERE lower(program_name) = lower(?) AND university_id = ?
`, name, universityID).Scan(&existingID)
	if err == nil {
		return existingID, name, nil
	}
	if !errors.Is(err, sql.ErrNoRows) {
		return "", "", err
	}

	id = newID()
	stamp := now()
	_, err = s.database.Conn.Exec(`
INSERT INTO programs(id, program_name, degree_level, university_id, status, created_at, updated_at)
VALUES (?, ?, 'PhD', ?, 'active', ?, ?)
`, id, name, universityID, stamp, stamp)
	return id, name, err
}

func (s *Store) ensureProfessor(id string, fullName string, universityID string) (string, string, error) {
	if clean(id) != "" {
		var professorName string
		err := s.database.Conn.QueryRow("SELECT full_name FROM professors WHERE id = ?", id).Scan(&professorName)
		return id, professorName, err
	}
	if clean(fullName) == "" {
		return "", "", nil
	}

	var existingID string
	err := s.database.Conn.QueryRow(`
SELECT id FROM professors
WHERE lower(full_name) = lower(?) AND coalesce(university_id, '') = coalesce(?, '')
`, fullName, universityID).Scan(&existingID)
	if err == nil {
		return existingID, fullName, nil
	}
	if !errors.Is(err, sql.ErrNoRows) {
		return "", "", err
	}

	id = newID()
	stamp := now()
	_, err = s.database.Conn.Exec(`
INSERT INTO professors(
  id, full_name, university_id, fit_score, outreach_status, created_at, updated_at
) VALUES (?, ?, ?, 0, 'Not contacted', ?, ?)
`, id, fullName, nullable(universityID), stamp, stamp)
	return id, fullName, err
}

func (s *Store) insertTimeline(entityType string, entityID string, folderID string, eventType string, title string, description string) error {
	stamp := now()
	_, err := s.database.Conn.Exec(`
INSERT INTO timeline_events(id, entity_type, entity_id, folder_id, event_type, title, description, occurred_at, created_at)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`, newID(), entityType, entityID, nullable(folderID), eventType, title, nullable(description), stamp, stamp)
	return err
}
