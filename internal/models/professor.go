package models

type Professor struct {
	ID                 string `json:"id"`
	FullName           string `json:"fullName"`
	Title              string `json:"title"`
	UniversityID       string `json:"universityId"`
	UniversityName     string `json:"universityName"`
	DepartmentID       string `json:"departmentId"`
	DepartmentName     string `json:"departmentName"`
	Email              string `json:"email"`
	Phone              string `json:"phone"`
	OfficeLocation     string `json:"officeLocation"`
	ProfilePhotoURL    string `json:"profilePhotoUrl"`
	ProfilePhotoPath   string `json:"profilePhotoPath"`
	OfficialProfileURL string `json:"officialProfileUrl"`
	Biography          string `json:"biography"`
	ResearchInterests  string `json:"researchInterests"`
	SupervisionStatus  string `json:"supervisionStatus"`
	FundingStatus      string `json:"fundingStatus"`
	FitScore           int    `json:"fitScore"`
	OutreachStatus     string `json:"outreachStatus"`
	VaultPath          string `json:"vaultPath"`
	PersonalNotes      string `json:"personalNotes"`
	LastCheckedAt      string `json:"lastCheckedAt"`
	CreatedAt          string `json:"createdAt"`
	UpdatedAt          string `json:"updatedAt"`
}

type ProfessorInput struct {
	ExistingProfessorID string               `json:"existingProfessorId"`
	FullName            string               `json:"fullName"`
	Title               string               `json:"title"`
	UniversityID        string               `json:"universityId"`
	UniversityName      string               `json:"universityName"`
	DepartmentID        string               `json:"departmentId"`
	Email               string               `json:"email"`
	Phone               string               `json:"phone"`
	OfficeLocation      string               `json:"officeLocation"`
	ProfilePhotoURL     string               `json:"profilePhotoUrl"`
	OfficialProfileURL  string               `json:"officialProfileUrl"`
	Biography           string               `json:"biography"`
	ResearchInterests   string               `json:"researchInterests"`
	SupervisionStatus   string               `json:"supervisionStatus"`
	FundingStatus       string               `json:"fundingStatus"`
	FitScore            int                  `json:"fitScore"`
	OutreachStatus      string               `json:"outreachStatus"`
	PersonalNotes       string               `json:"personalNotes"`
	Links               []ProfessorLinkInput `json:"links,omitempty"`
	Publications        []PublicationInput   `json:"publications,omitempty"`
}

type ProfessorLink struct {
	ID                 string `json:"id"`
	ProfessorID        string `json:"professorId"`
	Category           string `json:"category"`
	LinkType           string `json:"linkType"`
	URL                string `json:"url"`
	Label              string `json:"label"`
	SourceURL          string `json:"sourceUrl"`
	VerificationStatus string `json:"verificationStatus"`
	IsPrimary          bool   `json:"isPrimary"`
	LastCheckedAt      string `json:"lastCheckedAt"`
	CreatedAt          string `json:"createdAt"`
	UpdatedAt          string `json:"updatedAt"`
}

type ProfessorLinkInput struct {
	Category           string `json:"category"`
	LinkType           string `json:"linkType"`
	URL                string `json:"url"`
	Label              string `json:"label"`
	SourceURL          string `json:"sourceUrl"`
	VerificationStatus string `json:"verificationStatus"`
	IsPrimary          bool   `json:"isPrimary"`
}

type ProfessorDetail struct {
	Professor           Professor              `json:"professor"`
	Links               []ProfessorLink        `json:"links"`
	Folders             []ApplicationFolder    `json:"folders"`
	OpportunityOutreach []OpportunityProfessor `json:"opportunityOutreach"`
	Papers              []Publication          `json:"papers"`
	Emails              []Email                `json:"emails"`
	Documents           []DocumentVersion      `json:"documents"`
	Timeline            []TimelineEvent        `json:"timeline"`
}
