package models

type PrepareEmailContextInput struct {
	FolderID            string `json:"folderId"`
	ApplicationID       string `json:"applicationId"`
	ProfessorID         string `json:"professorId"`
	UniversityID        string `json:"universityId"`
	UniversityContactID string `json:"universityContactId"`
	Stage               string `json:"stage"`
}

type EmailAttachmentOption struct {
	ID              string `json:"id"`
	Kind            string `json:"kind"`
	Category        string `json:"category"`
	Label           string `json:"label"`
	DisplayName     string `json:"displayName"`
	FilePath        string `json:"filePath"`
	MimeType        string `json:"mimeType"`
	SizeBytes       int64  `json:"sizeBytes"`
	Exists          bool   `json:"exists"`
	DefaultSelected bool   `json:"defaultSelected"`
}

type EmailContextResult struct {
	Stage                 string                  `json:"stage"`
	Folder                ApplicationFolder       `json:"folder"`
	Professor             Professor               `json:"professor"`
	University            University              `json:"university"`
	UniversityContact     UniversityContact       `json:"universityContact"`
	Program               Program                 `json:"program"`
	Scholarship           Scholarship             `json:"scholarship"`
	Documents             []DocumentVersion       `json:"documents"`
	Publications          []Publication           `json:"publications"`
	RecentEmails          []Email                 `json:"recentEmails"`
	Outreach              OpportunityProfessor    `json:"outreach"`
	AIAnalysisAttachments []EmailAttachmentOption `json:"aiAnalysisAttachments"`
	OutgoingAttachments   []EmailAttachmentOption `json:"outgoingAttachments"`
	DefaultTo             []string                `json:"defaultTo"`
	ContextJSON           string                  `json:"contextJson"`
}

type BuildAIPromptInput struct {
	PrepareEmailContextInput
	SelectedAIAnalysisAttachmentIDs []string `json:"selectedAiAnalysisAttachmentIds"`
	SelectedOutgoingAttachmentIDs   []string `json:"selectedOutgoingAttachmentIds"`
	ExtraInstructions               string   `json:"extraInstructions"`
}

type PromptResult struct {
	Prompt            string `json:"prompt"`
	EncodedLength     int    `json:"encodedLength"`
	HasAttachments    bool   `json:"hasAttachments"`
	AttachmentSummary string `json:"attachmentSummary"`
}

type ChatGPTOpenResult struct {
	URL                string `json:"url"`
	CopiedToClipboard  bool   `json:"copiedToClipboard"`
	PromptTooLarge     bool   `json:"promptTooLarge"`
	Message            string `json:"message"`
	EncodedPromptBytes int    `json:"encodedPromptBytes"`
}

type AttachmentPackInput struct {
	PrepareEmailContextInput
	SelectedAttachmentIDs []string `json:"selectedAttachmentIds"`
}

type AttachmentPackResult struct {
	FilePaths          []string `json:"filePaths"`
	PackPath           string   `json:"packPath"`
	TempDir            string   `json:"tempDir"`
	CopiedToClipboard  bool     `json:"copiedToClipboard"`
	ClipboardMode      string   `json:"clipboardMode"`
	UnsupportedReason  string   `json:"unsupportedReason"`
	Message            string   `json:"message"`
	SelectedFileCount  int      `json:"selectedFileCount"`
	SelectedTotalBytes int64    `json:"selectedTotalBytes"`
}

type ValidatedEmailDraft struct {
	Subject              string   `json:"subject"`
	To                   []string `json:"to"`
	Cc                   []string `json:"cc"`
	BodyMarkdown         string   `json:"bodyMarkdown"`
	BodyPlainText        string   `json:"bodyPlainText"`
	BodyHTML             string   `json:"bodyHtml"`
	SuggestedAttachments []string `json:"suggestedAttachments"`
	MissingInfo          []string `json:"missingInfo"`
	ConfidenceNotes      []string `json:"confidenceNotes"`
}

type SaveDraftInput struct {
	FolderID                      string   `json:"folderId"`
	ApplicationID                 string   `json:"applicationId"`
	ProfessorID                   string   `json:"professorId"`
	UniversityID                  string   `json:"universityId"`
	UniversityContactID           string   `json:"universityContactId"`
	AccountID                     string   `json:"accountId"`
	Stage                         string   `json:"stage"`
	FromEmail                     string   `json:"fromEmail"`
	To                            []string `json:"to"`
	Cc                            []string `json:"cc"`
	Bcc                           []string `json:"bcc"`
	Subject                       string   `json:"subject"`
	BodyMarkdown                  string   `json:"bodyMarkdown"`
	BodyPlainText                 string   `json:"bodyPlainText"`
	AIPrompt                      string   `json:"aiPrompt"`
	AIResponseJSON                string   `json:"aiResponseJson"`
	SelectedOutgoingAttachmentIDs []string `json:"selectedOutgoingAttachmentIds"`
}

type EmailPreviewInput struct {
	Subject      string `json:"subject"`
	BodyMarkdown string `json:"bodyMarkdown"`
}

type EmailPreviewResult struct {
	Subject       string `json:"subject"`
	BodyPlainText string `json:"bodyPlainText"`
	BodyHTML      string `json:"bodyHtml"`
}

type SaveGmailDraftInput struct {
	SaveDraftInput
}

type GmailDraftResult struct {
	Status  string `json:"status"`
	Message string `json:"message"`
}

type SendEmailInput struct {
	SaveDraftInput
}

type SendEmailResult struct {
	Status  string `json:"status"`
	Message string `json:"message"`
}
