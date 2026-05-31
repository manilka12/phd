package services

import (
	"strings"
	"time"

	"phd-command-center/internal/models"
)

func dateDaysFromNow(days int) string {
	return time.Now().UTC().AddDate(0, 0, days).Format("2006-01-02")
}

func dateToday() string {
	return time.Now().UTC().Format("2006-01-02")
}

func dueDatePassed(value string) bool {
	value = clean(value)
	if value == "" {
		return false
	}
	parsed, err := time.Parse("2006-01-02", value)
	if err != nil {
		return false
	}
	today, _ := time.Parse("2006-01-02", dateToday())
	return !parsed.After(today)
}

func isClosedTaskStatus(status string) bool {
	switch strings.ToLower(clean(status)) {
	case "done", "completed", "cancelled":
		return true
	default:
		return false
	}
}

func hasOpenGeneratedTask(tasks []models.Task, key string) bool {
	for _, task := range tasks {
		if task.ActionKey == key && !isClosedTaskStatus(task.Status) {
			return true
		}
	}
	return false
}

func hasProfessorEmail(professors []models.Professor) bool {
	for _, professor := range professors {
		if clean(professor.Email) != "" {
			return true
		}
	}
	return false
}

func hasInboundReply(emails []models.Email) bool {
	for _, email := range emails {
		if strings.EqualFold(email.Direction, "inbound") && clean(email.ReceivedAt) != "" {
			return true
		}
	}
	return false
}

func hasFirstEmailSent(emails []models.Email, outreach []models.OpportunityProfessor) bool {
	for _, relation := range outreach {
		if clean(relation.FirstEmailSentAt) != "" {
			return true
		}
	}
	for _, email := range emails {
		if !strings.EqualFold(email.Direction, "outbound") {
			continue
		}
		if strings.Contains(strings.ToLower(email.EmailType), "initial") || strings.Contains(strings.ToLower(email.Subject), "phd") || strings.EqualFold(email.Status, "Sent") {
			return true
		}
	}
	return false
}

func reviewedPaperCount(publications []models.Publication) int {
	total := 0
	for _, paper := range publications {
		status := strings.ToLower(clean(paper.ReadStatus))
		if status == "summarized" || status == "reviewed" || status == "read" {
			total++
		}
	}
	return total
}

func hasUnreadInbound(emails []models.Email) bool {
	for _, email := range emails {
		if strings.EqualFold(email.Direction, "inbound") && (strings.EqualFold(email.Status, "received") || strings.EqualFold(email.Status, "unread")) {
			return true
		}
	}
	return false
}

func latestOutcome(outreach []models.OpportunityProfessor) string {
	for _, relation := range outreach {
		if clean(relation.LatestOutcome) != "" {
			return relation.LatestOutcome
		}
	}
	return ""
}

func (s *Store) computeNextActionForFolderID(folderID string) (string, error) {
	folder, err := s.GetApplicationFolderRow(folderID)
	if err != nil {
		return "", err
	}
	professors, _ := s.listProfessorsForFolder(folderID)
	emails, _ := s.listEmailsForFolder(folderID)
	publications, _ := s.listPublicationsForFolder(folderID)
	tasks, _ := s.listTasksForFolder(folderID)
	outreach, _ := s.listOpportunityProfessorsForFolder(folderID)
	return s.computeNextAction(folder, professors, emails, publications, tasks, outreach), nil
}

func (s *Store) computeNextAction(folder models.ApplicationFolder, professors []models.Professor, emails []models.Email, publications []models.Publication, tasks []models.Task, outreach []models.OpportunityProfessor) string {
	if clean(folder.ProgrammeName) == "" && (clean(folder.Title) == "" || strings.EqualFold(folder.Title, folder.UniversityName)) {
		return "Add programme details"
	}
	if clean(folder.UniversityID) == "" || strings.EqualFold(folder.UniversityName, "Unknown University") {
		return "Add university"
	}
	if clean(folder.FundingStatus) == "" {
		return "Add funding status"
	}
	if clean(folder.Deadline) == "" {
		return "Add deadline"
	}
	if clean(folder.OfficialURL) == "" {
		return "Add official URL/source"
	}
	if len(professors) == 0 && clean(folder.PrimaryProfessorID) == "" {
		return "Add at least one professor"
	}
	if !hasProfessorEmail(professors) {
		return "Add professor email"
	}
	if clean(folder.ResearchTopic) == "" {
		return "Add research topic"
	}
	if len(publications) == 0 {
		return "Add related papers by selected professor"
	}
	if reviewedPaperCount(publications) == 0 {
		return "Read and summarize paper"
	}
	if hasUnreadInbound(emails) || hasOpenGeneratedTask(tasks, "reply_to_email") {
		return "Reply to professor email"
	}
	outcome := strings.ToLower(latestOutcome(outreach))
	if outcome == "rejected" || outcome == "no funding" || outcome == "not accepting students" || strings.EqualFold(folder.Status, "Rejected") {
		return "Close application"
	}
	if outcome == "positive" || outcome == "asked for cv" || outcome == "asked for proposal" || outcome == "meeting suggested" || strings.EqualFold(folder.Status, "Positive professor reply") {
		return "Prepare requested documents"
	}
	for _, relation := range outreach {
		if clean(relation.FollowUp1DueAt) != "" && clean(relation.FollowUp1SentAt) == "" && dueDatePassed(relation.FollowUp1DueAt) {
			return "Send follow-up 1"
		}
		if clean(relation.FollowUp2DueAt) != "" && clean(relation.FollowUp2SentAt) == "" && dueDatePassed(relation.FollowUp2DueAt) {
			return "Send follow-up 2"
		}
	}
	if hasFirstEmailSent(emails, outreach) {
		if hasInboundReply(emails) {
			return "Reply to professor email"
		}
		return "Waiting for reply"
	}
	return "Draft/send first email to professor"
}

func (s *Store) buildActionRoadmap(folder models.ApplicationFolder, professors []models.Professor, emails []models.Email, publications []models.Publication, tasks []models.Task, outreach []models.OpportunityProfessor) []models.WorkflowAction {
	actions := []models.WorkflowAction{}
	add := func(key string, label string, state string, reason string, targetType string, targetID string) {
		actions = append(actions, models.WorkflowAction{Key: key, Label: label, State: state, Reason: reason, TargetType: targetType, TargetID: targetID})
	}

	if clean(folder.ProgrammeName) == "" && (clean(folder.Title) == "" || strings.EqualFold(folder.Title, folder.UniversityName)) {
		add("add_programme_name", "Add programme details", "available", "", "application", folder.ID)
	}
	if clean(folder.FundingStatus) == "" {
		add("add_funding_status", "Add funding status", "available", "", "application", folder.ID)
	}
	if clean(folder.Deadline) == "" {
		add("add_deadline", "Add deadline", "available", "", "application", folder.ID)
	}
	if clean(folder.OfficialURL) == "" {
		add("add_official_url", "Add official URL/source", "available", "", "application", folder.ID)
	}
	if len(professors) == 0 {
		add("add_professor", "Add professor", "available", "", "application", folder.ID)
	} else if !hasProfessorEmail(professors) {
		add("add_professor_email", "Add professor email", "available", "", "professor", professors[0].ID)
	}
	if clean(folder.ResearchTopic) == "" {
		add("add_research_topic", "Add research topic", "available", "", "application", folder.ID)
	}
	if len(publications) == 0 {
		add("add_related_papers", "Add related papers", "available", "", "application", folder.ID)
	} else if reviewedPaperCount(publications) == 0 {
		add("read_summarize_paper", "Read and summarize paper", "available", "", "paper", publications[0].ID)
	} else if !hasFirstEmailSent(emails, outreach) {
		add("send_first_email", "Send first email", "available", "", "application", folder.ID)
	}

	waitingAdded := false
	for _, relation := range outreach {
		if clean(relation.FirstEmailSentAt) != "" && clean(relation.ReplyReceivedAt) == "" {
			add("waiting_reply", "Waiting for professor reply", "waiting", "", "professor", relation.ProfessorID)
			waitingAdded = true
			break
		}
	}
	if !waitingAdded && hasFirstEmailSent(emails, outreach) && !hasInboundReply(emails) {
		add("waiting_reply", "Waiting for professor reply", "waiting", "", "application", folder.ID)
	}

	outcome := strings.ToLower(latestOutcome(outreach))
	docUnlocked := outcome == "positive" || outcome == "asked for cv" || outcome == "asked for proposal" || outcome == "meeting suggested" || strings.EqualFold(folder.Status, "Positive professor reply")
	if docUnlocked {
		add("prepare_documents", "Prepare requested documents", "available", "", "application", folder.ID)
	} else {
		add("write_cv", "Write CV version", "locked", "Locked until positive professor reply or official application stage", "application", folder.ID)
		add("write_sop", "Write SOP", "locked", "Locked until positive professor reply", "application", folder.ID)
		add("write_proposal", "Write proposal", "locked", "Locked until professor asks for proposal", "application", folder.ID)
		add("submit_application", "Submit official application", "locked", "Locked until funding/application route is confirmed", "application", folder.ID)
	}
	return actions
}

func (s *Store) refreshOpportunityWorkflow(folderID string) error {
	folderID = clean(folderID)
	if folderID == "" {
		return nil
	}
	folder, err := s.GetApplicationFolderRow(folderID)
	if err != nil {
		return err
	}
	action, err := s.computeNextActionForFolderID(folderID)
	if err != nil {
		return err
	}
	stamp := now()
	if folder.NextActionSource == "manual" {
		_, err = s.database.Conn.Exec("UPDATE application_folders SET next_action_generated = ?, updated_at = ? WHERE id = ?", action, stamp, folderID)
		return err
	}
	_, err = s.database.Conn.Exec("UPDATE application_folders SET next_action = ?, next_action_generated = ?, next_action_source = 'generated', updated_at = ? WHERE id = ?", action, action, stamp, folderID)
	return err
}

func (s *Store) ensureGeneratedTask(input models.TaskInput, rule string) error {
	if clean(input.FolderID) == "" && clean(input.ProfessorID) == "" && clean(input.RelatedUniversityID) == "" {
		return nil
	}
	actionKey := clean(input.ActionKey)
	if actionKey == "" {
		actionKey = clean(input.Title)
	}
	if actionKey == "" {
		return nil
	}
	if count(s.database.Conn, `
SELECT COUNT(*) FROM tasks
WHERE coalesce(folder_id, '') = coalesce(?, '')
  AND coalesce(professor_id, '') = coalesce(?, '')
  AND coalesce(action_key, '') = ?
  AND lower(coalesce(status, '')) NOT IN ('done', 'completed', 'cancelled')
`, input.FolderID, input.ProfessorID, actionKey) > 0 {
		return nil
	}
	input.ActionKey = actionKey
	input.GeneratedByRule = valueOr(input.GeneratedByRule, rule)
	if input.Status == "" {
		input.Status = "open"
	}
	_, err := s.CreateTask(input)
	return err
}

func (s *Store) syncOpportunitySetupTasks(folderID string, input models.ApplicationFolderInput) error {
	if clean(folderID) == "" {
		return nil
	}
	if clean(input.Title) == "" && clean(input.DisplayTitleOverride) == "" && clean(applicationProgrammeName(input)) == "" {
		_ = s.ensureGeneratedTask(models.TaskInput{Title: "Add programme details", FolderID: folderID, Priority: "High", ActionType: "Setup blocker", ActionKey: "add_programme_name", GeneratedByRule: "opportunity_setup"}, "opportunity_setup")
	}
	if clean(input.UniversityID) == "" && clean(input.UniversityName) == "" {
		_ = s.ensureGeneratedTask(models.TaskInput{Title: "Add university", FolderID: folderID, Priority: "High", ActionType: "Setup blocker", ActionKey: "add_university", GeneratedByRule: "opportunity_setup"}, "opportunity_setup")
	}
	if clean(input.PrimaryProfessorID) == "" && clean(input.ProfessorName) == "" {
		_ = s.ensureGeneratedTask(models.TaskInput{Title: "Add professor", FolderID: folderID, Priority: "High", ActionType: "Setup blocker", ActionKey: "add_professor", GeneratedByRule: "opportunity_setup"}, "opportunity_setup")
	}
	if clean(input.Deadline) == "" {
		_ = s.ensureGeneratedTask(models.TaskInput{Title: "Add deadline", FolderID: folderID, Priority: "High", ActionType: "Setup blocker", ActionKey: "add_deadline", GeneratedByRule: "opportunity_setup"}, "opportunity_setup")
	}
	if clean(input.FundingStatus) == "" {
		_ = s.ensureGeneratedTask(models.TaskInput{Title: "Add funding status", FolderID: folderID, Priority: "High", ActionType: "Setup blocker", ActionKey: "add_funding_status", GeneratedByRule: "opportunity_setup"}, "opportunity_setup")
	}
	if clean(input.OfficialURL) == "" {
		_ = s.ensureGeneratedTask(models.TaskInput{Title: "Add official URL/source", FolderID: folderID, Priority: "High", ActionType: "Setup blocker", ActionKey: "add_official_url", GeneratedByRule: "opportunity_setup"}, "opportunity_setup")
	}
	return nil
}
