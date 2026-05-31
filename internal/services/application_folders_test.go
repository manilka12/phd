package services

import (
	"path/filepath"
	"testing"

	"phd-command-center/internal/db"
	"phd-command-center/internal/models"
)

func newApplicationFolderTestStore(t *testing.T) *Store {
	t.Helper()

	dir := t.TempDir()
	database, err := db.Open(filepath.Join(dir, "test.sqlite"))
	if err != nil {
		t.Fatal(err)
	}

	store := &Store{
		database: database,
		vault:    NewVaultService(filepath.Join(dir, "vault"), database.Path),
	}
	t.Cleanup(func() {
		_ = store.Close()
	})
	return store
}

func TestCreateApplicationFolderPersistsManualApplication(t *testing.T) {
	store := newApplicationFolderTestStore(t)

	folder, err := store.CreateApplicationFolder(models.ApplicationFolderInput{
		UniversityName:              "university of colombo",
		CountryName:                 "Sri Lanka",
		ProgrammeName:               "phd in chemistry",
		ProgrammeDegreeLevel:        "PhD",
		ProgrammeURL:                "https://test.com",
		ProgrammeApplicationURL:     "https://test.com",
		ProgrammeFundingURL:         "https://test.com",
		ProgrammeIntake:             "10",
		ProgrammeSupervisorRequired: true,
		ApplicationStyle:            "Professor-first application",
		FundingStatus:               "unknown",
		OfficialURL:                 "https://test.com",
		Priority:                    "High",
		Status:                      "Idea",
	})
	if err != nil {
		t.Fatalf("CreateApplicationFolder() error = %v", err)
	}
	if folder.ID == "" {
		t.Fatal("expected created folder id")
	}
	if folder.UniversityName != "university of colombo" {
		t.Fatalf("university name mismatch: %q", folder.UniversityName)
	}
	if folder.ProgrammeName != "phd in chemistry" || folder.ProgramName != "phd in chemistry" {
		t.Fatalf("programme mismatch: programme=%q program=%q", folder.ProgrammeName, folder.ProgramName)
	}
	if folder.VaultPath == "" {
		t.Fatal("expected vault path to be created")
	}

	detail, err := store.GetApplicationFolder(folder.ID)
	if err != nil {
		t.Fatalf("GetApplicationFolder() error = %v", err)
	}
	if len(detail.CompletenessChecks) == 0 {
		t.Fatal("expected application detail checks")
	}
}
