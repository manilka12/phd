package models

type PublicationProfessor struct {
	ID             string `json:"id"`
	FullName       string `json:"fullName"`
	UniversityID   string `json:"universityId"`
	UniversityName string `json:"universityName"`
}

type Publication struct {
	ID             string                 `json:"id"`
	Title          string                 `json:"title"`
	Abstract       string                 `json:"abstract"`
	Year           int                    `json:"year"`
	Journal        string                 `json:"journal"`
	Conference     string                 `json:"conference"`
	Publisher      string                 `json:"publisher"`
	DOI            string                 `json:"doi"`
	URL            string                 `json:"url"`
	CitationCount  int                    `json:"citationCount"`
	Authors        string                 `json:"authors"`
	Keywords       string                 `json:"keywords"`
	Source         string                 `json:"source"`
	PDFFilePath    string                 `json:"pdfFilePath"`
	CreatedAt      string                 `json:"createdAt"`
	UpdatedAt      string                 `json:"updatedAt"`
	RelevanceScore int                    `json:"relevanceScore"`
	ReadStatus     string                 `json:"readStatus"`
	UseInEmail     bool                   `json:"useInEmail"`
	UserNotes      string                 `json:"userNotes"`
	MainIdea       string                 `json:"mainIdea"`
	WhyRelevant    string                 `json:"whyRelevant"`
	MethodsData    string                 `json:"methodsData"`
	EmailMention   string                 `json:"emailMention"`
	ResearchGap    string                 `json:"researchGap"`
	Professors     []PublicationProfessor `json:"professors"`
}

type PublicationInput struct {
	Title          string   `json:"title"`
	Abstract       string   `json:"abstract"`
	Year           int      `json:"year"`
	Journal        string   `json:"journal"`
	Conference     string   `json:"conference"`
	Publisher      string   `json:"publisher"`
	DOI            string   `json:"doi"`
	URL            string   `json:"url"`
	CitationCount  int      `json:"citationCount"`
	Authors        string   `json:"authors"`
	Keywords       string   `json:"keywords"`
	Source         string   `json:"source"`
	PDFFilePath    string   `json:"pdfFilePath"`
	RelevanceScore int      `json:"relevanceScore"`
	ReadStatus     string   `json:"readStatus"`
	UseInEmail     bool     `json:"useInEmail"`
	UserNotes      string   `json:"userNotes"`
	MainIdea       string   `json:"mainIdea"`
	WhyRelevant    string   `json:"whyRelevant"`
	MethodsData    string   `json:"methodsData"`
	EmailMention   string   `json:"emailMention"`
	ResearchGap    string   `json:"researchGap"`
	FolderID       string   `json:"folderId"`
	ProfessorID    string   `json:"professorId"`
	ProfessorIDs   []string `json:"professorIds,omitempty"`
}

type BuildPaperAIPromptInput struct {
	PublicationID     string `json:"publicationId"`
	FolderID          string `json:"folderId"`
	ApplicationID     string `json:"applicationId"`
	ExtraInstructions string `json:"extraInstructions"`
}

type SourceEvidenceInput struct {
	SourceURL      string `json:"sourceUrl"`
	SourceName     string `json:"sourceName"`
	Field          string `json:"field"`
	QuoteOrSummary string `json:"quoteOrSummary"`
	Confidence     int    `json:"confidence"`
	Notes          string `json:"notes"`
}

type ValidatedPaperAIResult struct {
	Paper   PublicationInput      `json:"paper"`
	Sources []SourceEvidenceInput `json:"sources"`
}
