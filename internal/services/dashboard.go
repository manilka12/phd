package services

import (
	"os"

	"phd-command-center/internal/models"
)

func (s *Store) GetDashboard() (models.DashboardData, error) {
	conn := s.database.Conn
	vaultHealth, _ := s.VerifyVaultHealth()

	stats := []models.DashboardStat{
		{Label: "Active Applications", Value: count(conn, "SELECT COUNT(*) FROM application_folders WHERE status NOT IN ('Archived', 'Closed')"), Tone: "blue", Filter: "active"},
		{Label: "Officially Applied", Value: count(conn, "SELECT COUNT(*) FROM application_folders WHERE status IN ('Application submitted', 'Under review', 'Interview invited', 'Offer received', 'Accepted')"), Tone: "green", Filter: "applied"},
		{Label: "Positive Replies", Value: count(conn, "SELECT COUNT(*) FROM folder_professors WHERE latest_outcome IN ('Positive', 'Asked for CV', 'Asked for proposal', 'Meeting suggested')"), Tone: "green", Filter: "positive"},
		{Label: "Deadlines Soon", Value: count(conn, "SELECT COUNT(*) FROM application_folders WHERE deadline BETWEEN date('now') AND date('now', '+30 days')"), Tone: "orange", Filter: "deadline"},
		{Label: "Professors Contacted", Value: count(conn, "SELECT COUNT(*) FROM folder_professors WHERE outreach_stage NOT IN ('', 'Not contacted')"), Tone: "cyan", Filter: "contacted"},
		{Label: "Waiting Replies", Value: count(conn, "SELECT COUNT(*) FROM folder_professors WHERE outreach_stage = 'Waiting reply'"), Tone: "purple", Filter: "waiting"},
		{Label: "Rejected", Value: count(conn, "SELECT COUNT(*) FROM application_folders WHERE status = 'Rejected'"), Tone: "red", Filter: "rejected"},
		{Label: "Papers To Read", Value: count(conn, "SELECT COUNT(*) FROM professor_publications WHERE lower(coalesce(read_status, 'to read')) NOT IN ('summarized', 'reviewed', 'read', 'not relevant')"), Tone: "cyan", Filter: "papers"},
	}

	pipelineStatuses := []string{"Researching professors", "Professor contacted", "Positive professor reply", "Preparing official application", "Application submitted", "Interview invited", "Offer received", "Rejected"}
	pipeline := make([]models.PipelineItem, 0, len(pipelineStatuses))
	for _, status := range pipelineStatuses {
		pipeline = append(pipeline, models.PipelineItem{
			Status: status,
			Count:  count(conn, "SELECT COUNT(*) FROM application_folders WHERE status = ?", status),
			Tone:   pipelineTone(status),
		})
	}

	todayActions, _ := s.listTodayActions()
	emailUpdates, _ := s.listEmailUpdates()
	activeFolders, _ := s.listActiveFolders(6)
	researchMap, _ := s.listResearchMap()
	documentAlerts, _ := s.listDocumentAlerts()
	recentActivity, _ := s.listRecentActivity()

	return models.DashboardData{
		Stats:          stats,
		Pipeline:       pipeline,
		TodayActions:   todayActions,
		EmailUpdates:   emailUpdates,
		ActiveFolders:  activeFolders,
		ResearchMap:    researchMap,
		DocumentAlerts: documentAlerts,
		RecentActivity: recentActivity,
		VaultHealth:    vaultHealth,
	}, nil
}

func pipelineTone(status string) string {
	switch status {
	case "Positive professor reply", "Offer received":
		return "green"
	case "Rejected":
		return "red"
	case "Application submitted", "Interview invited":
		return "blue"
	case "Preparing official application":
		return "purple"
	default:
		return "orange"
	}
}

func (s *Store) listTodayActions() ([]models.Task, error) {
	rows, err := s.database.Conn.Query(taskSelect + `
WHERE t.status NOT IN ('done', 'completed', 'cancelled')
ORDER BY coalesce(t.due_date, '9999-12-31') ASC, t.priority DESC
LIMIT 8
`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanTasks(rows)
}

func (s *Store) listEmailUpdates() ([]models.EmailUpdate, error) {
	rows, err := s.database.Conn.Query(`
SELECT coalesce(e.subject, 'Email update'), coalesce(pr.full_name, af.title, ''), coalesce(e.status, ''),
  coalesce(e.received_at, e.replied_at, e.sent_at, e.updated_at), coalesce(e.professor_id, ''), coalesce(e.folder_id, ''), coalesce(e.thread_id, e.id, '')
FROM emails e
LEFT JOIN professors pr ON pr.id = e.professor_id
LEFT JOIN application_folders af ON af.id = e.folder_id
ORDER BY coalesce(e.received_at, e.replied_at, e.sent_at, e.updated_at) DESC
LIMIT 6
`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	updates := []models.EmailUpdate{}
	for rows.Next() {
		var update models.EmailUpdate
		if err := rows.Scan(&update.Title, &update.Context, &update.Status, &update.OccurredAt, &update.ProfessorID, &update.FolderID, &update.ThreadID); err != nil {
			return nil, err
		}
		updates = append(updates, update)
	}
	return updates, rows.Err()
}

func (s *Store) listActiveFolders(limit int) ([]models.ApplicationFolder, error) {
	rows, err := s.database.Conn.Query(applicationFolderSelect+`
WHERE af.status NOT IN ('Archived', 'Closed')
ORDER BY af.updated_at DESC
LIMIT ?
`, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanApplicationFolders(rows)
}

func (s *Store) listResearchMap() ([]models.ResearchMapItem, error) {
	rows, err := s.database.Conn.Query(`
SELECT c.name,
  COUNT(DISTINCT af.id),
  COUNT(DISTINCT pr.id),
  SUM(CASE WHEN fp.latest_outcome IN ('Positive', 'Asked for CV', 'Asked for proposal', 'Meeting suggested') THEN 1 ELSE 0 END),
  SUM(CASE WHEN af.status IN ('Application submitted', 'Under review', 'Interview invited', 'Offer received', 'Accepted') THEN 1 ELSE 0 END)
FROM countries c
LEFT JOIN application_folders af ON af.country_id = c.id
LEFT JOIN professors pr ON pr.university_id = af.university_id
LEFT JOIN folder_professors fp ON fp.folder_id = af.id AND fp.professor_id = pr.id
GROUP BY c.id, c.name
HAVING COUNT(DISTINCT af.id) > 0 OR COUNT(DISTINCT pr.id) > 0
ORDER BY COUNT(DISTINCT af.id) DESC
LIMIT 8
`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := []models.ResearchMapItem{}
	for rows.Next() {
		var item models.ResearchMapItem
		if err := rows.Scan(&item.Country, &item.FolderCount, &item.ProfessorCount, &item.PositiveReplies, &item.AppliedCount); err != nil {
			return nil, err
		}
		items = append(items, item)
	}
	return items, rows.Err()
}

func (s *Store) listDocumentAlerts() ([]models.DocumentAlert, error) {
	folders, err := s.listActiveFolders(12)
	if err != nil {
		return nil, err
	}

	alerts := []models.DocumentAlert{}
	for _, folder := range folders {
		for _, docType := range []string{"CV", "SOP", "Proposal"} {
			total := count(s.database.Conn, `
SELECT COUNT(*) FROM document_versions
WHERE folder_id = ? AND lower((SELECT document_type FROM documents WHERE documents.id = document_versions.document_id)) = lower(?)
`, folder.ID, docType)
			if total == 0 {
				alerts = append(alerts, models.DocumentAlert{
					Title:    docType + " missing",
					Context:  folder.Title,
					Severity: "warning",
					FolderID: folder.ID,
				})
			}
		}
		if len(alerts) >= 8 {
			break
		}
	}
	return alerts, nil
}

func (s *Store) listRecentActivity() ([]models.TimelineEvent, error) {
	rows, err := s.database.Conn.Query(`
SELECT id, entity_type, entity_id, coalesce(folder_id, ''), event_type, title, coalesce(description, ''), occurred_at, created_at
FROM timeline_events
ORDER BY occurred_at DESC
LIMIT 10
`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanTimeline(rows)
}

func (s *Store) VerifyVaultHealth() (models.VaultHealth, error) {
	root, err := s.getSetting("vault_root")
	if err != nil {
		return models.VaultHealth{}, err
	}
	if root == "" {
		root = DefaultVaultRoot()
	}
	health := s.vault.Verify()
	health.VaultLocation = root

	lastSync, err := s.getSetting("last_vault_sync")
	if err == nil {
		health.LastSync = lastSync
	}
	if health.LastSync == "" {
		health.LastSync = "Not synced yet"
	}

	health.UnsyncedCount = count(s.database.Conn, "SELECT COUNT(*) FROM vault_files WHERE last_synced_at IS NULL")
	health.BrokenLinks = s.countBrokenDocumentLinks()
	return health, nil
}

func (s *Store) countBrokenDocumentLinks() int {
	rows, err := s.database.Conn.Query("SELECT file_path FROM document_versions WHERE coalesce(file_path, '') <> ''")
	if err != nil {
		return 0
	}
	defer rows.Close()

	broken := 0
	for rows.Next() {
		var path string
		if err := rows.Scan(&path); err != nil {
			continue
		}
		if _, err := os.Stat(path); err != nil {
			broken++
		}
	}
	return broken
}
