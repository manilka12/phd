package models

type Task struct {
	ID                  string `json:"id"`
	Title               string `json:"title"`
	FolderID            string `json:"folderId"`
	ApplicationID       string `json:"applicationId"`
	ProfessorID         string `json:"professorId"`
	RelatedUniversityID string `json:"relatedUniversityId"`
	RelatedPaperID      string `json:"relatedPaperId"`
	RelatedDocumentID   string `json:"relatedDocumentId"`
	EmailThreadID       string `json:"emailThreadId"`
	DueDate             string `json:"dueDate"`
	Priority            string `json:"priority"`
	ActionType          string `json:"actionType"`
	ActionKey           string `json:"actionKey"`
	GeneratedByRule     string `json:"generatedByRule"`
	LockedUntilStage    string `json:"lockedUntilStage"`
	DueRule             string `json:"dueRule"`
	Status              string `json:"status"`
	Notes               string `json:"notes"`
	CompletedAt         string `json:"completedAt"`
	CancelledReason     string `json:"cancelledReason"`
	CreatedAt           string `json:"createdAt"`
	UpdatedAt           string `json:"updatedAt"`
	RelatedName         string `json:"relatedName"`
	RelatedContext      string `json:"relatedContext"`
}

type TaskInput struct {
	Title               string `json:"title"`
	FolderID            string `json:"folderId"`
	ApplicationID       string `json:"applicationId"`
	ProfessorID         string `json:"professorId"`
	RelatedUniversityID string `json:"relatedUniversityId"`
	RelatedPaperID      string `json:"relatedPaperId"`
	RelatedDocumentID   string `json:"relatedDocumentId"`
	EmailThreadID       string `json:"emailThreadId"`
	DueDate             string `json:"dueDate"`
	Priority            string `json:"priority"`
	ActionType          string `json:"actionType"`
	ActionKey           string `json:"actionKey"`
	GeneratedByRule     string `json:"generatedByRule"`
	LockedUntilStage    string `json:"lockedUntilStage"`
	DueRule             string `json:"dueRule"`
	Status              string `json:"status"`
	Notes               string `json:"notes"`
	CompletedAt         string `json:"completedAt"`
	CancelledReason     string `json:"cancelledReason"`
}
