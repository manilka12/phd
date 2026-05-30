package models

type TimelineEvent struct {
	ID            string `json:"id"`
	EntityType    string `json:"entityType"`
	EntityID      string `json:"entityId"`
	FolderID      string `json:"folderId"`
	ApplicationID string `json:"applicationId"`
	EventType     string `json:"eventType"`
	Title         string `json:"title"`
	Description   string `json:"description"`
	OccurredAt    string `json:"occurredAt"`
	CreatedAt     string `json:"createdAt"`
}
