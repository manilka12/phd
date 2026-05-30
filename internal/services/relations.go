package services

import (
	"strings"

	"phd-command-center/internal/models"
)

func (s *Store) listDocumentsForFolder(folderID string) ([]models.DocumentVersion, error) {
	return s.listDocuments(`
WHERE dv.folder_id = ? OR dv.id IN (SELECT document_version_id FROM folder_documents WHERE folder_id = ?)
ORDER BY dv.updated_at DESC
`, folderID, folderID)
}

func (s *Store) listDocumentsForProfessor(professorID string) ([]models.DocumentVersion, error) {
	return s.listDocuments("WHERE dv.professor_id = ? ORDER BY dv.updated_at DESC", professorID)
}

func (s *Store) listDocuments(where string, args ...any) ([]models.DocumentVersion, error) {
	rows, err := s.database.Conn.Query(`
SELECT dv.id, dv.document_id, d.document_type, d.base_title, dv.version_name, dv.file_path,
  coalesce(dv.file_hash, ''), coalesce(dv.file_type, ''), coalesce(dv.country_id, ''),
  coalesce(dv.university_id, ''), coalesce(dv.program_id, ''), coalesce(dv.professor_id, ''),
  coalesce(dv.folder_id, ''), coalesce(dv.topic, ''), coalesce(dv.status, ''),
  dv.created_at, dv.updated_at,
  coalesce((SELECT max(sent_at) FROM email_attachments WHERE document_version_id = dv.id), ''),
  (SELECT count(*) FROM email_attachments WHERE document_version_id = dv.id)
FROM document_versions dv
JOIN documents d ON d.id = dv.document_id
`+where, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	documents := []models.DocumentVersion{}
	for rows.Next() {
		var document models.DocumentVersion
		if err := rows.Scan(&document.ID, &document.DocumentID, &document.DocumentType, &document.BaseTitle, &document.VersionName, &document.FilePath, &document.FileHash, &document.FileType, &document.CountryID, &document.UniversityID, &document.ProgramID, &document.ProfessorID, &document.FolderID, &document.Topic, &document.Status, &document.CreatedAt, &document.UpdatedAt, &document.LastSentAt, &document.SentCount); err != nil {
			return nil, err
		}
		document.ApplicationID = document.FolderID
		documents = append(documents, document)
	}
	return documents, rows.Err()
}

func (s *Store) listPublicationsForFolder(folderID string) ([]models.Publication, error) {
	rows, err := s.database.Conn.Query(`
SELECT p.id, p.title, coalesce(p.abstract, ''), coalesce(p.year, 0), coalesce(p.journal, ''),
  coalesce(p.conference, ''), coalesce(p.publisher, ''), coalesce(p.doi, ''), coalesce(p.url, ''),
  coalesce(p.citation_count, 0), coalesce(p.authors_json, ''), coalesce(p.keywords_json, ''),
  coalesce(p.source, ''), coalesce(p.pdf_file_path, ''), p.created_at, p.updated_at,
  coalesce(max(fp.relevance_score), max(pp.relevance_score), 0), coalesce(max(fp.read_status), max(pp.read_status), ''),
  max(coalesce(fp.use_in_email, pp.use_in_email, 0)), coalesce(max(fp.user_notes), max(pp.user_notes), ''),
  coalesce(p.main_idea, ''), coalesce(p.why_relevant, ''), coalesce(p.methods_data, ''),
  coalesce(p.email_mention, ''), coalesce(p.research_gap, '')
FROM publications p
LEFT JOIN folder_publications fp ON fp.publication_id = p.id AND fp.folder_id = ?
LEFT JOIN professor_publications pp ON pp.publication_id = p.id AND pp.folder_id = ?
WHERE fp.folder_id IS NOT NULL OR pp.folder_id IS NOT NULL
GROUP BY p.id
ORDER BY coalesce(max(fp.relevance_score), max(pp.relevance_score), 0) DESC, p.year DESC
`, folderID, folderID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	publications := []models.Publication{}
	for rows.Next() {
		var publication models.Publication
		var useInEmail int
		if err := rows.Scan(&publication.ID, &publication.Title, &publication.Abstract, &publication.Year, &publication.Journal, &publication.Conference, &publication.Publisher, &publication.DOI, &publication.URL, &publication.CitationCount, &publication.Authors, &publication.Keywords, &publication.Source, &publication.PDFFilePath, &publication.CreatedAt, &publication.UpdatedAt, &publication.RelevanceScore, &publication.ReadStatus, &useInEmail, &publication.UserNotes, &publication.MainIdea, &publication.WhyRelevant, &publication.MethodsData, &publication.EmailMention, &publication.ResearchGap); err != nil {
			return nil, err
		}
		publication.UseInEmail = useInEmail == 1
		publications = append(publications, publication)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return s.attachPublicationProfessors(publications)
}

func (s *Store) listPublicationsForProfessor(professorID string) ([]models.Publication, error) {
	return s.listPublications(`
WHERE pp.professor_id = ?
GROUP BY p.id
ORDER BY max(pp.relevance_score) DESC, p.year DESC
`, professorID)
}

func (s *Store) listPublications(where string, args ...any) ([]models.Publication, error) {
	rows, err := s.database.Conn.Query(`
SELECT p.id, p.title, coalesce(p.abstract, ''), coalesce(p.year, 0), coalesce(p.journal, ''),
  coalesce(p.conference, ''), coalesce(p.publisher, ''), coalesce(p.doi, ''), coalesce(p.url, ''),
  coalesce(p.citation_count, 0), coalesce(p.authors_json, ''), coalesce(p.keywords_json, ''),
  coalesce(p.source, ''), coalesce(p.pdf_file_path, ''), p.created_at, p.updated_at,
  coalesce(max(pp.relevance_score), 0), coalesce(max(pp.read_status), ''), max(coalesce(pp.use_in_email, 0)), coalesce(max(pp.user_notes), ''),
  coalesce(p.main_idea, ''), coalesce(p.why_relevant, ''), coalesce(p.methods_data, ''),
  coalesce(p.email_mention, ''), coalesce(p.research_gap, '')
FROM publications p
LEFT JOIN professor_publications pp ON pp.publication_id = p.id
`+where, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	publications := []models.Publication{}
	for rows.Next() {
		var publication models.Publication
		var useInEmail int
		if err := rows.Scan(&publication.ID, &publication.Title, &publication.Abstract, &publication.Year, &publication.Journal, &publication.Conference, &publication.Publisher, &publication.DOI, &publication.URL, &publication.CitationCount, &publication.Authors, &publication.Keywords, &publication.Source, &publication.PDFFilePath, &publication.CreatedAt, &publication.UpdatedAt, &publication.RelevanceScore, &publication.ReadStatus, &useInEmail, &publication.UserNotes, &publication.MainIdea, &publication.WhyRelevant, &publication.MethodsData, &publication.EmailMention, &publication.ResearchGap); err != nil {
			return nil, err
		}
		publication.UseInEmail = useInEmail == 1
		publications = append(publications, publication)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return s.attachPublicationProfessors(publications)
}

func (s *Store) attachPublicationProfessors(publications []models.Publication) ([]models.Publication, error) {
	for index := range publications {
		rows, err := s.database.Conn.Query(`
SELECT pr.id, pr.full_name, coalesce(pr.university_id, ''), coalesce(u.name, '')
FROM professor_publications pp
JOIN professors pr ON pr.id = pp.professor_id
LEFT JOIN universities u ON u.id = pr.university_id
WHERE pp.publication_id = ?
GROUP BY pr.id
ORDER BY pr.full_name
`, publications[index].ID)
		if err != nil {
			return nil, err
		}
		professors := []models.PublicationProfessor{}
		for rows.Next() {
			var professor models.PublicationProfessor
			if err := rows.Scan(&professor.ID, &professor.FullName, &professor.UniversityID, &professor.UniversityName); err != nil {
				_ = rows.Close()
				return nil, err
			}
			professors = append(professors, professor)
		}
		if err := rows.Err(); err != nil {
			_ = rows.Close()
			return nil, err
		}
		_ = rows.Close()
		publications[index].Professors = professors
	}
	return publications, nil
}

func (s *Store) listEmailsForFolder(folderID string) ([]models.Email, error) {
	return s.listEmails("WHERE e.folder_id = ? ORDER BY coalesce(e.sent_at, e.received_at, e.created_at) DESC", folderID)
}

func (s *Store) listEmailsForProfessor(professorID string) ([]models.Email, error) {
	return s.listEmails("WHERE e.professor_id = ? ORDER BY coalesce(e.sent_at, e.received_at, e.created_at) DESC", professorID)
}

func (s *Store) listEmails(where string, args ...any) ([]models.Email, error) {
	rows, err := s.database.Conn.Query(`
SELECT e.id, coalesce(e.thread_id, ''), coalesce(e.folder_id, ''), coalesce(e.professor_id, ''),
  coalesce(e.university_id, ''), coalesce(e.university_contact_id, ''), coalesce(e.subject, ''), coalesce(e.body, ''), coalesce(e.snippet, ''),
  coalesce(e.email_type, ''), coalesce(e.direction, ''), coalesce(e.status, ''), coalesce(e.sender_email, ''), coalesce(e.recipient_emails, ''),
  coalesce(e.cc_emails, ''), coalesce(e.sent_at, ''), coalesce(e.received_at, ''),
  coalesce(e.replied_at, ''), coalesce(e.external_provider, ''), coalesce(e.provider_thread_id, ''),
  coalesce(e.provider_message_id, ''), coalesce(e.in_reply_to, ''), coalesce(e.references_header, ''),
  coalesce(e.mailbox, ''), coalesce(e.labels, ''), coalesce(e.notes, ''), e.created_at, e.updated_at
FROM emails e
`+where, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	emails := []models.Email{}
	for rows.Next() {
		var email models.Email
		if err := rows.Scan(&email.ID, &email.ThreadID, &email.FolderID, &email.ProfessorID, &email.UniversityID, &email.UniversityContactID, &email.Subject, &email.Body, &email.Snippet, &email.EmailType, &email.Direction, &email.Status, &email.SenderEmail, &email.RecipientEmails, &email.CcEmails, &email.SentAt, &email.ReceivedAt, &email.RepliedAt, &email.ExternalProvider, &email.ProviderThreadID, &email.ProviderMessageID, &email.InReplyTo, &email.References, &email.Mailbox, &email.Labels, &email.Notes, &email.CreatedAt, &email.UpdatedAt); err != nil {
			return nil, err
		}
		email.ApplicationID = email.FolderID
		if isInternalEmailImportNote(email.Notes) {
			email.Notes = ""
		}
		emails = append(emails, email)
	}
	return emails, rows.Err()
}

func isInternalEmailImportNote(value string) bool {
	lower := strings.ToLower(clean(value))
	return strings.HasPrefix(lower, "imported from imap by ")
}

func (s *Store) listTasksForFolder(folderID string) ([]models.Task, error) {
	rows, err := s.database.Conn.Query(taskSelect+`
WHERE t.folder_id = ?
ORDER BY coalesce(t.due_date, '9999-12-31')
`, folderID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanTasks(rows)
}

func (s *Store) listTimelineForFolder(folderID string) ([]models.TimelineEvent, error) {
	rows, err := s.database.Conn.Query(`
SELECT id, entity_type, entity_id, coalesce(folder_id, ''), event_type, title, coalesce(description, ''), occurred_at, created_at
FROM timeline_events
WHERE folder_id = ?
ORDER BY occurred_at DESC
`, folderID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanTimeline(rows)
}

func (s *Store) listTimelineForEntity(entityType string, entityID string) ([]models.TimelineEvent, error) {
	rows, err := s.database.Conn.Query(`
SELECT id, entity_type, entity_id, coalesce(folder_id, ''), event_type, title, coalesce(description, ''), occurred_at, created_at
FROM timeline_events
WHERE entity_type = ? AND entity_id = ?
ORDER BY occurred_at DESC
`, entityType, entityID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanTimeline(rows)
}

func (s *Store) listTimelineForProfessor(professorID string) ([]models.TimelineEvent, error) {
	rows, err := s.database.Conn.Query(`
SELECT id, entity_type, entity_id, folder_id, event_type, title, description, occurred_at, created_at
FROM (
  SELECT id, entity_type, entity_id, coalesce(folder_id, '') AS folder_id, event_type, title,
    coalesce(description, '') AS description, occurred_at, created_at
  FROM timeline_events
  WHERE entity_type = 'professor' AND entity_id = ? AND event_type <> 'updated'

  UNION ALL

  SELECT e.id, 'email' AS entity_type, e.id AS entity_id, coalesce(e.folder_id, '') AS folder_id,
    CASE
      WHEN lower(coalesce(e.direction, '')) = 'inbound' AND lower(coalesce(e.status, '')) IN ('received', 'unread') THEN 'email_received'
      WHEN coalesce(e.replied_at, '') <> '' THEN 'email_replied'
      WHEN lower(coalesce(e.direction, '')) = 'outbound' THEN 'email_sent'
      ELSE 'email_recorded'
    END AS event_type,
    CASE
      WHEN lower(coalesce(e.direction, '')) = 'inbound' AND lower(coalesce(e.status, '')) IN ('received', 'unread') THEN 'Email received'
      WHEN coalesce(e.replied_at, '') <> '' THEN 'Email replied'
      WHEN lower(coalesce(e.direction, '')) = 'outbound' THEN 'Email sent'
      ELSE 'Email recorded'
    END AS title,
    coalesce(e.subject, 'No subject') AS description,
    coalesce(nullif(e.replied_at, ''), nullif(e.received_at, ''), nullif(e.sent_at, ''), e.created_at) AS occurred_at,
    e.created_at
  FROM emails e
  WHERE e.professor_id = ?
)
ORDER BY occurred_at DESC
`, professorID, professorID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanTimeline(rows)
}
