package services

import (
	"archive/zip"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"html"
	"mime"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strconv"
	"strings"

	"phd-command-center/internal/models"
)

const (
	emailStageFirstProfessorContact = "First professor contact"
	emailStageFollowUpNoReply       = "Follow-up after no reply"
	emailStagePositiveReply         = "Positive professor reply"
	emailStageUniversityAdmin       = "University/admin email"
)

func (s *Store) PrepareEmailContext(input models.PrepareEmailContextInput) (models.EmailContextResult, error) {
	stage := valueOr(input.Stage, emailStageFirstProfessorContact)
	result := models.EmailContextResult{
		Stage:        stage,
		Documents:    []models.DocumentVersion{},
		Publications: []models.Publication{},
		RecentEmails: []models.Email{},
		DefaultTo:    []string{},
	}

	folderID := valueOr(input.FolderID, input.ApplicationID)
	professorID := clean(input.ProfessorID)
	universityID := clean(input.UniversityID)
	contactID := clean(input.UniversityContactID)

	if folderID != "" {
		folder, err := s.GetApplicationFolderRow(folderID)
		if err != nil {
			return result, err
		}
		result.Folder = folder
		if professorID == "" {
			professorID = folder.PrimaryProfessorID
		}
		if universityID == "" {
			universityID = folder.UniversityID
		}
		if folder.ProgramID != "" {
			if program, err := s.GetProgramRow(folder.ProgramID); err == nil {
				result.Program = program
			}
		}
		if folder.ScholarshipID != "" {
			if scholarship, err := s.GetScholarshipRow(folder.ScholarshipID); err == nil {
				result.Scholarship = scholarship
			}
		}
		if documents, err := s.listDocumentsForFolder(folderID); err == nil {
			result.Documents = documents
		}
		if publications, err := s.listPublicationsForFolder(folderID); err == nil {
			result.Publications = publications
		}
		if emails, err := s.listEmailsForFolder(folderID); err == nil {
			result.RecentEmails = tailEmails(emails, 8)
		}
		if outreach, err := s.listOpportunityProfessorsForFolder(folderID); err == nil {
			for _, row := range outreach {
				if professorID == "" || row.ProfessorID == professorID {
					result.Outreach = row
					break
				}
			}
		}
	}

	if professorID != "" {
		professor, err := s.GetProfessorRow(professorID)
		if err != nil {
			return result, err
		}
		result.Professor = professor
		if universityID == "" {
			universityID = professor.UniversityID
		}
		if len(result.Publications) == 0 {
			if publications, err := s.listPublicationsForProfessor(professorID); err == nil {
				result.Publications = publications
			}
		}
		if len(result.Documents) == 0 {
			if documents, err := s.listDocumentsForProfessor(professorID); err == nil {
				result.Documents = documents
			}
		}
		if len(result.RecentEmails) == 0 {
			if emails, err := s.listEmailsForProfessor(professorID); err == nil {
				result.RecentEmails = tailEmails(emails, 8)
			}
		}
	}

	if contactID != "" {
		contact, err := s.getUniversityContactRow(contactID)
		if err != nil {
			return result, err
		}
		result.UniversityContact = contact
		if universityID == "" {
			universityID = contact.UniversityID
		}
	}

	if universityID != "" {
		university, err := s.getUniversityRow(universityID)
		if err != nil {
			return result, err
		}
		result.University = university
		if len(result.Documents) == 0 {
			if documents, err := s.listDocuments("WHERE dv.university_id = ? ORDER BY dv.updated_at DESC", universityID); err == nil {
				result.Documents = documents
			}
		}
		if contactID == "" && strings.Contains(strings.ToLower(stage), "university") {
			if contacts, err := s.listUniversityContactsForUniversity(universityID); err == nil && len(contacts) > 0 {
				result.UniversityContact = contacts[0]
			}
		}
	}

	if result.UniversityContact.Email != "" {
		result.DefaultTo = append(result.DefaultTo, result.UniversityContact.Email)
	} else if result.Professor.Email != "" && !strings.Contains(strings.ToLower(stage), "university") {
		result.DefaultTo = append(result.DefaultTo, result.Professor.Email)
	}

	sort.SliceStable(result.Publications, func(i, j int) bool {
		if result.Publications[i].UseInEmail != result.Publications[j].UseInEmail {
			return result.Publications[i].UseInEmail
		}
		if result.Publications[i].RelevanceScore != result.Publications[j].RelevanceScore {
			return result.Publications[i].RelevanceScore > result.Publications[j].RelevanceScore
		}
		return result.Publications[i].Year > result.Publications[j].Year
	})

	result.AIAnalysisAttachments = s.aiAttachmentOptions(result)
	result.OutgoingAttachments = outgoingAttachmentOptions(result)
	contextBytes, _ := json.MarshalIndent(emailContextForPrompt(result), "", "  ")
	result.ContextJSON = string(contextBytes)
	return result, nil
}

func (s *Store) BuildAIPrompt(input models.BuildAIPromptInput) (models.PromptResult, error) {
	context, err := s.PrepareEmailContext(input.PrepareEmailContextInput)
	if err != nil {
		return models.PromptResult{}, err
	}
	attachmentSummary := selectedAttachmentSummary(context, input.SelectedAIAnalysisAttachmentIDs, input.SelectedOutgoingAttachmentIDs)
	prompt := strings.TrimSpace(fmt.Sprintf(`You are helping me write a PhD outreach email.

Use the provided JSON context and any attached files to write a concise, professional email.

Important rules:
- Return valid JSON only.
- Do not include markdown fences.
- Do not invent facts.
- If information is missing, use an empty string or add it to "missingInfo".
- Keep the email natural and specific.
- Follow Gmail manual-compose formatting rules.
- Prefer bodyMarkdown. The app will convert Markdown into Gmail-like plain text and inner body HTML.
- Do not return full HTML documents, style tags, script tags, tracking pixels, or external images.

Email stage: %s

Required JSON shape:
{
  "subject": "",
  "to": [],
  "cc": [],
  "bodyMarkdown": "",
  "bodyPlainText": "",
  "suggestedAttachments": [],
  "missingInfo": [],
  "confidenceNotes": []
}

Gmail-like formatting rules:
- Paragraphs should be separated by blank lines in Markdown.
- Use only plain emphasis, short bullets, and a simple signature when needed.
- Do not use custom link text unless the URL itself is important.
- Do not promise that files are attached unless they are listed under outgoing email attachments.

Selected attachment context:
%s

Additional user instructions:
%s

Application context JSON:
%s`, context.Stage, attachmentSummary, valueOr(input.ExtraInstructions, "(none)"), context.ContextJSON))

	encodedLength := len(prompt)
	encodedLength = len(url.QueryEscape(prompt))
	return models.PromptResult{
		Prompt:            prompt,
		EncodedLength:     encodedLength,
		HasAttachments:    len(input.SelectedAIAnalysisAttachmentIDs) > 0,
		AttachmentSummary: attachmentSummary,
	}, nil
}

func (s *Store) PrepareAttachmentPack(input models.AttachmentPackInput) (models.AttachmentPackResult, error) {
	context, err := s.PrepareEmailContext(input.PrepareEmailContextInput)
	if err != nil {
		return models.AttachmentPackResult{}, err
	}
	selected := map[string]bool{}
	for _, id := range input.SelectedAttachmentIDs {
		if clean(id) != "" {
			selected[id] = true
		}
	}
	if len(selected) == 0 {
		return models.AttachmentPackResult{}, errors.New("no selected attachments are available to copy")
	}

	tempDir, err := os.MkdirTemp("", "phd-email-ai-pack-*")
	if err != nil {
		return models.AttachmentPackResult{}, err
	}
	files := []string{}
	totalBytes := int64(0)
	options := append([]models.EmailAttachmentOption{}, context.AIAnalysisAttachments...)
	options = append(options, context.OutgoingAttachments...)
	for _, option := range options {
		if !selected[option.ID] {
			continue
		}
		path, err := s.materializeComposerAttachment(context, option, tempDir)
		if err != nil || clean(path) == "" {
			continue
		}
		info, statErr := os.Stat(path)
		if statErr == nil && !info.IsDir() {
			totalBytes += info.Size()
		}
		files = append(files, path)
	}
	if len(files) == 0 {
		return models.AttachmentPackResult{TempDir: tempDir}, errors.New("no selected attachments are available to copy")
	}

	result := models.AttachmentPackResult{
		FilePaths:          files,
		TempDir:            tempDir,
		SelectedFileCount:  len(files),
		SelectedTotalBytes: totalBytes,
	}
	if len(files) > 1 {
		packPath := filepath.Join(tempDir, "chatgpt_email_context_pack.zip")
		if err := zipFiles(packPath, files); err != nil {
			return result, err
		}
		result.PackPath = packPath
	}
	result.Message = "Attachments are ready."
	return result, nil
}

func (s *Store) ValidateAIEmailJSON(raw string) (models.ValidatedEmailDraft, error) {
	raw = clean(raw)
	if raw == "" {
		return models.ValidatedEmailDraft{}, errors.New("paste ChatGPT JSON first")
	}
	if strings.HasPrefix(raw, "```") {
		raw = strings.TrimPrefix(raw, "```json")
		raw = strings.TrimPrefix(raw, "```")
		raw = strings.TrimSuffix(raw, "```")
		raw = clean(raw)
	}

	var draft models.ValidatedEmailDraft
	if err := json.Unmarshal([]byte(raw), &draft); err != nil {
		return models.ValidatedEmailDraft{}, fmt.Errorf("invalid JSON: %w", err)
	}
	draft.Subject = clean(draft.Subject)
	draft.BodyMarkdown = clean(draft.BodyMarkdown)
	if draft.Subject == "" {
		return models.ValidatedEmailDraft{}, errors.New("subject is required")
	}
	if draft.BodyMarkdown == "" && clean(draft.BodyPlainText) != "" {
		draft.BodyMarkdown = clean(draft.BodyPlainText)
	}
	if draft.BodyMarkdown == "" {
		return models.ValidatedEmailDraft{}, errors.New("bodyMarkdown is required")
	}
	if len(draft.BodyMarkdown) > 30000 {
		return models.ValidatedEmailDraft{}, errors.New("body is too long")
	}
	if containsUnsafeEmailHTML(draft.BodyMarkdown) || containsUnsafeEmailHTML(draft.BodyHTML) {
		return models.ValidatedEmailDraft{}, errors.New("unsafe HTML was found in the AI response")
	}
	if clean(draft.BodyPlainText) == "" {
		draft.BodyPlainText = markdownToPlainText(draft.BodyMarkdown)
	}
	draft.BodyHTML = markdownToGmailHTML(draft.BodyMarkdown)
	draft.To = cleanStringSlice(draft.To)
	draft.Cc = cleanStringSlice(draft.Cc)
	draft.SuggestedAttachments = cleanStringSlice(draft.SuggestedAttachments)
	draft.MissingInfo = cleanStringSlice(draft.MissingInfo)
	draft.ConfidenceNotes = cleanStringSlice(draft.ConfidenceNotes)
	return draft, nil
}

func (s *Store) SaveLocalEmailDraft(input models.SaveDraftInput) (models.Email, error) {
	input.FolderID = valueOr(input.FolderID, input.ApplicationID)
	body := clean(input.BodyPlainText)
	if body == "" {
		body = markdownToPlainText(input.BodyMarkdown)
	}
	if clean(input.Subject) == "" && body == "" {
		return models.Email{}, errors.New("email subject or body is required")
	}
	notes := []string{}
	if clean(input.Stage) != "" {
		notes = append(notes, "Stage: "+clean(input.Stage))
	}
	if clean(input.AIPrompt) != "" {
		notes = append(notes, "AI prompt saved with draft.")
	}
	if clean(input.AIResponseJSON) != "" {
		notes = append(notes, "AI JSON response saved with draft.")
	}
	email, err := s.CreateEmail(models.EmailInput{
		FolderID:            input.FolderID,
		ApplicationID:       input.ApplicationID,
		ProfessorID:         input.ProfessorID,
		UniversityID:        input.UniversityID,
		UniversityContactID: input.UniversityContactID,
		Subject:             input.Subject,
		Body:                body,
		EmailType:           valueOr(input.Stage, "AI outreach draft"),
		Direction:           "outbound",
		Status:              "Draft",
		SenderEmail:         input.FromEmail,
		RecipientEmails:     strings.Join(cleanStringSlice(input.To), ", "),
		CcEmails:            strings.Join(cleanStringSlice(input.Cc), ", "),
		Notes:               strings.Join(notes, "\n"),
	})
	if err != nil {
		return models.Email{}, err
	}
	_ = s.attachDraftDocuments(email.ID, input.SelectedOutgoingAttachmentIDs)
	return s.GetEmailRow(email.ID)
}

func (s *Store) BuildEmailPreview(input models.EmailPreviewInput) (models.EmailPreviewResult, error) {
	return models.EmailPreviewResult{
		Subject:       clean(input.Subject),
		BodyPlainText: markdownToPlainText(input.BodyMarkdown),
		BodyHTML:      markdownToGmailHTML(input.BodyMarkdown),
	}, nil
}

func (s *Store) SaveGmailDraftIMAP(input models.SaveGmailDraftInput) (models.GmailDraftResult, error) {
	return models.GmailDraftResult{}, errors.New("Gmail draft saving is not wired yet; save a local draft first")
}

func (s *Store) SendEmailSMTP(input models.SendEmailInput) (models.SendEmailResult, error) {
	return models.SendEmailResult{}, errors.New("SMTP sending is not wired yet; save a local draft first")
}

func (s *Store) aiAttachmentOptions(context models.EmailContextResult) []models.EmailAttachmentOption {
	options := []models.EmailAttachmentOption{
		{
			ID:              "ai-context-json",
			Kind:            "ai_context",
			Category:        "Context files",
			Label:           "AI context JSON",
			DisplayName:     "email_context.json",
			MimeType:        "application/json",
			Exists:          true,
			DefaultSelected: false,
		},
		{
			ID:              "email-style-guide",
			Kind:            "ai_context",
			Category:        "Context files",
			Label:           "Gmail style guide",
			DisplayName:     "email_style_guide.md",
			MimeType:        "text/markdown",
			Exists:          true,
			DefaultSelected: false,
		},
		{
			ID:              "json-schema",
			Kind:            "ai_context",
			Category:        "Context files",
			Label:           "JSON output schema",
			DisplayName:     "json_schema.json",
			MimeType:        "application/json",
			Exists:          true,
			DefaultSelected: false,
		},
	}
	for _, publication := range context.Publications {
		path := clean(publication.PDFFilePath)
		if path == "" {
			continue
		}
		info, err := os.Stat(path)
		if err != nil || info.IsDir() {
			continue
		}
		options = append(options, models.EmailAttachmentOption{
			ID:              "publication-pdf:" + publication.ID,
			Kind:            "professor_paper_pdf",
			Category:        "Professor files",
			Label:           valueOr(publication.Title, filepath.Base(path)),
			DisplayName:     filepath.Base(path),
			FilePath:        path,
			MimeType:        mime.TypeByExtension(filepath.Ext(path)),
			SizeBytes:       info.Size(),
			Exists:          true,
			DefaultSelected: context.Stage == emailStageFirstProfessorContact,
		})
	}
	return options
}

func outgoingAttachmentOptions(context models.EmailContextResult) []models.EmailAttachmentOption {
	options := []models.EmailAttachmentOption{}
	requested := strings.ToLower(context.Outreach.RequestedDocuments)
	for _, document := range context.Documents {
		path := clean(document.FilePath)
		if path == "" || strings.EqualFold(path, "Not selected") {
			continue
		}
		info, err := os.Stat(path)
		if err != nil || info.IsDir() {
			continue
		}
		docType := strings.ToLower(document.DocumentType + " " + document.BaseTitle)
		defaultSelected := false
		if context.Stage == emailStagePositiveReply && requested != "" {
			defaultSelected = strings.Contains(requested, strings.ToLower(document.DocumentType)) ||
				strings.Contains(requested, "cv") && strings.Contains(docType, "cv") ||
				strings.Contains(requested, "proposal") && strings.Contains(docType, "proposal") ||
				strings.Contains(requested, "sop") && strings.Contains(docType, "sop")
		}
		options = append(options, models.EmailAttachmentOption{
			ID:              "document:" + document.ID,
			Kind:            "outgoing_document",
			Category:        "Your documents",
			Label:           strings.TrimSpace(document.DocumentType + " - " + document.BaseTitle + " " + document.VersionName),
			DisplayName:     filepath.Base(path),
			FilePath:        path,
			MimeType:        mime.TypeByExtension(filepath.Ext(path)),
			SizeBytes:       info.Size(),
			Exists:          true,
			DefaultSelected: defaultSelected,
		})
	}
	return options
}

func (s *Store) materializeComposerAttachment(context models.EmailContextResult, option models.EmailAttachmentOption, tempDir string) (string, error) {
	switch option.ID {
	case "ai-context-json":
		return writeTempComposerFile(tempDir, option.DisplayName, context.ContextJSON)
	case "email-style-guide":
		return writeTempComposerFile(tempDir, option.DisplayName, gmailStyleGuideMarkdown())
	case "json-schema":
		return writeTempComposerFile(tempDir, option.DisplayName, aiEmailJSONSchema())
	default:
		if option.FilePath == "" {
			return "", nil
		}
		if _, err := os.Stat(option.FilePath); err != nil {
			return "", err
		}
		return option.FilePath, nil
	}
}

func writeTempComposerFile(tempDir string, name string, contents string) (string, error) {
	path := filepath.Join(tempDir, valueOr(SafeSlug(strings.TrimSuffix(name, filepath.Ext(name))), "email_context")+filepath.Ext(name))
	return path, os.WriteFile(path, []byte(contents), 0o644)
}

func zipFiles(dest string, paths []string) error {
	output, err := os.Create(dest)
	if err != nil {
		return err
	}
	defer output.Close()
	archive := zip.NewWriter(output)
	defer archive.Close()
	usedNames := map[string]int{}
	for _, path := range paths {
		info, err := os.Stat(path)
		if err != nil || info.IsDir() {
			continue
		}
		name := filepath.Base(path)
		if usedNames[name] > 0 {
			ext := filepath.Ext(name)
			name = strings.TrimSuffix(name, ext) + "_" + strconv.Itoa(usedNames[name]+1) + ext
		}
		usedNames[filepath.Base(path)]++
		header, err := zip.FileInfoHeader(info)
		if err != nil {
			return err
		}
		header.Name = name
		header.Method = zip.Deflate
		writer, err := archive.CreateHeader(header)
		if err != nil {
			return err
		}
		bytes, err := os.ReadFile(path)
		if err != nil {
			return err
		}
		if _, err := writer.Write(bytes); err != nil {
			return err
		}
	}
	return nil
}

func selectedAttachmentSummary(context models.EmailContextResult, aiIDs []string, outgoingIDs []string) string {
	selected := map[string]bool{}
	for _, id := range aiIDs {
		selected[id] = true
	}
	for _, id := range outgoingIDs {
		selected[id] = true
	}
	options := append([]models.EmailAttachmentOption{}, context.AIAnalysisAttachments...)
	options = append(options, context.OutgoingAttachments...)
	lines := []string{}
	for _, option := range options {
		if selected[option.ID] {
			lines = append(lines, "- "+option.Category+": "+option.Label+" ("+option.Kind+")")
		}
	}
	if len(lines) == 0 {
		return "- No attachments selected."
	}
	return strings.Join(lines, "\n")
}

func emailContextForPrompt(context models.EmailContextResult) map[string]any {
	publications := context.Publications
	if len(publications) > 8 {
		publications = publications[:8]
	}
	emails := context.RecentEmails
	if len(emails) > 6 {
		emails = emails[:6]
	}
	return map[string]any{
		"stage":             context.Stage,
		"opportunity":       context.Folder,
		"university":        context.University,
		"program":           context.Program,
		"scholarship":       context.Scholarship,
		"professor":         context.Professor,
		"universityContact": context.UniversityContact,
		"outreach":          context.Outreach,
		"topPapers":         publications,
		"existingEmails":    emails,
		"defaultTo":         context.DefaultTo,
	}
}

func gmailStyleGuideMarkdown() string {
	return `# Gmail manual-compose formatting guide

- Generate email body as Markdown only.
- The app will convert Markdown to text/plain and Gmail-like inner HTML.
- Paragraphs become blank-line separated plain text and <br><br> separated HTML.
- Bold and italic are allowed.
- Bullets and numbered lists are allowed.
- Do not include <html>, <body>, <div dir="ltr">, style tags, script tags, tracking pixels, or remote images.
- Do not promise attachments unless they are listed as outgoing email attachments.`
}

func aiEmailJSONSchema() string {
	return `{
  "type": "object",
  "required": ["subject", "bodyMarkdown"],
  "properties": {
    "subject": { "type": "string" },
    "to": { "type": "array", "items": { "type": "string" } },
    "cc": { "type": "array", "items": { "type": "string" } },
    "bodyMarkdown": { "type": "string" },
    "bodyPlainText": { "type": "string" },
    "suggestedAttachments": { "type": "array", "items": { "type": "string" } },
    "missingInfo": { "type": "array", "items": { "type": "string" } },
    "confidenceNotes": { "type": "array", "items": { "type": "string" } }
  },
  "additionalProperties": true
}`
}

func tailEmails(emails []models.Email, max int) []models.Email {
	if len(emails) <= max {
		return emails
	}
	return emails[:max]
}

func cleanStringSlice(values []string) []string {
	result := []string{}
	for _, value := range values {
		for _, part := range strings.Split(value, ",") {
			if clean(part) != "" {
				result = append(result, clean(part))
			}
		}
	}
	return result
}

func containsUnsafeEmailHTML(value string) bool {
	lower := strings.ToLower(value)
	blocked := []string{"<script", "</script", "<iframe", "</iframe", "<object", "<embed", "<img", "onerror=", "onclick=", "javascript:"}
	for _, item := range blocked {
		if strings.Contains(lower, item) {
			return true
		}
	}
	return false
}

func markdownToPlainText(markdown string) string {
	value := strings.ReplaceAll(markdown, "\r\n", "\n")
	value = regexp.MustCompile(`\*\*([^*]+)\*\*`).ReplaceAllString(value, "$1")
	value = regexp.MustCompile(`\*([^*]+)\*`).ReplaceAllString(value, "$1")
	value = regexp.MustCompile("`([^`]+)`").ReplaceAllString(value, "$1")
	return strings.TrimSpace(value)
}

func markdownToGmailHTML(markdown string) string {
	lines := strings.Split(strings.ReplaceAll(markdown, "\r\n", "\n"), "\n")
	blocks := []string{}
	paragraph := []string{}
	var listType string
	listItems := []string{}

	flushParagraph := func() {
		if len(paragraph) == 0 {
			return
		}
		blocks = append(blocks, strings.Join(paragraph, "<br>"))
		paragraph = []string{}
	}
	flushList := func() {
		if listType == "" {
			return
		}
		tag := "ul"
		if listType == "ol" {
			tag = "ol"
		}
		blocks = append(blocks, "<"+tag+"><li>"+strings.Join(listItems, "</li><li>")+"</li></"+tag+">")
		listType = ""
		listItems = []string{}
	}

	for _, line := range lines {
		trimmed := strings.TrimSpace(line)
		if trimmed == "" {
			flushParagraph()
			flushList()
			continue
		}
		if strings.HasPrefix(trimmed, "- ") || strings.HasPrefix(trimmed, "* ") {
			flushParagraph()
			if listType != "ul" {
				flushList()
				listType = "ul"
			}
			listItems = append(listItems, markdownInlineToHTML(strings.TrimSpace(trimmed[2:])))
			continue
		}
		if regexp.MustCompile(`^\d+\.\s+`).MatchString(trimmed) {
			flushParagraph()
			if listType != "ol" {
				flushList()
				listType = "ol"
			}
			item := regexp.MustCompile(`^\d+\.\s+`).ReplaceAllString(trimmed, "")
			listItems = append(listItems, markdownInlineToHTML(item))
			continue
		}
		flushList()
		paragraph = append(paragraph, markdownInlineToHTML(trimmed))
	}
	flushParagraph()
	flushList()
	return strings.Join(blocks, "<br><br>")
}

func markdownInlineToHTML(value string) string {
	escaped := html.EscapeString(value)
	escaped = regexp.MustCompile(`\*\*([^*]+)\*\*`).ReplaceAllString(escaped, "<b>$1</b>")
	escaped = regexp.MustCompile(`\*([^*]+)\*`).ReplaceAllString(escaped, "<i>$1</i>")
	escaped = regexp.MustCompile("`([^`]+)`").ReplaceAllString(escaped, "$1")
	return escaped
}

func (s *Store) attachDraftDocuments(emailID string, selectedIDs []string) error {
	for _, id := range selectedIDs {
		id = strings.TrimPrefix(clean(id), "document:")
		if id == "" {
			continue
		}
		document, err := s.GetDocumentVersionRow(id)
		if err != nil {
			if err == sql.ErrNoRows {
				continue
			}
			return err
		}
		if clean(document.FilePath) == "" || strings.EqualFold(document.FilePath, "Not selected") {
			continue
		}
		_, err = s.database.Conn.Exec(`
INSERT INTO email_attachments(id, email_id, document_version_id, file_name, file_path, file_hash, sent_at, created_at)
VALUES (?, ?, ?, ?, ?, ?, NULL, ?)
`, newID(), emailID, document.ID, filepath.Base(document.FilePath), document.FilePath, nullable(document.FileHash), now())
		if err != nil {
			return err
		}
	}
	return nil
}
