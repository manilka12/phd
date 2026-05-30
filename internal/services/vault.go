package services

import (
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"regexp"
	"strings"

	"phd-command-center/internal/models"
)

type VaultService struct {
	root   string
	dbPath string
}

func NewVaultService(root string, dbPath string) *VaultService {
	return &VaultService{root: root, dbPath: dbPath}
}

func DefaultVaultRoot() string {
	home, err := os.UserHomeDir()
	if err != nil {
		return filepath.Join(".", "PhD_Command_Center")
	}
	documents := filepath.Join(home, "Documents")
	if info, err := os.Stat(documents); err == nil && info.IsDir() {
		return filepath.Join(documents, "PhD_Command_Center")
	}
	return filepath.Join(home, "PhD_Command_Center")
}

func (v *VaultService) EnsureRoot() error {
	dirs := []string{
		"00_SYSTEM/database_backups",
		"00_SYSTEM/exports",
		"00_SYSTEM/logs",
		"00_SYSTEM/manifests",
		"00_SYSTEM/settings",
		"01_COUNTRIES",
		"02_GLOBAL_DOCUMENTS/CV",
		"02_GLOBAL_DOCUMENTS/SOP",
		"02_GLOBAL_DOCUMENTS/Research_Proposal",
		"02_GLOBAL_DOCUMENTS/Transcripts",
		"02_GLOBAL_DOCUMENTS/Certificates",
		"02_GLOBAL_DOCUMENTS/Recommendation_Letters",
		"03_GLOBAL_PAPERS",
		"04_EMAIL_EXPORTS",
		"99_ARCHIVE",
	}
	for _, dir := range dirs {
		if err := os.MkdirAll(filepath.Join(v.root, filepath.FromSlash(dir)), 0o755); err != nil {
			return err
		}
	}
	return nil
}

func (v *VaultService) CreateApplicationFolderVault(folder models.ApplicationFolder, universityName string, professorName string) (string, error) {
	if err := v.EnsureRoot(); err != nil {
		return "", err
	}

	slugParts := []string{folder.CountryName, universityName, folder.ResearchTopic, professorName}
	slug := SafeSlug(strings.Join(nonEmpty(slugParts), "_"))
	if slug == "" {
		slug = SafeSlug(folder.Title)
	}
	if slug == "" {
		slug = folder.ID
	}

	countrySlug := valueOr(SafeSlug(folder.CountryName), "Unknown_Country")
	universitySlug := valueOr(SafeSlug(universityName), "Unknown_University")
	universityPath := filepath.Join(v.root, "01_COUNTRIES", countrySlug, universitySlug)
	folderPath := filepath.Join(universityPath, "applications", slug)

	universityDirs := []string{"programs", "labs", "professors", "scholarships", "application_folders", "applications"}
	for _, dir := range universityDirs {
		if err := os.MkdirAll(filepath.Join(universityPath, dir), 0o755); err != nil {
			return "", err
		}
	}
	universityFiles := map[string]string{
		"university_profile.md": "# " + universityName + "\n\nCountry: " + folder.CountryName + "\n",
		"rankings.md":           "# Rankings\n\n",
		"links.md":              "# Links\n\n",
	}
	for relativePath, content := range universityFiles {
		target := filepath.Join(universityPath, relativePath)
		if _, err := os.Stat(target); errors.Is(err, os.ErrNotExist) {
			if err := os.WriteFile(target, []byte(content), 0o644); err != nil {
				return "", err
			}
		}
	}

	dirs := []string{
		"01_university",
		"02_program",
		"03_lab",
		"04_professors",
		"05_papers/pdfs",
		"06_documents/CV",
		"06_documents/SOP",
		"06_documents/Proposal",
		"06_documents/Transcript",
		"07_emails",
		"08_tasks_timeline",
		"09_notes",
		"10_sources/snapshots",
	}
	for _, dir := range dirs {
		if err := os.MkdirAll(filepath.Join(folderPath, filepath.FromSlash(dir)), 0o755); err != nil {
			return "", err
		}
	}

	files := map[string]string{
		"00_application_summary.md":          folderSummaryMarkdown(folder),
		"01_university/university_info.md":   "# University\n\n" + universityName + "\n",
		"02_program/program_info.md":         "# Programme\n\n" + folder.ProgramName + "\n",
		"05_papers/papers_to_read.md":        "# Papers To Read\n\n",
		"05_papers/paper_notes.md":           "# Paper Notes\n\n",
		"06_documents/sent_documents_log.md": "# Sent Documents Log\n\n",
		"07_emails/email_thread_log.md":      "# Email Thread Log\n\n",
		"08_tasks_timeline/tasks.md":         "# Tasks\n\n",
		"08_tasks_timeline/timeline.md":      "# Timeline\n\n",
		"09_notes/private_notes.md":          "# Private Notes\n\n",
		"09_notes/decision_notes.md":         "# Decision Notes\n\n",
		"10_sources/source_evidence.md":      "# Source Evidence\n\n",
	}
	for relativePath, content := range files {
		target := filepath.Join(folderPath, filepath.FromSlash(relativePath))
		if _, err := os.Stat(target); errors.Is(err, os.ErrNotExist) {
			if err := os.WriteFile(target, []byte(content), 0o644); err != nil {
				return "", err
			}
		}
	}

	metadata := map[string]any{
		"entity_type":      "application",
		"id":               folder.ID,
		"title":            folder.Title,
		"university_id":    folder.UniversityID,
		"professor_id":     folder.PrimaryProfessorID,
		"created_at":       folder.CreatedAt,
		"last_synced_at":   now(),
		"vault_schema_ver": 1,
	}
	metadataBytes, _ := json.MarshalIndent(metadata, "", "  ")
	if err := os.WriteFile(filepath.Join(folderPath, "application_metadata.json"), metadataBytes, 0o644); err != nil {
		return "", err
	}

	return folderPath, nil
}

func folderSummaryMarkdown(folder models.ApplicationFolder) string {
	lines := []string{
		"# " + folder.Title,
		"",
		"- ID: " + folder.ID,
		"- Country: " + folder.CountryName,
		"- University: " + folder.UniversityName,
		"- Programme: " + folder.ProgramName,
		"- Professor: " + folder.PrimaryProfessorName,
		"- Status: " + folder.Status,
		"- Priority: " + folder.Priority,
		"- Deadline: " + folder.Deadline,
		"- Research Topic: " + folder.ResearchTopic,
		"",
		"## Next Action",
		"",
		folder.NextAction,
		"",
		"## Notes",
		"",
		folder.Notes,
		"",
	}
	return strings.Join(lines, "\n")
}

func (v *VaultService) Verify() models.VaultHealth {
	health := models.VaultHealth{
		VaultLocation:  v.root,
		DatabaseBackup: "Healthy",
		FolderMirror:   "Healthy",
	}
	if _, err := os.Stat(v.root); err != nil {
		health.FolderMirror = "Missing"
	}
	backupDir := filepath.Join(v.root, "00_SYSTEM", "database_backups")
	entries, err := os.ReadDir(backupDir)
	if err != nil || len(entries) == 0 {
		health.DatabaseBackup = "No backups yet"
	}
	return health
}

var unsafeSlugChars = regexp.MustCompile(`[^a-zA-Z0-9._-]+`)

func SafeSlug(value string) string {
	value = strings.TrimSpace(value)
	value = unsafeSlugChars.ReplaceAllString(value, "_")
	value = strings.Trim(value, "._-")
	if len(value) > 120 {
		value = strings.Trim(value[:120], "._-")
	}
	return value
}
