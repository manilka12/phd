package services

import (
	"log"
	"strings"

	"phd-command-center/internal/models"
)

func (s *Store) upsertSearch(entityType string, entityID string, title string, body string) error {
	if _, err := s.database.Conn.Exec("DELETE FROM search_index WHERE entity_type = ? AND entity_id = ?", entityType, entityID); err != nil {
		log.Printf("search index delete failed for %s/%s: %v", entityType, entityID, err)
		return err
	}
	if _, err := s.database.Conn.Exec(`
INSERT INTO search_index(entity_type, entity_id, title, body)
VALUES (?, ?, ?, ?)
`, entityType, entityID, title, body); err != nil {
		log.Printf("search index insert failed for %s/%s: %v", entityType, entityID, err)
		return err
	}
	return nil
}

func (s *Store) SearchAll(query string) ([]models.SearchResult, error) {
	query = clean(query)
	if query == "" {
		return []models.SearchResult{}, nil
	}
	rows, err := s.database.Conn.Query(`
SELECT entity_type, entity_id, title, coalesce(body, '')
FROM search_index
WHERE search_index MATCH ?
ORDER BY bm25(search_index)
LIMIT 30
`, escapeFTSQuery(query))
	if err != nil {
		// Fallback to LIKE when users type punctuation that FTS cannot parse.
		rows, err = s.database.Conn.Query(`
SELECT entity_type, entity_id, title, coalesce(body, '')
FROM search_index
WHERE lower(title || ' ' || body) LIKE lower(?)
ORDER BY title
LIMIT 30
`, "%"+query+"%")
		if err != nil {
			return nil, err
		}
	}
	defer rows.Close()

	results := []models.SearchResult{}
	for rows.Next() {
		var result models.SearchResult
		if err := rows.Scan(&result.EntityType, &result.EntityID, &result.Title, &result.Body); err != nil {
			return nil, err
		}
		result.URL = entityURL(result.EntityType, result.EntityID)
		results = append(results, result)
	}
	return results, rows.Err()
}

func escapeFTSQuery(query string) string {
	parts := strings.Fields(query)
	quoted := make([]string, 0, len(parts))
	for _, part := range parts {
		part = strings.ReplaceAll(part, `"`, `""`)
		quoted = append(quoted, `"`+part+`"`)
	}
	return strings.Join(quoted, " AND ")
}

func entityURL(entityType string, id string) string {
	switch entityType {
	case "application", "application_folder":
		return "/applications/" + id
	case "professor":
		return "/professors/" + id
	case "university":
		return "/universities/" + id
	case "publication":
		return "/papers/" + id
	case "document":
		return "/documents/" + id
	case "email":
		return "/emails/threads/" + id
	case "task":
		return "/tasks"
	default:
		return "/search"
	}
}
