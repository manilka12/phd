package services

import (
	"database/sql"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"phd-command-center/internal/models"
)

func (s *Store) GetDocumentVersionRow(id string) (models.DocumentVersion, error) {
	documents, err := s.listDocuments("WHERE dv.id = ?", id)
	if err != nil {
		return models.DocumentVersion{}, err
	}
	if len(documents) == 0 {
		return models.DocumentVersion{}, sql.ErrNoRows
	}
	return documents[0], nil
}

func (s *Store) CreateDocumentVersion(input models.DocumentVersionInput) (models.DocumentVersion, error) {
	input.FolderID = valueOr(input.FolderID, input.ApplicationID)
	documentType := valueOr(input.DocumentType, "Other")
	baseTitle := clean(input.BaseTitle)
	if baseTitle == "" && clean(input.FilePath) != "" {
		baseTitle = strings.TrimSuffix(filepath.Base(input.FilePath), filepath.Ext(input.FilePath))
	}
	if baseTitle == "" {
		return models.DocumentVersion{}, errors.New("document title is required")
	}

	documentID, existingVersions, err := s.findDocumentForVersion(documentType, baseTitle, input.FolderID)
	if err != nil {
		return models.DocumentVersion{}, err
	}
	if documentID == "" {
		documentID = newID()
	}
	versionName := clean(input.VersionName)
	if versionName == "" || strings.EqualFold(versionName, "auto") {
		versionName = fmt.Sprintf("v%d", existingVersions+1)
	}

	filePath, fileType, fileHash, err := s.materializeDocumentFile(input, documentType, baseTitle, versionName)
	if err != nil {
		return models.DocumentVersion{}, err
	}
	if filePath == "" {
		filePath = valueOr(input.FilePath, "Not selected")
	}
	if fileType == "" {
		fileType = clean(input.FileType)
	}

	versionID := newID()
	stamp := now()
	if existingVersions == 0 {
		_, err = s.database.Conn.Exec(`
INSERT OR IGNORE INTO documents(id, document_type, base_title, general_notes, created_at, updated_at)
VALUES (?, ?, ?, ?, ?, ?)
`, documentID, documentType, baseTitle, nullable(input.Notes), stamp, stamp)
		if err != nil {
			return models.DocumentVersion{}, err
		}
	} else {
		_, _ = s.database.Conn.Exec("UPDATE documents SET general_notes = coalesce(?, general_notes), updated_at = ? WHERE id = ?", nullable(input.Notes), stamp, documentID)
	}

	_, err = s.database.Conn.Exec(`
INSERT INTO document_versions(
  id, document_id, version_name, file_path, file_hash, file_type, country_id, university_id,
  program_id, professor_id, folder_id, topic, status, created_at, updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`, versionID, documentID, versionName, filePath, nullable(fileHash), nullable(fileType), nullable(input.CountryID),
		nullable(input.UniversityID), nullable(input.ProgramID), nullable(input.ProfessorID), nullable(input.FolderID), nullable(input.Topic),
		valueOr(input.Status, "Draft"), stamp, stamp)
	if err != nil {
		return models.DocumentVersion{}, err
	}
	if clean(input.FolderID) != "" {
		_, _ = s.database.Conn.Exec(`
INSERT INTO folder_documents(id, folder_id, document_version_id, document_id, purpose, sent_status, purpose_status, notes, created_at, updated_at)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`, newID(), input.FolderID, versionID, documentID, documentType, valueOr(input.Status, "Draft"), valueOr(input.Status, "Draft"), nullable(input.Notes), stamp, stamp)
		_ = s.insertTimeline("document", versionID, input.FolderID, "created", "Document version added", baseTitle+" "+versionName)
	}
	_, _ = s.database.Conn.Exec(`
INSERT INTO vault_files(id, entity_type, entity_id, file_path, file_hash, file_role, status, last_synced_at, created_at, updated_at)
VALUES (?, 'document_version', ?, ?, ?, ?, 'active', ?, ?, ?)
`, newID(), versionID, filePath, nullable(fileHash), documentType, stamp, stamp, stamp)
	_ = s.setSetting("last_vault_sync", stamp)
	s.upsertSearch("document", versionID, baseTitle, documentType+" "+input.Topic+" "+input.Notes+" "+filePath)
	return s.GetDocumentVersionRow(versionID)
}

func (s *Store) findDocumentForVersion(documentType string, baseTitle string, folderID string) (string, int, error) {
	rows, err := s.database.Conn.Query(`
SELECT d.id, COUNT(dv.id)
FROM documents d
LEFT JOIN document_versions dv ON dv.document_id = d.id
WHERE lower(d.document_type) = lower(?)
  AND lower(d.base_title) = lower(?)
  AND (? = '' OR coalesce(dv.folder_id, '') = ?)
GROUP BY d.id
ORDER BY max(coalesce(dv.created_at, d.created_at)) DESC
LIMIT 1
`, documentType, baseTitle, clean(folderID), clean(folderID))
	if err != nil {
		return "", 0, err
	}
	defer rows.Close()
	if rows.Next() {
		var id string
		var versions int
		if err := rows.Scan(&id, &versions); err != nil {
			return "", 0, err
		}
		return id, versions, nil
	}
	return "", 0, rows.Err()
}

func (s *Store) materializeDocumentFile(input models.DocumentVersionInput, documentType string, baseTitle string, versionName string) (string, string, string, error) {
	source := clean(input.FilePath)
	if source == "" {
		return "", clean(input.FileType), "", nil
	}
	info, err := os.Stat(source)
	if err != nil || info.IsDir() {
		return source, valueOr(input.FileType, strings.TrimPrefix(strings.ToLower(filepath.Ext(source)), ".")), "", nil
	}

	ext := strings.ToLower(filepath.Ext(source))
	fileType := strings.TrimPrefix(ext, ".")
	if clean(input.FileType) != "" {
		fileType = clean(input.FileType)
	}
	destDir := s.documentDestinationDir(input.FolderID, documentType)
	if err := os.MkdirAll(destDir, 0o755); err != nil {
		return "", "", "", err
	}
	fileName := SafeSlug(baseTitle) + "_" + SafeSlug(versionName) + ext
	if fileName == "_"+ext || strings.TrimPrefix(fileName, "_") == ext {
		fileName = SafeSlug(versionName) + ext
	}
	dest := filepath.Join(destDir, fileName)
	if filepath.Clean(source) != filepath.Clean(dest) {
		if err := copyFile(source, dest); err != nil {
			return "", "", "", err
		}
	}
	hash, _ := sha256File(dest)
	return dest, fileType, hash, nil
}

func (s *Store) documentDestinationDir(folderID string, documentType string) string {
	docTypeSlug := valueOr(SafeSlug(documentType), "Other")
	if clean(folderID) != "" {
		folder, err := s.GetApplicationFolderRow(folderID)
		if err == nil && clean(folder.VaultPath) != "" {
			return filepath.Join(folder.VaultPath, "06_documents", docTypeSlug)
		}
	}
	root := s.vault.root
	return filepath.Join(root, "02_GLOBAL_DOCUMENTS", docTypeSlug)
}

func (s *Store) DeleteDocumentVersion(id string) error {
	id = clean(id)
	if id == "" {
		return errors.New("document id is required")
	}
	var documentID string
	_ = s.database.Conn.QueryRow("SELECT document_id FROM document_versions WHERE id = ?", id).Scan(&documentID)
	for _, stmt := range []string{
		"UPDATE email_attachments SET document_version_id = NULL WHERE document_version_id = ?",
		"DELETE FROM folder_documents WHERE document_version_id = ?",
		"DELETE FROM vault_files WHERE entity_type = 'document_version' AND entity_id = ?",
		"DELETE FROM search_index WHERE entity_type = 'document' AND entity_id = ?",
		"DELETE FROM timeline_events WHERE entity_type = 'document' AND entity_id = ?",
	} {
		if _, err := s.database.Conn.Exec(stmt, id); err != nil {
			return err
		}
	}
	if _, err := s.database.Conn.Exec("DELETE FROM document_versions WHERE id = ?", id); err != nil {
		return err
	}
	if documentID != "" && count(s.database.Conn, "SELECT COUNT(*) FROM document_versions WHERE document_id = ?", documentID) == 0 {
		_, _ = s.database.Conn.Exec("DELETE FROM documents WHERE id = ?", documentID)
	}
	return nil
}
