package services

import (
	"testing"

	"phd-command-center/internal/models"
)

func TestNeutralReplyClearsStalePositiveApplicationState(t *testing.T) {
	store := newApplicationFolderTestStore(t)
	folder, err := store.CreateApplicationFolder(completeApplicationInput())
	if err != nil {
		t.Fatalf("CreateApplicationFolder() error = %v", err)
	}
	professor, err := store.AddProfessorToApplication(folder.ID, models.ProfessorInput{FullName: "Dr Test", Email: "test@example.edu"})
	if err != nil {
		t.Fatalf("AddProfessorToApplication() error = %v", err)
	}
	if _, err := store.MarkOpportunityPositive(folder.ID, professor.ID, "send proposal"); err != nil {
		t.Fatalf("MarkOpportunityPositive() error = %v", err)
	}
	positiveFolder, err := store.GetApplicationFolderRow(folder.ID)
	if err != nil {
		t.Fatalf("GetApplicationFolderRow() error = %v", err)
	}
	if positiveFolder.Status != "Positive professor reply" {
		t.Fatalf("status after positive = %q", positiveFolder.Status)
	}
	relation, err := store.MarkProfessorReply(folder.ID, professor.ID, "Neutral / needs reply")
	if err != nil {
		t.Fatalf("MarkProfessorReply() error = %v", err)
	}
	if relation.LatestOutcome != "Neutral / needs reply" || relation.PositiveNotes != "" || relation.RejectionReason != "" {
		t.Fatalf("neutral relation not cleaned: %#v", relation)
	}
	neutralFolder, err := store.GetApplicationFolderRow(folder.ID)
	if err != nil {
		t.Fatalf("GetApplicationFolderRow() error = %v", err)
	}
	if neutralFolder.Status != "Follow-up needed" {
		t.Fatalf("status after neutral = %q, want Follow-up needed", neutralFolder.Status)
	}
}

func TestRejectedClearsPositiveNotes(t *testing.T) {
	store := newApplicationFolderTestStore(t)
	folder, err := store.CreateApplicationFolder(completeApplicationInput())
	if err != nil {
		t.Fatalf("CreateApplicationFolder() error = %v", err)
	}
	professor, err := store.AddProfessorToApplication(folder.ID, models.ProfessorInput{FullName: "Dr Test", Email: "test@example.edu"})
	if err != nil {
		t.Fatalf("AddProfessorToApplication() error = %v", err)
	}
	if _, err := store.MarkOpportunityPositive(folder.ID, professor.ID, "positive notes"); err != nil {
		t.Fatalf("MarkOpportunityPositive() error = %v", err)
	}
	relation, err := store.MarkOpportunityRejected(folder.ID, professor.ID, "No funding")
	if err != nil {
		t.Fatalf("MarkOpportunityRejected() error = %v", err)
	}
	if relation.LatestOutcome != "Rejected" || relation.PositiveNotes != "" || relation.RejectionReason != "No funding" {
		t.Fatalf("rejected relation not cleaned: %#v", relation)
	}
}
