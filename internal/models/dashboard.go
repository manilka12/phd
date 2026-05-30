package models

type DashboardData struct {
	Stats          []DashboardStat     `json:"stats"`
	Pipeline       []PipelineItem      `json:"pipeline"`
	TodayActions   []Task              `json:"todayActions"`
	EmailUpdates   []EmailUpdate       `json:"emailUpdates"`
	ActiveFolders  []ApplicationFolder `json:"activeFolders"`
	ResearchMap    []ResearchMapItem   `json:"researchMap"`
	DocumentAlerts []DocumentAlert     `json:"documentAlerts"`
	RecentActivity []TimelineEvent     `json:"recentActivity"`
	VaultHealth    VaultHealth         `json:"vaultHealth"`
}

type DashboardStat struct {
	Label  string `json:"label"`
	Value  int    `json:"value"`
	Tone   string `json:"tone"`
	Filter string `json:"filter"`
}

type PipelineItem struct {
	Status string `json:"status"`
	Count  int    `json:"count"`
	Tone   string `json:"tone"`
}

type EmailUpdate struct {
	Title       string `json:"title"`
	Context     string `json:"context"`
	Status      string `json:"status"`
	OccurredAt  string `json:"occurredAt"`
	ProfessorID string `json:"professorId"`
	FolderID    string `json:"folderId"`
	ThreadID    string `json:"threadId"`
}

type ResearchMapItem struct {
	Country         string `json:"country"`
	FolderCount     int    `json:"folderCount"`
	ProfessorCount  int    `json:"professorCount"`
	PositiveReplies int    `json:"positiveReplies"`
	AppliedCount    int    `json:"appliedCount"`
}

type DocumentAlert struct {
	Title    string `json:"title"`
	Context  string `json:"context"`
	Severity string `json:"severity"`
	FolderID string `json:"folderId"`
}

type VaultHealth struct {
	VaultLocation  string `json:"vaultLocation"`
	LastSync       string `json:"lastSync"`
	UnsyncedCount  int    `json:"unsyncedCount"`
	DatabaseBackup string `json:"databaseBackup"`
	FolderMirror   string `json:"folderMirror"`
	BrokenLinks    int    `json:"brokenLinks"`
}
