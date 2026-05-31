package services

import (
	"strings"
	"testing"

	"phd-command-center/internal/models"
)

func completeApplicationInput() models.ApplicationFolderInput {
	return models.ApplicationFolderInput{
		UniversityName:       "University of Colombo",
		CountryName:          "Sri Lanka",
		ProgrammeName:        "PhD in Chemistry",
		ProgrammeDegreeLevel: "PhD",
		ResearchTopic:        "enzyme biotechnology",
		ApplicationStyle:     "Professor-first application",
		FundingStatus:        "Scholarship required",
		OfficialURL:          "https://example.edu/phd",
		Priority:             "High",
		Status:               "Idea",
		Deadline:             "2026-05-21",
	}
}

func TestCleanPublicationTextStripsVisibleHTML(t *testing.T) {
	got := cleanPublicationText("Optimisation of <i>Bacillus atrophaeus</i> activity")
	want := "Optimisation of Bacillus atrophaeus activity"
	if got != want {
		t.Fatalf("cleanPublicationText() = %q, want %q", got, want)
	}
}

func TestValidateAIPaperJSONAndSaveSources(t *testing.T) {
	store := newApplicationFolderTestStore(t)
	paper, err := store.CreatePublication(models.PublicationInput{
		Title:      "Initial paper",
		ReadStatus: "To read",
	})
	if err != nil {
		t.Fatalf("CreatePublication() error = %v", err)
	}

	result, err := store.ValidateAIPaperJSON(`{
		"title": "Optimisation of <i>Bacillus atrophaeus</i> activity",
		"abstract": "Study abstract",
		"keywords": ["laccase", "dye"],
		"relevanceScore": 72,
		"readStatus": "Reviewed",
		"sources": [
			{"url": "https://doi.org/10.1111/example", "field": "abstract", "quote_or_summary": "Publisher abstract", "confidence": 90}
		]
	}`)
	if err != nil {
		t.Fatalf("ValidateAIPaperJSON() error = %v", err)
	}
	if result.Paper.Title != "Optimisation of Bacillus atrophaeus activity" {
		t.Fatalf("title = %q", result.Paper.Title)
	}
	if result.Paper.Keywords != "laccase, dye" {
		t.Fatalf("keywords = %q", result.Paper.Keywords)
	}
	if len(result.Sources) != 1 || result.Sources[0].SourceURL == "" {
		t.Fatalf("sources not parsed: %#v", result.Sources)
	}
	if err := store.SavePublicationSourceRecords(paper.ID, result.Sources); err != nil {
		t.Fatalf("SavePublicationSourceRecords() error = %v", err)
	}
	if got := count(store.database.Conn, "SELECT COUNT(*) FROM source_records WHERE entity_type = 'publication' AND entity_id = ? AND source_type = 'ai_paper_json'", paper.ID); got != 1 {
		t.Fatalf("source record count = %d, want 1", got)
	}
}

func TestBuildPaperAIPromptUsesCleanContextWithoutInternalIDs(t *testing.T) {
	store := newApplicationFolderTestStore(t)
	folder, err := store.CreateApplicationFolder(completeApplicationInput())
	if err != nil {
		t.Fatalf("CreateApplicationFolder() error = %v", err)
	}
	professor, err := store.AddProfessorToApplication(folder.ID, models.ProfessorInput{FullName: "Dr Test", Email: "test@example.edu"})
	if err != nil {
		t.Fatalf("AddProfessorToApplication() error = %v", err)
	}
	paper, err := store.CreatePublication(models.PublicationInput{
		Title:        "Laccase study",
		DOI:          "10.1111/example",
		FolderID:     folder.ID,
		ProfessorID:  professor.ID,
		ProfessorIDs: []string{professor.ID},
		ReadStatus:   "To read",
	})
	if err != nil {
		t.Fatalf("CreatePublication() error = %v", err)
	}
	result, err := store.BuildPaperAIPrompt(models.BuildPaperAIPromptInput{PublicationID: paper.ID})
	if err != nil {
		t.Fatalf("BuildPaperAIPrompt() error = %v", err)
	}
	if !strings.Contains(result.Prompt, "PhD in Chemistry") || !strings.Contains(result.Prompt, "enzyme biotechnology") {
		t.Fatalf("prompt missing programme context:\n%s", result.Prompt)
	}
	if strings.Contains(result.Prompt, folder.ID) || strings.Contains(result.Prompt, professor.ID) {
		t.Fatalf("prompt leaked internal ids:\n%s", result.Prompt)
	}
}

func TestReviewedPaperCompletesReadSummarizeTask(t *testing.T) {
	store := newApplicationFolderTestStore(t)
	folder, err := store.CreateApplicationFolder(completeApplicationInput())
	if err != nil {
		t.Fatalf("CreateApplicationFolder() error = %v", err)
	}
	paper, err := store.CreatePublication(models.PublicationInput{
		Title:      "Paper to review",
		FolderID:   folder.ID,
		ReadStatus: "To read",
	})
	if err != nil {
		t.Fatalf("CreatePublication() error = %v", err)
	}
	if got := count(store.database.Conn, "SELECT COUNT(*) FROM tasks WHERE related_paper_id = ? AND action_key = 'read_summarize_paper' AND status = 'open'", paper.ID); got != 1 {
		t.Fatalf("open read task count = %d, want 1", got)
	}
	if _, err := store.UpdatePublication(paper.ID, models.PublicationInput{
		Title:      paper.Title,
		FolderID:   folder.ID,
		ReadStatus: "Summarized",
	}); err != nil {
		t.Fatalf("UpdatePublication() error = %v", err)
	}
	if got := count(store.database.Conn, "SELECT COUNT(*) FROM tasks WHERE related_paper_id = ? AND action_key = 'read_summarize_paper' AND status = 'done'", paper.ID); got != 1 {
		t.Fatalf("done read task count = %d, want 1", got)
	}
}
