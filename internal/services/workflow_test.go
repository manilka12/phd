package services

import (
	"testing"

	"phd-command-center/internal/models"
)

func TestWorkflowResearchTopicActionDoesNotFallBackToPaper(t *testing.T) {
	store := &Store{}
	folder := models.ApplicationFolder{
		ID:                 "folder-1",
		ProgrammeName:      "PhD in Chemistry",
		UniversityID:       "university-1",
		UniversityName:     "University of Colombo",
		FundingStatus:      "Unknown",
		Deadline:           "2026-05-21",
		OfficialURL:        "https://example.edu/phd",
		PrimaryProfessorID: "professor-1",
	}
	professors := []models.Professor{{ID: "professor-1", Email: "professor@example.edu"}}
	publications := []models.Publication{{ID: "paper-1", Title: "Related paper", ReadStatus: "To read"}}

	nextAction := store.computeNextAction(folder, professors, nil, publications, nil, nil)
	if nextAction != "Add research topic" {
		t.Fatalf("next action = %q, want Add research topic", nextAction)
	}

	roadmap := store.buildActionRoadmap(folder, professors, nil, publications, nil, nil)
	if len(roadmap) == 0 {
		t.Fatal("expected roadmap actions")
	}
	if roadmap[0].Key != "add_research_topic" {
		t.Fatalf("first roadmap action = %q, want add_research_topic", roadmap[0].Key)
	}
}
