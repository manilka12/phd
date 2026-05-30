package services

import (
	"phd-command-center/internal/models"
)

func (s *Store) ListDocuments() ([]models.DocumentVersion, error) {
	return s.listDocuments("ORDER BY dv.updated_at DESC")
}

func (s *Store) ListPublications() ([]models.Publication, error) {
	return s.listPublications("GROUP BY p.id ORDER BY p.year DESC, p.updated_at DESC")
}

func (s *Store) ListEmails() ([]models.Email, error) {
	return s.listEmails("ORDER BY coalesce(e.sent_at, e.received_at, e.updated_at) DESC")
}

func (s *Store) ListTasks() ([]models.Task, error) {
	rows, err := s.database.Conn.Query(taskSelect + `
ORDER BY CASE lower(t.status) WHEN 'done' THEN 1 WHEN 'cancelled' THEN 2 ELSE 0 END,
  coalesce(t.due_date, '9999-12-31'), t.created_at DESC
`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanTasks(rows)
}
