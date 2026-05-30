package db

import (
	"database/sql"
	"os"
	"path/filepath"
	"testing"

	_ "modernc.org/sqlite"
)

func TestMigrationsApplyToFreshDatabase(t *testing.T) {
	database, err := Open(filepath.Join(t.TempDir(), "smoke.sqlite"))
	if err != nil {
		t.Fatal(err)
	}
	defer database.Close()

	for _, column := range []string{"sender_email", "recipient_emails", "cc_emails", "university_contact_id"} {
		var found int
		err := database.Conn.QueryRow("SELECT COUNT(*) FROM pragma_table_info('emails') WHERE name = ?", column).Scan(&found)
		if err != nil {
			t.Fatal(err)
		}
		if found != 1 {
			t.Fatalf("expected emails.%s to exist", column)
		}
	}

	var contactsTable int
	err = database.Conn.QueryRow("SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name = 'university_contacts'").Scan(&contactsTable)
	if err != nil {
		t.Fatal(err)
	}
	if contactsTable != 1 {
		t.Fatal("expected university_contacts table to exist")
	}
}

func TestApplicationFieldMigrationBackfillsOldStyleData(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "migration.sqlite")
	conn, err := sql.Open("sqlite", path)
	if err != nil {
		t.Fatal(err)
	}
	for version, migration := range migrations[:len(migrations)-1] {
		if _, err := conn.Exec(migration); err != nil {
			t.Fatalf("apply old migration %d: %v", version+1, err)
		}
		if _, err := conn.Exec("INSERT INTO schema_migrations(version) VALUES (?)", version+1); err != nil {
			t.Fatalf("record old migration %d: %v", version+1, err)
		}
	}

	stamp := "2026-01-01T00:00:00Z"
	statements := []string{
		`INSERT INTO countries(id, name, created_at, updated_at) VALUES ('country-1', 'Australia', '` + stamp + `', '` + stamp + `')`,
		`INSERT INTO universities(id, name, country_id, created_at, updated_at) VALUES ('university-1', 'Example University', 'country-1', '` + stamp + `', '` + stamp + `')`,
		`INSERT INTO programs(id, program_name, degree_level, university_id, official_url, application_url, funding_url, intake, requirements, ielts_requirement, gre_requirement, supervisor_required, created_at, updated_at)
		  VALUES ('program-1', 'PhD in Information Systems', 'PhD', 'university-1', 'https://example.edu/phd', 'https://example.edu/apply', 'https://example.edu/funding', 'Fall 2026', 'Research proposal', '7.0', 'Optional', 1, '` + stamp + `', '` + stamp + `')`,
		`INSERT INTO scholarships(id, name, university_id, country_id, official_url, funding_type, deadline, status, amount, coverage, eligibility, application_url, required_documents, created_at, updated_at)
		  VALUES ('scholarship-1', 'Global PhD Award', 'university-1', 'country-1', 'https://example.edu/award', 'stipend', '2026-10-01', 'open', '$30000', 'Tuition and stipend', 'International PhD students', 'https://example.edu/award/apply', 'CV; SOP', '` + stamp + `', '` + stamp + `')`,
		`INSERT INTO professors(id, full_name, university_id, created_at, updated_at) VALUES ('professor-1', 'Dr Example', 'university-1', '` + stamp + `', '` + stamp + `')`,
		`INSERT INTO application_folders(id, title, country_id, university_id, program_id, primary_professor_id, scholarship_id, funding_status, status, created_at, updated_at)
		  VALUES ('application-1', 'Legacy mixed title', 'country-1', 'university-1', 'program-1', 'professor-1', 'scholarship-1', 'funded', 'Idea', '` + stamp + `', '` + stamp + `')`,
		`INSERT INTO folder_professors(id, folder_id, professor_id, role, created_at, updated_at) VALUES ('folder-professor-1', 'application-1', 'professor-1', 'supervisor', '` + stamp + `', '` + stamp + `')`,
		`INSERT INTO publications(id, title, created_at, updated_at) VALUES ('publication-1', 'Paper', '` + stamp + `', '` + stamp + `')`,
		`INSERT INTO folder_publications(id, folder_id, publication_id, created_at, updated_at) VALUES ('folder-publication-1', 'application-1', 'publication-1', '` + stamp + `', '` + stamp + `')`,
		`INSERT INTO documents(id, document_type, base_title, created_at, updated_at) VALUES ('document-1', 'CV', 'Academic CV', '` + stamp + `', '` + stamp + `')`,
		`INSERT INTO document_versions(id, document_id, version_name, file_path, folder_id, created_at, updated_at) VALUES ('document-version-1', 'document-1', 'v1', 'cv.pdf', 'application-1', '` + stamp + `', '` + stamp + `')`,
		`INSERT INTO email_threads(id, folder_id, professor_id, subject, status, created_at, updated_at) VALUES ('thread-1', 'application-1', 'professor-1', 'Hello', 'Draft', '` + stamp + `', '` + stamp + `')`,
		`INSERT INTO emails(id, thread_id, folder_id, professor_id, subject, created_at, updated_at) VALUES ('email-1', 'thread-1', 'application-1', 'professor-1', 'Hello', '` + stamp + `', '` + stamp + `')`,
		`INSERT INTO tasks(id, title, folder_id, status, created_at, updated_at) VALUES ('task-1', 'Follow up', 'application-1', 'open', '` + stamp + `', '` + stamp + `')`,
	}
	for _, statement := range statements {
		if _, err := conn.Exec(statement); err != nil {
			t.Fatal(err)
		}
	}
	if err := conn.Close(); err != nil {
		t.Fatal(err)
	}

	database, err := Open(path)
	if err != nil {
		t.Fatal(err)
	}
	defer database.Close()

	var programmeName, degreeLevel, legacyTitle, sourceProgramID, scholarshipName, scholarshipAmount string
	var hasScholarship int
	err = database.Conn.QueryRow(`
SELECT programme_name, programme_degree_level, legacy_title, source_program_id, has_scholarship, scholarship_name, scholarship_amount
FROM application_folders
WHERE id = 'application-1'
`).Scan(&programmeName, &degreeLevel, &legacyTitle, &sourceProgramID, &hasScholarship, &scholarshipName, &scholarshipAmount)
	if err != nil {
		t.Fatal(err)
	}
	if programmeName != "PhD in Information Systems" || degreeLevel != "PhD" || legacyTitle != "Legacy mixed title" || sourceProgramID != "program-1" {
		t.Fatalf("program backfill mismatch: %#v", []string{programmeName, degreeLevel, legacyTitle, sourceProgramID})
	}
	if hasScholarship != 1 || scholarshipName != "Global PhD Award" || scholarshipAmount != "$30000" {
		t.Fatalf("scholarship backfill mismatch: has=%d name=%q amount=%q", hasScholarship, scholarshipName, scholarshipAmount)
	}

	checks := map[string]string{
		"folder_professors":   "SELECT COUNT(*) FROM folder_professors WHERE folder_id = 'application-1'",
		"folder_publications": "SELECT COUNT(*) FROM folder_publications WHERE folder_id = 'application-1'",
		"document_versions":   "SELECT COUNT(*) FROM document_versions WHERE folder_id = 'application-1'",
		"emails":              "SELECT COUNT(*) FROM emails WHERE folder_id = 'application-1'",
		"tasks":               "SELECT COUNT(*) FROM tasks WHERE folder_id = 'application-1'",
	}
	for label, query := range checks {
		var total int
		if err := database.Conn.QueryRow(query).Scan(&total); err != nil {
			t.Fatal(err)
		}
		if total != 1 {
			t.Fatalf("expected %s relation to survive, got %d", label, total)
		}
	}

	entries, err := os.ReadDir(filepath.Join(dir, "migration_backups"))
	if err != nil {
		t.Fatal(err)
	}
	if len(entries) != 1 {
		t.Fatalf("expected one pre-migration backup, got %d", len(entries))
	}
}
