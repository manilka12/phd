package services

import (
	"database/sql"
	"errors"

	"phd-command-center/internal/models"
)

func (s *Store) ListUniversities() ([]models.University, error) {
	rows, err := s.database.Conn.Query(`
SELECT u.id, u.name, coalesce(u.country_id, ''), coalesce(c.name, ''), coalesce(u.city, ''),
  coalesce(u.state, ''), coalesce(u.logo_image_path, ''), coalesce(u.cover_image_path, ''),
  coalesce(u.official_url, ''), coalesce(u.graduate_research_url, ''),
  coalesce(u.scholarship_url, ''), coalesce(u.application_portal_url, ''),
  coalesce(u.application_style, ''), coalesce(u.priority, ''), coalesce(u.status, ''),
  coalesce(u.vault_path, ''), coalesce(u.notes, ''), u.created_at, u.updated_at
FROM universities u
LEFT JOIN countries c ON c.id = u.country_id
ORDER BY u.name
`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	universities := []models.University{}
	for rows.Next() {
		var university models.University
		if err := rows.Scan(
			&university.ID, &university.Name, &university.CountryID, &university.CountryName, &university.City,
			&university.State, &university.LogoImagePath, &university.CoverImagePath,
			&university.OfficialURL, &university.GraduateResearchURL, &university.ScholarshipURL,
			&university.ApplicationPortalURL, &university.ApplicationStyle, &university.Priority, &university.Status,
			&university.VaultPath, &university.Notes, &university.CreatedAt, &university.UpdatedAt,
		); err != nil {
			return nil, err
		}
		universities = append(universities, university)
	}
	return universities, rows.Err()
}

func (s *Store) CreateUniversity(input models.UniversityInput) (models.University, error) {
	name := clean(input.Name)
	if name == "" {
		return models.University{}, errors.New("university name is required")
	}
	countryID := clean(input.CountryID)
	if countryID == "" && input.CountryName != "" {
		var err error
		countryID, _, err = s.ensureCountry("", input.CountryName)
		if err != nil {
			return models.University{}, err
		}
	}

	id := newID()
	stamp := now()
	_, err := s.database.Conn.Exec(`
INSERT INTO universities(
  id, name, country_id, city, state, logo_image_path, cover_image_path, official_url, graduate_research_url, scholarship_url,
  application_portal_url, application_style, priority, status, notes, created_at, updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`, id, name, nullable(countryID), nullable(input.City), nullable(input.State), nullable(input.LogoImagePath), nullable(input.CoverImagePath), nullable(input.OfficialURL),
		nullable(input.GraduateResearchURL), nullable(input.ScholarshipURL), nullable(input.ApplicationPortalURL),
		nullable(input.ApplicationStyle), valueOr(input.Priority, "Medium"), valueOr(input.Status, "active"),
		nullable(input.Notes), stamp, stamp)
	if err != nil {
		return models.University{}, err
	}
	_ = s.insertTimeline("university", id, "", "created", "University added", name)
	s.upsertSearch("university", id, name, input.City+" "+input.State+" "+input.Notes)

	universities, err := s.ListUniversities()
	if err != nil {
		return models.University{}, err
	}
	for _, university := range universities {
		if university.ID == id {
			return university, nil
		}
	}
	return models.University{}, sql.ErrNoRows
}

func (s *Store) getUniversityRow(id string) (models.University, error) {
	rows, err := s.database.Conn.Query(`
SELECT u.id, u.name, coalesce(u.country_id, ''), coalesce(c.name, ''), coalesce(u.city, ''),
  coalesce(u.state, ''), coalesce(u.logo_image_path, ''), coalesce(u.cover_image_path, ''),
  coalesce(u.official_url, ''), coalesce(u.graduate_research_url, ''),
  coalesce(u.scholarship_url, ''), coalesce(u.application_portal_url, ''),
  coalesce(u.application_style, ''), coalesce(u.priority, ''), coalesce(u.status, ''),
  coalesce(u.vault_path, ''), coalesce(u.notes, ''), u.created_at, u.updated_at
FROM universities u
LEFT JOIN countries c ON c.id = u.country_id
WHERE u.id = ?
`, id)
	if err != nil {
		return models.University{}, err
	}
	defer rows.Close()
	if rows.Next() {
		var university models.University
		if err := rows.Scan(
			&university.ID, &university.Name, &university.CountryID, &university.CountryName, &university.City,
			&university.State, &university.LogoImagePath, &university.CoverImagePath,
			&university.OfficialURL, &university.GraduateResearchURL, &university.ScholarshipURL,
			&university.ApplicationPortalURL, &university.ApplicationStyle, &university.Priority, &university.Status,
			&university.VaultPath, &university.Notes, &university.CreatedAt, &university.UpdatedAt,
		); err != nil {
			return models.University{}, err
		}
		return university, nil
	}
	return models.University{}, sql.ErrNoRows
}

func (s *Store) UpdateUniversity(id string, input models.UniversityInput) (models.University, error) {
	if clean(id) == "" {
		return models.University{}, errors.New("university id is required")
	}
	existing, err := s.getUniversityRow(id)
	if err != nil {
		return models.University{}, err
	}
	countryID := existing.CountryID
	if clean(input.CountryID) != "" || clean(input.CountryName) != "" {
		countryID, _, err = s.ensureCountry(input.CountryID, valueOr(input.CountryName, existing.CountryName))
		if err != nil {
			return models.University{}, err
		}
	}
	_, err = s.database.Conn.Exec(`
UPDATE universities SET
  name = ?, country_id = ?, city = ?, state = ?, logo_image_path = ?, cover_image_path = ?, official_url = ?, graduate_research_url = ?, scholarship_url = ?,
  application_portal_url = ?, application_style = ?, priority = ?, status = ?, notes = ?, updated_at = ?
WHERE id = ?
`, valueOr(input.Name, existing.Name), nullable(countryID), nullable(input.City), nullable(input.State), nullable(input.LogoImagePath), nullable(input.CoverImagePath), nullable(input.OfficialURL),
		nullable(input.GraduateResearchURL), nullable(input.ScholarshipURL), nullable(input.ApplicationPortalURL),
		nullable(input.ApplicationStyle), valueOr(input.Priority, existing.Priority), valueOr(input.Status, existing.Status), nullable(input.Notes), now(), id)
	if err != nil {
		return models.University{}, err
	}
	_ = s.insertTimeline("university", id, "", "updated", "University updated", valueOr(input.Name, existing.Name))
	s.upsertSearch("university", id, valueOr(input.Name, existing.Name), input.City+" "+input.State+" "+input.Notes)
	return s.getUniversityRow(id)
}

func (s *Store) DeleteUniversity(id string) error {
	id = clean(id)
	if id == "" {
		return errors.New("university id is required")
	}
	return s.withTx(func(tx *sql.Tx) error {
		rows, err := tx.Query("SELECT id FROM application_folders WHERE university_id = ?", id)
		if err != nil {
			return err
		}
		folderIDs := []string{}
		for rows.Next() {
			var folderID string
			if err := rows.Scan(&folderID); err != nil {
				_ = rows.Close()
				return err
			}
			folderIDs = append(folderIDs, folderID)
		}
		if err := rows.Close(); err != nil {
			return err
		}

		for _, folderID := range folderIDs {
			if err := s.deleteApplicationFolderTx(tx, folderID); err != nil {
				return err
			}
		}
		if err := execDeleteStatements(tx, id, []string{
			"UPDATE professors SET university_id = NULL WHERE university_id = ?",
			"UPDATE document_versions SET university_id = NULL WHERE university_id = ?",
			"UPDATE emails SET university_id = NULL WHERE university_id = ?",
			"DELETE FROM university_contacts WHERE university_id = ?",
			"DELETE FROM scholarships WHERE university_id = ?",
			"DELETE FROM labs WHERE university_id = ?",
			"DELETE FROM programs WHERE university_id = ?",
			"DELETE FROM source_records WHERE entity_type = 'university' AND entity_id = ?",
			"DELETE FROM vault_files WHERE entity_type = 'university' AND entity_id = ?",
			"DELETE FROM search_index WHERE entity_type = 'university' AND entity_id = ?",
			"DELETE FROM timeline_events WHERE entity_type = 'university' AND entity_id = ?",
		}); err != nil {
			return err
		}
		_, err = tx.Exec("DELETE FROM universities WHERE id = ?", id)
		return err
	})
}
