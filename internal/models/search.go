package models

type SearchResult struct {
	EntityType string `json:"entityType"`
	EntityID   string `json:"entityId"`
	Title      string `json:"title"`
	Body       string `json:"body"`
	URL        string `json:"url"`
}
