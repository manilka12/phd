package services

import (
	"database/sql"
	"errors"
	"fmt"
	"strings"

	"phd-command-center/internal/models"
)

func (s *Store) GetEmailRow(id string) (models.Email, error) {
	emails, err := s.listEmails("WHERE e.id = ?", id)
	if err != nil {
		return models.Email{}, err
	}
	if len(emails) == 0 {
		return models.Email{}, sql.ErrNoRows
	}
	return emails[0], nil
}

func (s *Store) MarkEmailThreadRead(id string) ([]models.Email, error) {
	id = clean(id)
	if id == "" {
		return nil, errors.New("email thread or message id is required")
	}
	emails, err := s.listEmails("WHERE e.thread_id = ? OR e.id = ? ORDER BY coalesce(e.sent_at, e.received_at, e.created_at)", id, id)
	if err != nil {
		return nil, err
	}
	if len(emails) == 0 {
		return []models.Email{}, nil
	}

	stamp := now()
	ids := make([]any, 0, len(emails)+1)
	placeholders := make([]string, 0, len(emails))
	threadIDs := map[string]bool{}
	for _, email := range emails {
		placeholders = append(placeholders, "?")
		ids = append(ids, email.ID)
		if clean(email.ThreadID) != "" {
			threadIDs[email.ThreadID] = true
		}
	}
	_, err = s.database.Conn.Exec(fmt.Sprintf(`
UPDATE emails
SET status = 'Read', updated_at = ?
WHERE id IN (%s)
  AND lower(coalesce(direction, '')) = 'inbound'
  AND lower(coalesce(status, '')) IN ('unread', 'received')
`, strings.Join(placeholders, ",")), append([]any{stamp}, ids...)...)
	if err != nil {
		return nil, err
	}
	for threadID := range threadIDs {
		_, _ = s.database.Conn.Exec("UPDATE email_threads SET status = 'Read', updated_at = ? WHERE id = ?", stamp, threadID)
	}
	return s.listEmails("WHERE e.thread_id = ? OR e.id = ? ORDER BY coalesce(e.sent_at, e.received_at, e.created_at)", id, id)
}

func (s *Store) CreateEmail(input models.EmailInput) (models.Email, error) {
	input.FolderID = valueOr(input.FolderID, input.ApplicationID)
	if clean(input.Subject) == "" && clean(input.Body) == "" {
		return models.Email{}, errors.New("email subject or body is required")
	}
	threadID := newID()
	id := newID()
	stamp := now()
	_, err := s.database.Conn.Exec(`
INSERT INTO email_threads(id, folder_id, professor_id, university_contact_id, subject, status, created_at, updated_at)
VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`, threadID, nullable(input.FolderID), nullable(input.ProfessorID), nullable(input.UniversityContactID), nullable(input.Subject), valueOr(input.Status, "Draft"), stamp, stamp)
	if err != nil {
		return models.Email{}, err
	}
	_, err = s.database.Conn.Exec(`
INSERT INTO emails(
  id, thread_id, folder_id, professor_id, university_id, university_contact_id, subject, body, snippet, email_type, direction, status,
  sender_email, recipient_emails, cc_emails, sent_at, received_at, replied_at, notes, created_at, updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`, id, threadID, nullable(input.FolderID), nullable(input.ProfessorID), nullable(input.UniversityID), nullable(input.UniversityContactID), nullable(input.Subject),
		nullable(input.Body), nullable(emailSnippet(input.Body)), valueOr(input.EmailType, "Initial outreach"), valueOr(input.Direction, "outbound"), valueOr(input.Status, "Draft"),
		nullable(input.SenderEmail), nullable(input.RecipientEmails), nullable(input.CcEmails),
		nullable(input.SentAt), nullable(input.ReceivedAt), nullable(input.RepliedAt), nullable(input.Notes), stamp, stamp)
	if err != nil {
		return models.Email{}, err
	}
	if clean(input.FolderID) != "" {
		_ = s.insertTimeline("email", id, input.FolderID, "created", "Email drafted", valueOr(input.Subject, "Email"))
	}
	_ = s.applyEmailWorkflow(input.FolderID, input.ProfessorID, threadID, input)
	s.upsertSearch("email", id, valueOr(input.Subject, "Email"), input.Body+" "+input.Notes)
	return s.GetEmailRow(id)
}

func (s *Store) applyEmailWorkflow(folderID string, professorID string, threadID string, input models.EmailInput) error {
	folderID = clean(folderID)
	professorID = clean(professorID)
	universityID := clean(input.UniversityID)
	if strings.EqualFold(input.Direction, "inbound") {
		if folderID == "" && professorID == "" && universityID == "" {
			return nil
		}
		title := "Reply to professor/university email"
		if professorID == "" {
			title = "Reply to university email"
		}
		_ = s.ensureGeneratedTask(models.TaskInput{
			Title:               title,
			FolderID:            folderID,
			ProfessorID:         professorID,
			RelatedUniversityID: universityID,
			EmailThreadID:       threadID,
			Priority:            "High",
			ActionType:          "Email reply",
			ActionKey:           "reply_to_email",
			GeneratedByRule:     "inbound_email",
		}, "inbound_email")
		if folderID != "" && professorID != "" {
			_, _ = s.database.Conn.Exec(`
UPDATE folder_professors
SET outreach_stage = 'Reply received', reply_received_at = coalesce(reply_received_at, ?), latest_outcome = coalesce(nullif(latest_outcome, ''), 'Neutral / needs reply'), email_thread_id = coalesce(nullif(email_thread_id, ''), ?), updated_at = ?
WHERE folder_id = ? AND professor_id = ?
`, now(), threadID, now(), folderID, professorID)
		}
		if folderID != "" {
			_ = s.refreshOpportunityWorkflow(folderID)
		}
		return nil
	}
	if folderID == "" {
		return nil
	}
	if !strings.EqualFold(input.Status, "Sent") && clean(input.SentAt) == "" {
		return nil
	}
	sentAt := valueOr(input.SentAt, now())
	emailType := strings.ToLower(input.EmailType + " " + input.Subject)
	if professorID != "" && (strings.Contains(emailType, "initial") || !strings.Contains(emailType, "follow")) {
		_, _ = s.database.Conn.Exec(`
UPDATE folder_professors
SET outreach_stage = 'Waiting reply', first_email_sent_at = coalesce(first_email_sent_at, ?),
    follow_up_1_due_at = coalesce(follow_up_1_due_at, ?), next_follow_up_due_at = coalesce(next_follow_up_due_at, ?),
    email_thread_id = coalesce(nullif(email_thread_id, ''), ?), updated_at = ?
WHERE folder_id = ? AND professor_id = ?
`, sentAt, dateDaysFromNow(14), dateDaysFromNow(14), threadID, now(), folderID, professorID)
		_ = s.ensureGeneratedTask(models.TaskInput{
			Title:           "Waiting for professor reply",
			FolderID:        folderID,
			ProfessorID:     professorID,
			EmailThreadID:   threadID,
			Priority:        "Medium",
			ActionType:      "Waiting",
			ActionKey:       "waiting_for_reply",
			GeneratedByRule: "first_email_sent",
			Status:          "waiting",
		}, "first_email_sent")
		_ = s.ensureGeneratedTask(models.TaskInput{
			Title:           "Send follow-up 1",
			FolderID:        folderID,
			ProfessorID:     professorID,
			EmailThreadID:   threadID,
			DueDate:         dateDaysFromNow(14),
			Priority:        "High",
			ActionType:      "Follow-up",
			ActionKey:       "send_follow_up_1",
			GeneratedByRule: "first_email_sent",
			DueRule:         "14 days after first email",
		}, "first_email_sent")
	}
	if professorID != "" && strings.Contains(emailType, "follow") {
		relation, err := s.getOpportunityProfessor(folderID, professorID)
		if err == nil && clean(relation.FollowUp1SentAt) == "" {
			_, _ = s.database.Conn.Exec(`
UPDATE folder_professors
SET outreach_stage = 'Follow-up 1 sent', follow_up_1_sent_at = ?, follow_up_2_due_at = coalesce(follow_up_2_due_at, ?),
    next_follow_up_due_at = ?, updated_at = ?
WHERE folder_id = ? AND professor_id = ?
`, sentAt, dateDaysFromNow(7), dateDaysFromNow(7), now(), folderID, professorID)
			_ = s.ensureGeneratedTask(models.TaskInput{
				Title:           "Send follow-up 2",
				FolderID:        folderID,
				ProfessorID:     professorID,
				EmailThreadID:   threadID,
				DueDate:         dateDaysFromNow(7),
				Priority:        "High",
				ActionType:      "Follow-up",
				ActionKey:       "send_follow_up_2",
				GeneratedByRule: "follow_up_1_sent",
				DueRule:         "7 days after follow-up 1",
			}, "follow_up_1_sent")
		} else if err == nil && clean(relation.FollowUp2SentAt) == "" {
			_, _ = s.database.Conn.Exec(`
UPDATE folder_professors
SET outreach_stage = 'Follow-up 2 sent', follow_up_2_sent_at = ?, next_follow_up_due_at = NULL, updated_at = ?
WHERE folder_id = ? AND professor_id = ?
`, sentAt, now(), folderID, professorID)
			_ = s.ensureGeneratedTask(models.TaskInput{
				Title:           "Final wait / close as no response",
				FolderID:        folderID,
				ProfessorID:     professorID,
				EmailThreadID:   threadID,
				DueDate:         dateDaysFromNow(7),
				Priority:        "Medium",
				ActionType:      "Follow-up",
				ActionKey:       "final_wait_no_response",
				GeneratedByRule: "follow_up_2_sent",
			}, "follow_up_2_sent")
		}
	}
	_ = s.refreshOpportunityWorkflow(folderID)
	return nil
}
