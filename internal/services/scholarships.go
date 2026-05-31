package services

import (
	"database/sql"
	"errors"

	"phd-command-center/internal/models"
)

func (s *Store) ListScholarships() ([]models.Scholarship, error) {
	rows, err := s.database.Conn.Query(`
SELECT sc.id, sc.name, coalesce(sc.country_id, ''), coalesce(c.name, ''), coalesce(sc.university_id, ''), coalesce(u.name, ''),
  coalesce(sc.program_id, ''), coalesce(p.program_name, ''), coalesce(sc.funding_type, ''), coalesce(sc.amount, ''),
  coalesce(sc.coverage, ''), coalesce(sc.eligibility, ''), coalesce(sc.deadline, ''), coalesce(sc.official_url, ''),
  coalesce(sc.application_url, ''), coalesce(sc.required_documents, ''), coalesce(sc.status, ''), coalesce(sc.notes, ''), sc.created_at, sc.updated_at
FROM scholarships sc
LEFT JOIN countries c ON c.id = sc.country_id
LEFT JOIN universities u ON u.id = sc.university_id
LEFT JOIN programs p ON p.id = sc.program_id
ORDER BY coalesce(sc.deadline, '9999-12-31'), sc.name
`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	scholarships := []models.Scholarship{}
	for rows.Next() {
		var scholarship models.Scholarship
		if err := rows.Scan(&scholarship.ID, &scholarship.ScholarshipName, &scholarship.CountryID, &scholarship.CountryName, &scholarship.UniversityID, &scholarship.UniversityName, &scholarship.ProgramID, &scholarship.ProgramName, &scholarship.FundingType, &scholarship.Amount, &scholarship.Coverage, &scholarship.Eligibility, &scholarship.Deadline, &scholarship.OfficialURL, &scholarship.ApplicationURL, &scholarship.RequiredDocuments, &scholarship.Status, &scholarship.Notes, &scholarship.CreatedAt, &scholarship.UpdatedAt); err != nil {
			return nil, err
		}
		scholarships = append(scholarships, scholarship)
	}
	return scholarships, rows.Err()
}

func (s *Store) GetScholarshipRow(id string) (models.Scholarship, error) {
	scholarships, err := s.ListScholarships()
	if err != nil {
		return models.Scholarship{}, err
	}
	for _, scholarship := range scholarships {
		if scholarship.ID == id {
			return scholarship, nil
		}
	}
	return models.Scholarship{}, sql.ErrNoRows
}

func (s *Store) CreateScholarship(input models.ScholarshipInput) (models.Scholarship, error) {
	name := clean(input.ScholarshipName)
	if name == "" {
		return models.Scholarship{}, errors.New("scholarship name is required")
	}
	countryID := clean(input.CountryID)
	if countryID == "" && clean(input.CountryName) != "" {
		var err error
		countryID, _, err = s.ensureCountry("", input.CountryName)
		if err != nil {
			return models.Scholarship{}, err
		}
	}
	universityID := clean(input.UniversityID)
	if universityID == "" && clean(input.UniversityName) != "" {
		if countryID == "" {
			var err error
			countryID, _, err = s.ensureCountry("", "Unknown")
			if err != nil {
				return models.Scholarship{}, err
			}
		}
		var err error
		universityID, _, err = s.ensureUniversity("", input.UniversityName, countryID)
		if err != nil {
			return models.Scholarship{}, err
		}
	}
	id := newID()
	stamp := now()
	_, err := s.database.Conn.Exec(`
INSERT INTO scholarships(
  id, name, country_id, university_id, program_id, official_url, funding_type, deadline, status, notes,
  amount, coverage, eligibility, application_url, required_documents, created_at, updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`, id, name, nullable(countryID), nullable(universityID), nullable(input.ProgramID), nullable(input.OfficialURL), nullable(input.FundingType), nullable(input.Deadline), valueOr(input.Status, "active"), nullable(input.Notes), nullable(input.Amount), nullable(input.Coverage), nullable(input.Eligibility), nullable(input.ApplicationURL), nullable(input.RequiredDocuments), stamp, stamp)
	if err != nil {
		return models.Scholarship{}, err
	}
	_ = s.insertTimeline("scholarship", id, "", "created", "Scholarship added", name)
	s.upsertSearch("scholarship", id, name, input.CountryName+" "+input.UniversityName+" "+input.Coverage+" "+input.Eligibility+" "+input.Notes)
	return s.GetScholarshipRow(id)
}

func (s *Store) UpdateScholarship(id string, input models.ScholarshipInput) (models.Scholarship, error) {
	if clean(id) == "" {
		return models.Scholarship{}, errors.New("scholarship id is required")
	}
	existing, err := s.GetScholarshipRow(id)
	if err != nil {
		return models.Scholarship{}, err
	}
	countryID := existing.CountryID
	if clean(input.CountryID) != "" || clean(input.CountryName) != "" {
		countryID, _, err = s.ensureCountry(input.CountryID, valueOr(input.CountryName, existing.CountryName))
		if err != nil {
			return models.Scholarship{}, err
		}
	}
	universityID := existing.UniversityID
	if clean(input.UniversityID) != "" || clean(input.UniversityName) != "" {
		if countryID == "" {
			countryID, _, err = s.ensureCountry("", "Unknown")
			if err != nil {
				return models.Scholarship{}, err
			}
		}
		universityID, _, err = s.ensureUniversity(input.UniversityID, valueOr(input.UniversityName, existing.UniversityName), countryID)
		if err != nil {
			return models.Scholarship{}, err
		}
	}
	_, err = s.database.Conn.Exec(`
UPDATE scholarships SET
  name = ?, country_id = ?, university_id = ?, program_id = ?, official_url = ?, funding_type = ?, deadline = ?, status = ?, notes = ?,
  amount = ?, coverage = ?, eligibility = ?, application_url = ?, required_documents = ?, updated_at = ?
WHERE id = ?
`, valueOr(input.ScholarshipName, existing.ScholarshipName), nullable(countryID), nullable(universityID), nullable(input.ProgramID), nullable(input.OfficialURL), nullable(input.FundingType), nullable(input.Deadline), valueOr(input.Status, existing.Status), nullable(input.Notes), nullable(input.Amount), nullable(input.Coverage), nullable(input.Eligibility), nullable(input.ApplicationURL), nullable(input.RequiredDocuments), now(), id)
	if err != nil {
		return models.Scholarship{}, err
	}
	_ = s.insertTimeline("scholarship", id, "", "updated", "Scholarship updated", valueOr(input.ScholarshipName, existing.ScholarshipName))
	s.upsertSearch("scholarship", id, valueOr(input.ScholarshipName, existing.ScholarshipName), input.CountryName+" "+input.UniversityName+" "+input.Coverage+" "+input.Eligibility+" "+input.Notes)
	return s.GetScholarshipRow(id)
}

func (s *Store) DeleteScholarship(id string) error {
	id = clean(id)
	if id == "" {
		return errors.New("scholarship id is required")
	}
	return s.withTx(func(tx *sql.Tx) error {
		if err := execDeleteStatements(tx, id, []string{
			"UPDATE application_folders SET scholarship_id = NULL WHERE scholarship_id = ?",
			"DELETE FROM source_records WHERE entity_type = 'scholarship' AND entity_id = ?",
			"DELETE FROM search_index WHERE entity_type = 'scholarship' AND entity_id = ?",
			"DELETE FROM timeline_events WHERE entity_type = 'scholarship' AND entity_id = ?",
		}); err != nil {
			return err
		}
		_, err := tx.Exec("DELETE FROM scholarships WHERE id = ?", id)
		return err
	})
}
