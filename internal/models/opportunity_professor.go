package models

type OpportunityProfessor struct {
	ID                 string `json:"id"`
	FolderID           string `json:"folderId"`
	ApplicationID      string `json:"applicationId"`
	FolderTitle        string `json:"folderTitle"`
	ApplicationTitle   string `json:"applicationTitle"`
	ProfessorID        string `json:"professorId"`
	ProfessorName      string `json:"professorName"`
	Role               string `json:"role"`
	OutreachStage      string `json:"outreachStage"`
	LatestOutcome      string `json:"latestOutcome"`
	FirstEmailSentAt   string `json:"firstEmailSentAt"`
	FollowUp1DueAt     string `json:"followUp1DueAt"`
	FollowUp1SentAt    string `json:"followUp1SentAt"`
	FollowUp2DueAt     string `json:"followUp2DueAt"`
	FollowUp2SentAt    string `json:"followUp2SentAt"`
	NextFollowUpDueAt  string `json:"nextFollowUpDueAt"`
	ReplyReceivedAt    string `json:"replyReceivedAt"`
	RejectionReason    string `json:"rejectionReason"`
	PositiveNotes      string `json:"positiveNotes"`
	RequestedDocuments string `json:"requestedDocuments"`
	Notes              string `json:"notes"`
	EmailThreadID      string `json:"emailThreadId"`
	CreatedAt          string `json:"createdAt"`
	UpdatedAt          string `json:"updatedAt"`
}

type OpportunityProfessorInput struct {
	Role               string `json:"role"`
	OutreachStage      string `json:"outreachStage"`
	LatestOutcome      string `json:"latestOutcome"`
	FirstEmailSentAt   string `json:"firstEmailSentAt"`
	FollowUp1DueAt     string `json:"followUp1DueAt"`
	FollowUp1SentAt    string `json:"followUp1SentAt"`
	FollowUp2DueAt     string `json:"followUp2DueAt"`
	FollowUp2SentAt    string `json:"followUp2SentAt"`
	NextFollowUpDueAt  string `json:"nextFollowUpDueAt"`
	ReplyReceivedAt    string `json:"replyReceivedAt"`
	RejectionReason    string `json:"rejectionReason"`
	PositiveNotes      string `json:"positiveNotes"`
	RequestedDocuments string `json:"requestedDocuments"`
	Notes              string `json:"notes"`
	EmailThreadID      string `json:"emailThreadId"`
}
