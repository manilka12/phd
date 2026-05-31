package models

type MailSyncSettings struct {
	Provider             string `json:"provider"`
	EmailAddress         string `json:"emailAddress"`
	GmailClientID        string `json:"gmailClientId"`
	GmailClientSecretSet bool   `json:"gmailClientSecretSet"`
	IMAPHost             string `json:"imapHost"`
	IMAPPort             int    `json:"imapPort"`
	IMAPUsername         string `json:"imapUsername"`
	IMAPPasswordSet      bool   `json:"imapPasswordSet"`
	SyncEnabled          bool   `json:"syncEnabled"`
	SyncIntervalMinutes  int    `json:"syncIntervalMinutes"`
	ProfessorMatchMode   string `json:"professorMatchMode"`
	LastSyncAt           string `json:"lastSyncAt"`
	StatusMessage        string `json:"statusMessage"`
}

type MailSyncSettingsInput struct {
	Provider            string `json:"provider"`
	EmailAddress        string `json:"emailAddress"`
	GmailClientID       string `json:"gmailClientId"`
	GmailClientSecret   string `json:"gmailClientSecret"`
	IMAPHost            string `json:"imapHost"`
	IMAPPort            int    `json:"imapPort"`
	IMAPUsername        string `json:"imapUsername"`
	IMAPPassword        string `json:"imapPassword"`
	SyncEnabled         bool   `json:"syncEnabled"`
	SyncIntervalMinutes int    `json:"syncIntervalMinutes"`
	ProfessorMatchMode  string `json:"professorMatchMode"`
}

type MailSyncResult struct {
	Status              string `json:"status"`
	Message             string `json:"message"`
	MatchedProfessors   int    `json:"matchedProfessors"`
	MatchedUniversities int    `json:"matchedUniversities"`
	MatchedFolders      int    `json:"matchedFolders"`
	LastSyncAt          string `json:"lastSyncAt"`
}
