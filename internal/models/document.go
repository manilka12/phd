package models

type DocumentVersion struct {
	ID            string `json:"id"`
	DocumentID    string `json:"documentId"`
	DocumentType  string `json:"documentType"`
	BaseTitle     string `json:"baseTitle"`
	VersionName   string `json:"versionName"`
	FilePath      string `json:"filePath"`
	FileHash      string `json:"fileHash"`
	FileType      string `json:"fileType"`
	CountryID     string `json:"countryId"`
	UniversityID  string `json:"universityId"`
	ProgramID     string `json:"programId"`
	ProfessorID   string `json:"professorId"`
	FolderID      string `json:"folderId"`
	ApplicationID string `json:"applicationId"`
	Topic         string `json:"topic"`
	Status        string `json:"status"`
	CreatedAt     string `json:"createdAt"`
	UpdatedAt     string `json:"updatedAt"`
	LastSentAt    string `json:"lastSentAt"`
	SentCount     int    `json:"sentCount"`
}

type SelectedFile struct {
	Path      string `json:"path"`
	Name      string `json:"name"`
	BaseTitle string `json:"baseTitle"`
	Extension string `json:"extension"`
	FileType  string `json:"fileType"`
}

type DocumentVersionInput struct {
	DocumentType  string `json:"documentType"`
	BaseTitle     string `json:"baseTitle"`
	VersionName   string `json:"versionName"`
	FilePath      string `json:"filePath"`
	FileType      string `json:"fileType"`
	CountryID     string `json:"countryId"`
	UniversityID  string `json:"universityId"`
	ProgramID     string `json:"programId"`
	ProfessorID   string `json:"professorId"`
	FolderID      string `json:"folderId"`
	ApplicationID string `json:"applicationId"`
	Topic         string `json:"topic"`
	Status        string `json:"status"`
	Notes         string `json:"notes"`
}
