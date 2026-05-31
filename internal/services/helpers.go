package services

import (
	"crypto/sha256"
	"database/sql"
	"encoding/base64"
	"errors"
	"fmt"
	"io"
	"mime"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/google/uuid"

	"phd-command-center/internal/models"
)

func now() string {
	return time.Now().UTC().Format(timeLayout)
}

func newID() string {
	return uuid.NewString()
}

func clean(value string) string {
	return strings.TrimSpace(value)
}

func nullable(value string) any {
	value = clean(value)
	if value == "" {
		return nil
	}
	return value
}

func imageDataURLFromPath(path string) (string, error) {
	path = clean(path)
	if path == "" {
		return "", errors.New("image path is required")
	}
	info, err := os.Stat(path)
	if err != nil {
		return "", err
	}
	if info.IsDir() {
		return "", errors.New("image path is a directory")
	}
	const maxInlineImageBytes = 5 * 1024 * 1024
	if info.Size() > maxInlineImageBytes {
		return "", errors.New("image is too large to inline")
	}
	bytes, err := os.ReadFile(path)
	if err != nil {
		return "", err
	}
	mimeType := mime.TypeByExtension(strings.ToLower(filepath.Ext(path)))
	if mimeType == "" {
		mimeType = "image/" + strings.TrimPrefix(strings.ToLower(filepath.Ext(path)), ".")
	}
	if mimeType == "image/" {
		mimeType = "application/octet-stream"
	}
	return "data:" + mimeType + ";base64," + base64.StdEncoding.EncodeToString(bytes), nil
}

func pathFromFileURL(value string) string {
	parsed, err := url.Parse(value)
	if err != nil || parsed.Scheme != "file" {
		return ""
	}
	path := parsed.Path
	if len(path) >= 3 && path[0] == '/' && path[2] == ':' {
		path = path[1:]
	}
	return filepath.FromSlash(path)
}

func normalizeProfessorPhoto(value string) (photoURL string, photoPath string) {
	value = clean(value)
	if value == "" {
		return "", ""
	}
	if strings.HasPrefix(strings.ToLower(value), "data:") || strings.HasPrefix(strings.ToLower(value), "http://") || strings.HasPrefix(strings.ToLower(value), "https://") {
		return value, ""
	}
	if strings.HasPrefix(strings.ToLower(value), "file:") {
		if path := pathFromFileURL(value); path != "" {
			if dataURL, err := imageDataURLFromPath(path); err == nil {
				return dataURL, path
			}
			return value, path
		}
		return value, ""
	}
	if dataURL, err := imageDataURLFromPath(value); err == nil {
		return dataURL, value
	}
	return value, ""
}

func hydrateProfessorPhoto(professor *models.Professor) {
	if professor == nil {
		return
	}
	if strings.HasPrefix(strings.ToLower(clean(professor.ProfilePhotoURL)), "data:") {
		return
	}
	for _, candidate := range []string{professor.ProfilePhotoPath, professor.ProfilePhotoURL} {
		if dataURL, path := normalizeProfessorPhoto(candidate); strings.HasPrefix(strings.ToLower(dataURL), "data:") {
			professor.ProfilePhotoURL = dataURL
			if professor.ProfilePhotoPath == "" {
				professor.ProfilePhotoPath = path
			}
			return
		}
	}
}

func valueOr(value string, fallback string) string {
	if clean(value) == "" {
		return fallback
	}
	return clean(value)
}

type rowScanner interface {
	Scan(dest ...any) error
}

type dbExecutor interface {
	Exec(query string, args ...any) (sql.Result, error)
	Query(query string, args ...any) (*sql.Rows, error)
	QueryRow(query string, args ...any) *sql.Row
}

func count(conn *sql.DB, query string, args ...any) int {
	return countQuery(conn, query, args...)
}

func countQuery(exec dbExecutor, query string, args ...any) int {
	var total int
	if err := exec.QueryRow(query, args...).Scan(&total); err != nil {
		return 0
	}
	return total
}

func scanTimeline(rows *sql.Rows) ([]models.TimelineEvent, error) {
	events := []models.TimelineEvent{}
	for rows.Next() {
		var event models.TimelineEvent
		if err := rows.Scan(&event.ID, &event.EntityType, &event.EntityID, &event.FolderID, &event.EventType, &event.Title, &event.Description, &event.OccurredAt, &event.CreatedAt); err != nil {
			return nil, err
		}
		event.ApplicationID = event.FolderID
		events = append(events, event)
	}
	return events, rows.Err()
}

func sqliteStringLiteral(value string) string {
	return "'" + strings.ReplaceAll(value, "'", "''") + "'"
}

func copyFile(source string, dest string) error {
	input, err := os.Open(source)
	if err != nil {
		return err
	}
	defer input.Close()
	output, err := os.Create(dest)
	if err != nil {
		return err
	}
	defer output.Close()
	if _, err := io.Copy(output, input); err != nil {
		return err
	}
	return output.Sync()
}

func sha256File(path string) (string, error) {
	input, err := os.Open(path)
	if err != nil {
		return "", err
	}
	defer input.Close()
	hash := sha256.New()
	if _, err := io.Copy(hash, input); err != nil {
		return "", err
	}
	return fmt.Sprintf("%x", hash.Sum(nil)), nil
}

func boolInt(value bool) int {
	if value {
		return 1
	}
	return 0
}

func nonEmpty(values []string) []string {
	result := make([]string, 0, len(values))
	for _, value := range values {
		if clean(value) != "" {
			result = append(result, clean(value))
		}
	}
	return result
}
