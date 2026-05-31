package services

import (
	"database/sql"
	"errors"
	"strings"

	"phd-command-center/internal/models"
)

const universityContactSelect = `
SELECT uc.id, uc.university_id, coalesce(u.name, ''), coalesce(uc.label, ''), lower(coalesce(uc.email, '')),
  coalesce(uc.contact_type, ''), coalesce(uc.notes, ''), coalesce(uc.linked_email_thread_id, ''),
  uc.created_at, uc.updated_at
FROM university_contacts uc
JOIN universities u ON u.id = uc.university_id
`

func scanUniversityContact(row rowScanner) (models.UniversityContact, error) {
	var contact models.UniversityContact
	err := row.Scan(
		&contact.ID, &contact.UniversityID, &contact.UniversityName, &contact.Label, &contact.Email,
		&contact.ContactType, &contact.Notes, &contact.LinkedEmailThreadID, &contact.CreatedAt, &contact.UpdatedAt,
	)
	return contact, err
}

func scanUniversityContacts(rows *sql.Rows) ([]models.UniversityContact, error) {
	contacts := []models.UniversityContact{}
	for rows.Next() {
		contact, err := scanUniversityContact(rows)
		if err != nil {
			return nil, err
		}
		contacts = append(contacts, contact)
	}
	return contacts, rows.Err()
}

func (s *Store) ListUniversityContacts() ([]models.UniversityContact, error) {
	rows, err := s.database.Conn.Query(universityContactSelect + `
ORDER BY u.name,
  CASE lower(coalesce(uc.contact_type, ''))
    WHEN 'graduate admissions' THEN 0
    WHEN 'graduate school' THEN 1
    WHEN 'department' THEN 2
    WHEN 'scholarship office' THEN 3
    WHEN 'programme coordinator' THEN 4
    ELSE 5
  END,
  uc.label, uc.email
`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanUniversityContacts(rows)
}

func (s *Store) listUniversityContactsForUniversity(universityID string) ([]models.UniversityContact, error) {
	rows, err := s.database.Conn.Query(universityContactSelect+`
WHERE uc.university_id = ?
ORDER BY
  CASE lower(coalesce(uc.contact_type, ''))
    WHEN 'graduate admissions' THEN 0
    WHEN 'graduate school' THEN 1
    WHEN 'department' THEN 2
    WHEN 'scholarship office' THEN 3
    WHEN 'programme coordinator' THEN 4
    ELSE 5
  END,
  uc.label, uc.email
`, universityID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanUniversityContacts(rows)
}

func (s *Store) getUniversityContactRow(id string) (models.UniversityContact, error) {
	row := s.database.Conn.QueryRow(universityContactSelect+"WHERE uc.id = ?", id)
	return scanUniversityContact(row)
}

func (s *Store) CreateUniversityContact(input models.UniversityContactInput) (models.UniversityContact, error) {
	universityID := clean(input.UniversityID)
	email := strings.ToLower(clean(input.Email))
	if universityID == "" {
		return models.UniversityContact{}, errors.New("university id is required")
	}
	if email == "" {
		return models.UniversityContact{}, errors.New("contact email is required")
	}
	if count(s.database.Conn, "SELECT COUNT(*) FROM universities WHERE id = ?", universityID) == 0 {
		return models.UniversityContact{}, sql.ErrNoRows
	}
	label := valueOr(input.Label, valueOr(input.ContactType, email))
	contactType := valueOr(input.ContactType, "General contact")
	id := newID()
	stamp := now()
	_, err := s.database.Conn.Exec(`
INSERT INTO university_contacts(
  id, university_id, label, email, contact_type, notes, linked_email_thread_id, created_at, updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`, id, universityID, label, email, contactType, nullable(input.Notes), nullable(input.LinkedEmailThreadID), stamp, stamp)
	if err != nil {
		return models.UniversityContact{}, err
	}
	_ = s.insertTimeline("university_contact", id, "", "created", "University contact added", label+" <"+email+">")
	s.upsertSearch("university_contact", id, label, email+" "+contactType+" "+input.Notes)
	return s.getUniversityContactRow(id)
}

func (s *Store) UpdateUniversityContact(id string, input models.UniversityContactInput) (models.UniversityContact, error) {
	id = clean(id)
	if id == "" {
		return models.UniversityContact{}, errors.New("contact id is required")
	}
	existing, err := s.getUniversityContactRow(id)
	if err != nil {
		return models.UniversityContact{}, err
	}
	universityID := valueOr(input.UniversityID, existing.UniversityID)
	email := strings.ToLower(valueOr(input.Email, existing.Email))
	if universityID == "" {
		return models.UniversityContact{}, errors.New("university id is required")
	}
	if email == "" {
		return models.UniversityContact{}, errors.New("contact email is required")
	}
	label := valueOr(input.Label, existing.Label)
	contactType := valueOr(input.ContactType, existing.ContactType)
	stamp := now()
	_, err = s.database.Conn.Exec(`
UPDATE university_contacts SET
  university_id = ?, label = ?, email = ?, contact_type = ?, notes = ?, linked_email_thread_id = ?, updated_at = ?
WHERE id = ?
`, universityID, label, email, contactType, nullable(input.Notes), nullable(input.LinkedEmailThreadID), stamp, id)
	if err != nil {
		return models.UniversityContact{}, err
	}
	_ = s.insertTimeline("university_contact", id, "", "updated", "University contact updated", label+" <"+email+">")
	s.upsertSearch("university_contact", id, label, email+" "+contactType+" "+input.Notes)
	return s.getUniversityContactRow(id)
}

func (s *Store) DeleteUniversityContact(id string) error {
	id = clean(id)
	if id == "" {
		return errors.New("contact id is required")
	}
	return s.withTx(func(tx *sql.Tx) error {
		if err := execDeleteStatements(tx, id, []string{
			"UPDATE emails SET university_contact_id = NULL WHERE university_contact_id = ?",
			"UPDATE email_threads SET university_contact_id = NULL WHERE university_contact_id = ?",
			"DELETE FROM search_index WHERE entity_type = 'university_contact' AND entity_id = ?",
			"DELETE FROM timeline_events WHERE entity_type = 'university_contact' AND entity_id = ?",
		}); err != nil {
			return err
		}
		_, err := tx.Exec("DELETE FROM university_contacts WHERE id = ?", id)
		return err
	})
}
