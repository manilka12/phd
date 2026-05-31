package services

import (
	"database/sql"
	"errors"
	"strings"

	"phd-command-center/internal/models"
)

const opportunityProfessorSelect = `
SELECT fp.id, fp.folder_id, coalesce(af.title, ''), fp.professor_id, coalesce(pr.full_name, ''),
  coalesce(fp.role, ''), coalesce(fp.outreach_stage, 'Not contacted'), coalesce(fp.latest_outcome, ''),
  coalesce(fp.first_email_sent_at, ''), coalesce(fp.follow_up_1_due_at, ''), coalesce(fp.follow_up_1_sent_at, ''),
  coalesce(fp.follow_up_2_due_at, ''), coalesce(fp.follow_up_2_sent_at, ''), coalesce(fp.next_follow_up_due_at, ''),
  coalesce(fp.reply_received_at, ''), coalesce(fp.rejection_reason, ''), coalesce(fp.positive_notes, ''),
  coalesce(fp.requested_documents, ''), coalesce(fp.notes, ''), coalesce(fp.email_thread_id, ''),
  fp.created_at, coalesce(fp.updated_at, fp.created_at)
FROM folder_professors fp
JOIN professors pr ON pr.id = fp.professor_id
JOIN application_folders af ON af.id = fp.folder_id
`

func scanOpportunityProfessor(row rowScanner) (models.OpportunityProfessor, error) {
	var item models.OpportunityProfessor
	err := row.Scan(
		&item.ID, &item.FolderID, &item.FolderTitle, &item.ProfessorID, &item.ProfessorName,
		&item.Role, &item.OutreachStage, &item.LatestOutcome,
		&item.FirstEmailSentAt, &item.FollowUp1DueAt, &item.FollowUp1SentAt,
		&item.FollowUp2DueAt, &item.FollowUp2SentAt, &item.NextFollowUpDueAt,
		&item.ReplyReceivedAt, &item.RejectionReason, &item.PositiveNotes,
		&item.RequestedDocuments, &item.Notes, &item.EmailThreadID,
		&item.CreatedAt, &item.UpdatedAt,
	)
	item.ApplicationID = item.FolderID
	item.ApplicationTitle = item.FolderTitle
	return item, err
}

func scanOpportunityProfessors(rows *sql.Rows) ([]models.OpportunityProfessor, error) {
	items := []models.OpportunityProfessor{}
	for rows.Next() {
		item, err := scanOpportunityProfessor(rows)
		if err != nil {
			return nil, err
		}
		items = append(items, item)
	}
	return items, rows.Err()
}

func (s *Store) listOpportunityProfessorsForFolder(folderID string) ([]models.OpportunityProfessor, error) {
	rows, err := s.database.Conn.Query(opportunityProfessorSelect+"WHERE fp.folder_id = ? ORDER BY pr.full_name", folderID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanOpportunityProfessors(rows)
}

func (s *Store) listOpportunityProfessorsForProfessor(professorID string) ([]models.OpportunityProfessor, error) {
	rows, err := s.database.Conn.Query(opportunityProfessorSelect+"WHERE fp.professor_id = ? ORDER BY af.updated_at DESC", professorID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanOpportunityProfessors(rows)
}

func (s *Store) getOpportunityProfessor(folderID string, professorID string) (models.OpportunityProfessor, error) {
	row := s.database.Conn.QueryRow(opportunityProfessorSelect+"WHERE fp.folder_id = ? AND fp.professor_id = ?", folderID, professorID)
	return scanOpportunityProfessor(row)
}

func (s *Store) UpdateOutreachStage(folderID string, professorID string, input models.OpportunityProfessorInput) (models.OpportunityProfessor, error) {
	folderID = clean(folderID)
	professorID = clean(professorID)
	if folderID == "" || professorID == "" {
		return models.OpportunityProfessor{}, errors.New("folder id and professor id are required")
	}
	existing, err := s.getOpportunityProfessor(folderID, professorID)
	if err != nil {
		return models.OpportunityProfessor{}, err
	}
	stamp := now()
	_, err = s.database.Conn.Exec(`
UPDATE folder_professors SET
  role = ?, outreach_stage = ?, latest_outcome = ?, first_email_sent_at = ?, follow_up_1_due_at = ?,
  follow_up_1_sent_at = ?, follow_up_2_due_at = ?, follow_up_2_sent_at = ?, next_follow_up_due_at = ?,
  reply_received_at = ?, rejection_reason = ?, positive_notes = ?, requested_documents = ?, notes = ?,
  email_thread_id = ?, updated_at = ?
WHERE folder_id = ? AND professor_id = ?
`, valueOr(input.Role, existing.Role), valueOr(input.OutreachStage, existing.OutreachStage), nullable(valueOr(input.LatestOutcome, existing.LatestOutcome)),
		nullable(valueOr(input.FirstEmailSentAt, existing.FirstEmailSentAt)), nullable(valueOr(input.FollowUp1DueAt, existing.FollowUp1DueAt)),
		nullable(valueOr(input.FollowUp1SentAt, existing.FollowUp1SentAt)), nullable(valueOr(input.FollowUp2DueAt, existing.FollowUp2DueAt)),
		nullable(valueOr(input.FollowUp2SentAt, existing.FollowUp2SentAt)), nullable(valueOr(input.NextFollowUpDueAt, existing.NextFollowUpDueAt)),
		nullable(valueOr(input.ReplyReceivedAt, existing.ReplyReceivedAt)), nullable(valueOr(input.RejectionReason, existing.RejectionReason)),
		nullable(valueOr(input.PositiveNotes, existing.PositiveNotes)), nullable(valueOr(input.RequestedDocuments, existing.RequestedDocuments)),
		nullable(valueOr(input.Notes, existing.Notes)), nullable(valueOr(input.EmailThreadID, existing.EmailThreadID)), stamp, folderID, professorID)
	if err != nil {
		return models.OpportunityProfessor{}, err
	}
	_ = s.refreshOpportunityWorkflow(folderID)
	return s.getOpportunityProfessor(folderID, professorID)
}

func (s *Store) MarkProfessorReply(folderID string, professorID string, outcome string) (models.OpportunityProfessor, error) {
	folderID = clean(folderID)
	professorID = clean(professorID)
	outcome = valueOr(outcome, "Neutral / needs reply")
	if folderID == "" || professorID == "" {
		return models.OpportunityProfessor{}, errors.New("folder id and professor id are required")
	}
	stamp := now()
	_, err := s.database.Conn.Exec(`
UPDATE folder_professors
SET outreach_stage = 'Reply received',
    latest_outcome = ?,
    reply_received_at = ?,
    rejection_reason = NULL,
    positive_notes = NULL,
    updated_at = ?
WHERE folder_id = ? AND professor_id = ?
`, outcome, stamp, stamp, folderID, professorID)
	if err != nil {
		return models.OpportunityProfessor{}, err
	}
	if strings.EqualFold(outcome, "Neutral / needs reply") {
		_, _ = s.database.Conn.Exec(`
UPDATE application_folders
SET status = 'Follow-up needed', updated_at = ?
WHERE id = ? AND status IN ('Positive professor reply', 'Rejected', 'Negative professor reply', 'Waiting reply')
`, stamp, folderID)
	}
	_ = s.ensureGeneratedTask(models.TaskInput{
		Title:           "Reply to professor email",
		FolderID:        folderID,
		ProfessorID:     professorID,
		Priority:        "High",
		ActionType:      "Email reply",
		ActionKey:       "reply_to_email",
		GeneratedByRule: "reply_received",
	}, "reply_received")
	_ = s.refreshOpportunityWorkflow(folderID)
	return s.getOpportunityProfessor(folderID, professorID)
}

func (s *Store) MarkOpportunityPositive(folderID string, professorID string, notes string) (models.OpportunityProfessor, error) {
	relation, err := s.MarkProfessorReply(folderID, professorID, "Positive")
	if err != nil {
		return models.OpportunityProfessor{}, err
	}
	stamp := now()
	_, err = s.database.Conn.Exec(`
UPDATE folder_professors
SET outreach_stage = 'Reply received',
    latest_outcome = 'Positive',
    rejection_reason = NULL,
    positive_notes = ?,
    updated_at = ?
WHERE folder_id = ? AND professor_id = ?
`, nullable(notes), stamp, folderID, professorID)
	if err != nil {
		return models.OpportunityProfessor{}, err
	}
	_, _ = s.database.Conn.Exec("UPDATE application_folders SET status = 'Positive professor reply', updated_at = ? WHERE id = ?", stamp, folderID)
	for _, task := range []models.TaskInput{
		{Title: "Adapt CV for this professor/programme", FolderID: folderID, ProfessorID: professorID, Priority: "High", ActionType: "Document", ActionKey: "adapt_cv", GeneratedByRule: "positive_reply"},
		{Title: "Write SOP", FolderID: folderID, ProfessorID: professorID, Priority: "High", ActionType: "Document", ActionKey: "write_sop", GeneratedByRule: "positive_reply"},
		{Title: "Write research proposal", FolderID: folderID, ProfessorID: professorID, Priority: "High", ActionType: "Document", ActionKey: "write_proposal", GeneratedByRule: "positive_reply"},
		{Title: "Prepare meeting/application notes", FolderID: folderID, ProfessorID: professorID, Priority: "Medium", ActionType: "Document", ActionKey: "prepare_meeting_notes", GeneratedByRule: "positive_reply"},
	} {
		_ = s.ensureGeneratedTask(task, "positive_reply")
	}
	_ = s.refreshOpportunityWorkflow(folderID)
	relation, _ = s.getOpportunityProfessor(folderID, professorID)
	return relation, nil
}

func (s *Store) MarkOpportunityRejected(folderID string, professorID string, reason string) (models.OpportunityProfessor, error) {
	folderID = clean(folderID)
	professorID = clean(professorID)
	reason = valueOr(reason, "Rejected")
	if folderID == "" || professorID == "" {
		return models.OpportunityProfessor{}, errors.New("folder id and professor id are required")
	}
	stamp := now()
	_, err := s.database.Conn.Exec(`
UPDATE folder_professors
SET outreach_stage = 'Closed',
    latest_outcome = 'Rejected',
    reply_received_at = coalesce(reply_received_at, ?),
    rejection_reason = ?,
    positive_notes = NULL,
    updated_at = ?
WHERE folder_id = ? AND professor_id = ?
`, stamp, reason, stamp, folderID, professorID)
	if err != nil {
		return models.OpportunityProfessor{}, err
	}
	_, _ = s.database.Conn.Exec("UPDATE application_folders SET status = 'Rejected', updated_at = ? WHERE id = ?", stamp, folderID)
	_ = s.refreshOpportunityWorkflow(folderID)
	return s.getOpportunityProfessor(folderID, professorID)
}
