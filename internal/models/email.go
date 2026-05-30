package models

type Email struct {
	ID                  string `json:"id"`
	ThreadID            string `json:"threadId"`
	FolderID            string `json:"folderId"`
	ApplicationID       string `json:"applicationId"`
	ProfessorID         string `json:"professorId"`
	UniversityID        string `json:"universityId"`
	UniversityContactID string `json:"universityContactId"`
	Subject             string `json:"subject"`
	Body                string `json:"body"`
	Snippet             string `json:"snippet"`
	EmailType           string `json:"emailType"`
	Direction           string `json:"direction"`
	Status              string `json:"status"`
	SenderEmail         string `json:"senderEmail"`
	RecipientEmails     string `json:"recipientEmails"`
	CcEmails            string `json:"ccEmails"`
	SentAt              string `json:"sentAt"`
	ReceivedAt          string `json:"receivedAt"`
	RepliedAt           string `json:"repliedAt"`
	ExternalProvider    string `json:"externalProvider"`
	ProviderThreadID    string `json:"providerThreadId"`
	ProviderMessageID   string `json:"providerMessageId"`
	InReplyTo           string `json:"inReplyTo"`
	References          string `json:"references"`
	Mailbox             string `json:"mailbox"`
	Labels              string `json:"labels"`
	Notes               string `json:"notes"`
	CreatedAt           string `json:"createdAt"`
	UpdatedAt           string `json:"updatedAt"`
}

type EmailInput struct {
	FolderID            string `json:"folderId"`
	ApplicationID       string `json:"applicationId"`
	ProfessorID         string `json:"professorId"`
	UniversityID        string `json:"universityId"`
	UniversityContactID string `json:"universityContactId"`
	Subject             string `json:"subject"`
	Body                string `json:"body"`
	EmailType           string `json:"emailType"`
	Direction           string `json:"direction"`
	Status              string `json:"status"`
	SenderEmail         string `json:"senderEmail"`
	RecipientEmails     string `json:"recipientEmails"`
	CcEmails            string `json:"ccEmails"`
	SentAt              string `json:"sentAt"`
	ReceivedAt          string `json:"receivedAt"`
	RepliedAt           string `json:"repliedAt"`
	Notes               string `json:"notes"`
}
