package services

import (
	"database/sql"
	"errors"
	"strings"

	"phd-command-center/internal/models"
)

const taskSelect = `
SELECT t.id, t.title, coalesce(t.folder_id, ''), coalesce(t.professor_id, ''),
  coalesce(t.related_university_id, ''), coalesce(t.related_paper_id, ''), coalesce(t.related_document_id, ''),
  coalesce(t.email_thread_id, ''), coalesce(t.due_date, ''), coalesce(t.priority, ''),
  coalesce(t.action_type, ''), coalesce(t.action_key, ''), coalesce(t.generated_by_rule, ''),
  coalesce(t.locked_until_stage, ''), coalesce(t.due_rule, ''), t.status, coalesce(t.notes, ''),
  coalesce(t.completed_at, ''), coalesce(t.cancelled_reason, ''), t.created_at, t.updated_at,
  coalesce(af.title, ''), trim(coalesce(pr.full_name, '') || CASE WHEN coalesce(u.name, '') <> '' THEN ' · ' || u.name ELSE '' END)
FROM tasks t
LEFT JOIN application_folders af ON af.id = t.folder_id
LEFT JOIN professors pr ON pr.id = t.professor_id
LEFT JOIN universities u ON u.id = coalesce(nullif(t.related_university_id, ''), af.university_id, pr.university_id)
`

func scanTask(row rowScanner) (models.Task, error) {
	var task models.Task
	err := row.Scan(
		&task.ID, &task.Title, &task.FolderID, &task.ProfessorID,
		&task.RelatedUniversityID, &task.RelatedPaperID, &task.RelatedDocumentID,
		&task.EmailThreadID, &task.DueDate, &task.Priority,
		&task.ActionType, &task.ActionKey, &task.GeneratedByRule,
		&task.LockedUntilStage, &task.DueRule, &task.Status, &task.Notes,
		&task.CompletedAt, &task.CancelledReason, &task.CreatedAt, &task.UpdatedAt,
		&task.RelatedName, &task.RelatedContext,
	)
	task.ApplicationID = task.FolderID
	return task, err
}

func scanTasks(rows *sql.Rows) ([]models.Task, error) {
	tasks := []models.Task{}
	for rows.Next() {
		task, err := scanTask(rows)
		if err != nil {
			return nil, err
		}
		tasks = append(tasks, task)
	}
	return tasks, rows.Err()
}

func (s *Store) GetTaskRow(id string) (models.Task, error) {
	rows, err := s.database.Conn.Query(taskSelect+"WHERE t.id = ?", id)
	if err != nil {
		return models.Task{}, err
	}
	defer rows.Close()
	if rows.Next() {
		return scanTask(rows)
	}
	return models.Task{}, sql.ErrNoRows
}

func (s *Store) CreateTask(input models.TaskInput) (models.Task, error) {
	title := clean(input.Title)
	if title == "" {
		return models.Task{}, errors.New("task title is required")
	}
	input.FolderID = valueOr(input.FolderID, input.ApplicationID)
	id := newID()
	stamp := now()
	_, err := s.database.Conn.Exec(`
INSERT INTO tasks(
  id, title, folder_id, professor_id, related_university_id, related_paper_id, related_document_id,
  email_thread_id, due_date, priority, action_type, action_key, generated_by_rule, locked_until_stage,
  due_rule, status, notes, completed_at, cancelled_reason, created_at, updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`, id, title, nullable(input.FolderID), nullable(input.ProfessorID), nullable(input.RelatedUniversityID), nullable(input.RelatedPaperID),
		nullable(input.RelatedDocumentID), nullable(input.EmailThreadID), nullable(input.DueDate), valueOr(input.Priority, "Medium"),
		valueOr(input.ActionType, "General"), nullable(input.ActionKey), nullable(input.GeneratedByRule), nullable(input.LockedUntilStage),
		nullable(input.DueRule), valueOr(input.Status, "open"), nullable(input.Notes), nullable(input.CompletedAt), nullable(input.CancelledReason), stamp, stamp)
	if err != nil {
		return models.Task{}, err
	}
	if clean(input.FolderID) != "" {
		_ = s.insertTimeline("task", id, input.FolderID, "created", "Task added", title)
	}
	s.upsertSearch("task", id, title, input.Notes)
	return s.GetTaskRow(id)
}

func (s *Store) UpdateTask(id string, input models.TaskInput) (models.Task, error) {
	id = clean(id)
	if id == "" {
		return models.Task{}, errors.New("task id is required")
	}
	existing, err := s.GetTaskRow(id)
	if err != nil {
		return models.Task{}, err
	}
	title := valueOr(input.Title, existing.Title)
	status := valueOr(input.Status, existing.Status)
	folderID := valueOr(valueOr(input.FolderID, input.ApplicationID), existing.FolderID)
	professorID := valueOr(input.ProfessorID, existing.ProfessorID)
	relatedUniversityID := valueOr(input.RelatedUniversityID, existing.RelatedUniversityID)
	relatedPaperID := valueOr(input.RelatedPaperID, existing.RelatedPaperID)
	relatedDocumentID := valueOr(input.RelatedDocumentID, existing.RelatedDocumentID)
	emailThreadID := valueOr(input.EmailThreadID, existing.EmailThreadID)
	actionKey := valueOr(input.ActionKey, existing.ActionKey)
	generatedByRule := valueOr(input.GeneratedByRule, existing.GeneratedByRule)
	lockedUntilStage := valueOr(input.LockedUntilStage, existing.LockedUntilStage)
	dueRule := valueOr(input.DueRule, existing.DueRule)
	completedAt := input.CompletedAt
	if completedAt == "" && strings.EqualFold(status, "done") {
		completedAt = valueOr(existing.CompletedAt, now())
	}
	stamp := now()
	_, err = s.database.Conn.Exec(`
UPDATE tasks SET
  title = ?, folder_id = ?, professor_id = ?, related_university_id = ?, related_paper_id = ?, related_document_id = ?,
  email_thread_id = ?, due_date = ?, priority = ?, action_type = ?, action_key = ?, generated_by_rule = ?,
  locked_until_stage = ?, due_rule = ?, status = ?, notes = ?, completed_at = ?, cancelled_reason = ?, updated_at = ?
WHERE id = ?
`, title, nullable(folderID), nullable(professorID), nullable(relatedUniversityID), nullable(relatedPaperID),
		nullable(relatedDocumentID), nullable(emailThreadID), nullable(input.DueDate), valueOr(input.Priority, existing.Priority),
		valueOr(input.ActionType, existing.ActionType), nullable(actionKey),
		nullable(generatedByRule), nullable(lockedUntilStage),
		nullable(dueRule), status, nullable(input.Notes), nullable(completedAt),
		nullable(input.CancelledReason), stamp, id)
	if err != nil {
		return models.Task{}, err
	}
	s.upsertSearch("task", id, title, input.Notes)
	task, err := s.GetTaskRow(id)
	if err == nil && task.FolderID != "" {
		_ = s.refreshOpportunityWorkflow(task.FolderID)
	}
	return task, err
}

func (s *Store) CompleteTask(id string) (models.Task, error) {
	id = clean(id)
	if id == "" {
		return models.Task{}, errors.New("task id is required")
	}
	stamp := now()
	_, err := s.database.Conn.Exec("UPDATE tasks SET status = 'done', completed_at = ?, updated_at = ? WHERE id = ?", stamp, stamp, id)
	if err != nil {
		return models.Task{}, err
	}
	task, err := s.GetTaskRow(id)
	if err == nil && task.FolderID != "" {
		_ = s.refreshOpportunityWorkflow(task.FolderID)
	}
	return task, err
}

func (s *Store) RescheduleTask(id string, dueDate string) (models.Task, error) {
	id = clean(id)
	if id == "" {
		return models.Task{}, errors.New("task id is required")
	}
	stamp := now()
	_, err := s.database.Conn.Exec("UPDATE tasks SET due_date = ?, updated_at = ? WHERE id = ?", nullable(dueDate), stamp, id)
	if err != nil {
		return models.Task{}, err
	}
	task, err := s.GetTaskRow(id)
	if err == nil && task.FolderID != "" {
		_ = s.refreshOpportunityWorkflow(task.FolderID)
	}
	return task, err
}

func (s *Store) DeleteTask(id string) error {
	id = clean(id)
	if id == "" {
		return errors.New("task id is required")
	}
	return s.withTx(func(tx *sql.Tx) error {
		if err := execDeleteStatements(tx, id, []string{
			"DELETE FROM search_index WHERE entity_type = 'task' AND entity_id = ?",
			"DELETE FROM timeline_events WHERE entity_type = 'task' AND entity_id = ?",
		}); err != nil {
			return err
		}
		_, err := tx.Exec("DELETE FROM tasks WHERE id = ?", id)
		return err
	})
}
