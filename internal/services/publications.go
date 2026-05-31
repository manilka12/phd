package services

import (
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"html"
	"io"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"time"

	"phd-command-center/internal/models"
)

func (s *Store) FetchPublicationMetadata(identifier string) (models.PublicationInput, error) {
	doi := normalizeDOI(identifier)
	if doi == "" {
		return models.PublicationInput{}, errors.New("valid DOI is required")
	}

	requestURL := url.URL{Scheme: "https", Host: "doi.org", Path: "/" + doi}
	request, err := http.NewRequest(http.MethodGet, requestURL.String(), nil)
	if err != nil {
		return models.PublicationInput{}, err
	}
	request.Header.Set("Accept", "application/x-bibtex; charset=utf-8")
	request.Header.Set("User-Agent", "PhD-Command-Center/1.0 (DOI metadata)")

	client := &http.Client{Timeout: 15 * time.Second}
	response, err := client.Do(request)
	if err != nil {
		return models.PublicationInput{}, err
	}
	defer response.Body.Close()
	if response.StatusCode < 200 || response.StatusCode >= 300 {
		return models.PublicationInput{}, fmt.Errorf("DOI metadata request failed: %s", response.Status)
	}

	body, err := io.ReadAll(response.Body)
	if err != nil {
		return models.PublicationInput{}, err
	}
	fields := parseBibTeXFields(string(body))
	title := cleanBibTeXValue(fields["title"])
	if title == "" {
		return models.PublicationInput{}, errors.New("DOI metadata did not include a title")
	}

	year := 0
	if match := regexp.MustCompile(`\d{4}`).FindString(cleanBibTeXValue(fields["year"])); match != "" {
		_, _ = fmt.Sscanf(match, "%d", &year)
	}
	journal := cleanBibTeXValue(fields["journal"])
	conference := cleanBibTeXValue(fields["booktitle"])
	if journal == "" {
		journal = cleanBibTeXValue(fields["container-title"])
	}
	if journal == "" && conference != "" {
		journal = conference
	}
	metadataDOI := normalizeDOI(cleanBibTeXValue(fields["doi"]))
	if metadataDOI == "" {
		metadataDOI = doi
	}
	metadataURL := cleanBibTeXValue(fields["url"])
	if metadataURL == "" {
		metadataURL = "https://doi.org/" + metadataDOI
	}

	return models.PublicationInput{
		Title:      title,
		Abstract:   cleanBibTeXValue(fields["abstract"]),
		Year:       year,
		Journal:    journal,
		Conference: conference,
		Publisher:  cleanBibTeXValue(fields["publisher"]),
		DOI:        metadataDOI,
		URL:        metadataURL,
		Authors:    normalizeBibAuthors(cleanBibTeXValue(fields["author"])),
		Keywords:   cleanBibTeXValue(fields["keywords"]),
		Source:     "DOI content negotiation",
		ReadStatus: "To read",
	}, nil
}

func normalizeDOI(identifier string) string {
	value := strings.TrimSpace(identifier)
	if value == "" {
		return ""
	}
	value = strings.ReplaceAll(value, " ", "")
	value = strings.TrimPrefix(strings.ToLower(value), "doi:")
	if strings.Contains(value, "doi.org/") {
		parts := strings.SplitN(value, "doi.org/", 2)
		value = parts[len(parts)-1]
	}
	value = strings.TrimPrefix(value, "http://")
	value = strings.TrimPrefix(value, "https://")
	value = strings.TrimPrefix(value, "dx.")
	value = strings.TrimPrefix(value, "doi.org/")
	value = strings.Trim(value, " \t\r\n<>")
	if decoded, err := url.PathUnescape(value); err == nil {
		value = decoded
	}
	if !regexp.MustCompile(`(?i)^10\..+/.+$`).MatchString(value) {
		return ""
	}
	return value
}

func parseBibTeXFields(input string) map[string]string {
	fields := map[string]string{}
	start := strings.Index(input, "{")
	if start < 0 {
		return fields
	}
	i := start + 1
	for i < len(input) && input[i] != ',' {
		i++
	}
	if i < len(input) {
		i++
	}
	for i < len(input) {
		for i < len(input) && (input[i] == ',' || input[i] == ' ' || input[i] == '\n' || input[i] == '\r' || input[i] == '\t') {
			i++
		}
		keyStart := i
		for i < len(input) && (input[i] == '-' || input[i] == '_' || input[i] == ':' || input[i] == '.' || input[i] >= '0' && input[i] <= '9' || input[i] >= 'A' && input[i] <= 'Z' || input[i] >= 'a' && input[i] <= 'z') {
			i++
		}
		if keyStart == i {
			break
		}
		key := strings.ToLower(strings.TrimSpace(input[keyStart:i]))
		for i < len(input) && input[i] != '=' {
			if input[i] == '}' {
				return fields
			}
			i++
		}
		if i >= len(input) {
			break
		}
		i++
		for i < len(input) && (input[i] == ' ' || input[i] == '\n' || input[i] == '\r' || input[i] == '\t') {
			i++
		}
		value, next := readBibTeXValue(input, i)
		fields[key] = value
		i = next
	}
	return fields
}

func readBibTeXValue(input string, start int) (string, int) {
	if start >= len(input) {
		return "", start
	}
	if input[start] == '{' {
		depth := 0
		i := start
		for i < len(input) {
			switch input[i] {
			case '{':
				depth++
			case '}':
				depth--
				if depth == 0 {
					return input[start+1 : i], i + 1
				}
			}
			i++
		}
		return input[start+1:], len(input)
	}
	if input[start] == '"' {
		i := start + 1
		escaped := false
		for i < len(input) {
			if input[i] == '"' && !escaped {
				return input[start+1 : i], i + 1
			}
			if input[i] == '\\' && !escaped {
				escaped = true
			} else {
				escaped = false
			}
			i++
		}
		return input[start+1:], len(input)
	}
	i := start
	for i < len(input) && input[i] != ',' && input[i] != '}' {
		i++
	}
	return input[start:i], i
}

func cleanBibTeXValue(value string) string {
	value = strings.TrimSpace(value)
	replacements := map[string]string{
		`\\&`: "&",
		`\&`:  "&",
		`\\%`: "%",
		`\%`:  "%",
		`\\_`: "_",
		`\_`:  "_",
		`{`:   "",
		`}`:   "",
	}
	for old, next := range replacements {
		value = strings.ReplaceAll(value, old, next)
	}
	value = strings.ReplaceAll(value, "\n", " ")
	value = regexp.MustCompile(`\s+`).ReplaceAllString(value, " ")
	return cleanPublicationText(value)
}

func cleanPublicationText(value string) string {
	value = html.UnescapeString(strings.TrimSpace(value))
	value = regexp.MustCompile(`(?is)<[^>]+>`).ReplaceAllString(value, "")
	value = regexp.MustCompile(`\s+`).ReplaceAllString(value, " ")
	return strings.TrimSpace(value)
}

func normalizeBibAuthors(value string) string {
	if value == "" {
		return ""
	}
	parts := regexp.MustCompile(`\s+and\s+`).Split(value, -1)
	for index, author := range parts {
		parts[index] = strings.TrimSpace(author)
	}
	return strings.Join(parts, ", ")
}

func mergePublicationInput(base models.PublicationInput, fetched models.PublicationInput) models.PublicationInput {
	if clean(base.Title) == "" {
		base.Title = fetched.Title
	}
	if clean(base.Abstract) == "" {
		base.Abstract = fetched.Abstract
	}
	if base.Year == 0 {
		base.Year = fetched.Year
	}
	if clean(base.Journal) == "" {
		base.Journal = fetched.Journal
	}
	if clean(base.Conference) == "" {
		base.Conference = fetched.Conference
	}
	if clean(base.Publisher) == "" {
		base.Publisher = fetched.Publisher
	}
	if clean(base.DOI) == "" {
		base.DOI = fetched.DOI
	}
	if clean(base.URL) == "" {
		base.URL = fetched.URL
	}
	if clean(base.Authors) == "" {
		base.Authors = fetched.Authors
	}
	if clean(base.Keywords) == "" {
		base.Keywords = fetched.Keywords
	}
	if clean(base.Source) == "" {
		base.Source = fetched.Source
	}
	if clean(base.ReadStatus) == "" {
		base.ReadStatus = fetched.ReadStatus
	}
	return base
}

func (s *Store) GetPublicationRow(id string) (models.Publication, error) {
	publications, err := s.listPublications("WHERE p.id = ? GROUP BY p.id", id)
	if err != nil {
		return models.Publication{}, err
	}
	if len(publications) == 0 {
		return models.Publication{}, sql.ErrNoRows
	}
	return publications[0], nil
}

func (s *Store) BuildPaperAIPrompt(input models.BuildPaperAIPromptInput) (models.PromptResult, error) {
	publicationID := clean(input.PublicationID)
	if publicationID == "" {
		return models.PromptResult{}, errors.New("paper id is required")
	}
	paper, err := s.GetPublicationRow(publicationID)
	if err != nil {
		return models.PromptResult{}, err
	}
	folderID := valueOr(input.FolderID, input.ApplicationID)
	if folderID == "" {
		folderID = s.firstFolderForPublication(publicationID)
	}

	contextLines := []string{}
	if folderID != "" {
		if folder, err := s.GetApplicationFolderRow(folderID); err == nil {
			contextLines = append(contextLines,
				"- country: "+valueOr(folder.CountryName, "unknown"),
				"- university: "+valueOr(folder.UniversityName, "unknown"),
				"- programme: "+valueOr(folder.ProgrammeName, valueOr(folder.ProgramName, folder.Title)),
				"- degreeLevel: "+valueOr(folder.ProgrammeDegreeLevel, "unknown"),
				"- researchTopic: "+valueOr(folder.ResearchTopic, "unknown"),
				"- applicationStyle: "+valueOr(folder.ApplicationStyle, "unknown"),
				"- fundingStatus: "+valueOr(folder.FundingStatus, "unknown"),
				"- scholarship: "+valueOr(folder.ScholarshipName, "none recorded"),
				"- scholarshipFundingType: "+valueOr(folder.ScholarshipFundingType, "unknown"),
				"- deadline: "+valueOr(folder.Deadline, "unknown"),
			)
		}
	}
	if len(contextLines) == 0 {
		contextLines = append(contextLines, "- No linked application/programme context was found.")
	}

	professorLines := []string{}
	for _, professor := range paper.Professors {
		professorLines = append(professorLines, "- "+professor.FullName+" ("+valueOr(professor.UniversityName, "unknown university")+")")
	}
	if len(professorLines) == 0 {
		professorLines = append(professorLines, "- No linked professor recorded.")
	}

	pdfInstruction := "- No PDF is recorded. Use only the metadata below unless the user pastes the paper separately."
	if clean(paper.PDFFilePath) != "" {
		pdfInstruction = "- A PDF is recorded for this paper. If the user pastes/uploads it in ChatGPT, use the PDF as the primary source."
	}

	prompt := strings.TrimSpace(fmt.Sprintf(`You are helping me fill structured Paper data for my private PhD application command center.

Purpose:
I am reading/analyzing this paper because I am applying for a PhD scholarship/programme and need to understand whether the paper is useful for supervisor fit, research direction, and outreach email preparation.

Known paper metadata:
- title: %s
- authors: %s
- year: %d
- journal: %s
- doi: %s
- url: %s
- keywords: %s
- currentReadStatus: %s
- currentRelevanceScore: %d

Application/programme context:
%s

Linked professor context:
%s

PDF context:
%s

Additional user instructions:
%s

Rules:
- Return strictly valid JSON only.
- Do not include markdown.
- Do not include explanations.
- Do not include comments.
- Do not invent missing data.
- Use null when information is unknown.
- Keep the exact JSON keys shown in the schema.
- Use official or clearly reliable source URLs where URL fields are requested.
- Fill "whyRelevant" based on the PhD programme/scholarship context above, not only on the paper abstract.

Return one JSON object matching this schema/example:
{
  "title": "",
  "authors": "",
  "year": 0,
  "journal": "",
  "doi": null,
  "url": "",
  "abstract": "",
  "keywords": "",
  "relevanceScore": 0,
  "readStatus": "To read",
  "mainIdea": "",
  "whyRelevant": "",
  "methodsData": "",
  "researchGap": "",
  "userNotes": "",
  "sources": []
}`, cleanPublicationText(paper.Title), paper.Authors, paper.Year, cleanPublicationText(paper.Journal), paper.DOI, paper.URL, paper.Keywords, valueOr(paper.ReadStatus, "To read"), paper.RelevanceScore, strings.Join(contextLines, "\n"), strings.Join(professorLines, "\n"), pdfInstruction, valueOr(input.ExtraInstructions, "(none)")))

	encodedLength := len(url.QueryEscape(prompt))
	return models.PromptResult{
		Prompt:            prompt,
		EncodedLength:     encodedLength,
		HasAttachments:    clean(paper.PDFFilePath) != "",
		AttachmentSummary: valueOr(paper.PDFFilePath, "No paper PDF recorded."),
	}, nil
}

func (s *Store) firstFolderForPublication(publicationID string) string {
	var folderID string
	_ = s.database.Conn.QueryRow(`
SELECT folder_id FROM (
  SELECT fp.folder_id, 1 AS priority
  FROM folder_publications fp
  WHERE fp.publication_id = ? AND coalesce(fp.folder_id, '') <> ''

  UNION ALL

  SELECT pp.folder_id, 2 AS priority
  FROM professor_publications pp
  WHERE pp.publication_id = ? AND coalesce(pp.folder_id, '') <> ''
)
ORDER BY priority
LIMIT 1
`, publicationID, publicationID).Scan(&folderID)
	return folderID
}

func (s *Store) ValidateAIPaperJSON(raw string) (models.ValidatedPaperAIResult, error) {
	raw = clean(raw)
	if raw == "" {
		return models.ValidatedPaperAIResult{}, errors.New("paste ChatGPT JSON first")
	}
	if strings.HasPrefix(raw, "```") {
		raw = strings.TrimPrefix(raw, "```json")
		raw = strings.TrimPrefix(raw, "```")
		raw = strings.TrimSuffix(raw, "```")
		raw = clean(raw)
	}

	var parsed map[string]any
	if err := json.Unmarshal([]byte(raw), &parsed); err != nil {
		return models.ValidatedPaperAIResult{}, fmt.Errorf("invalid JSON: %w", err)
	}
	normalized := normalizePaperAIRecord(parsed)
	result := models.ValidatedPaperAIResult{
		Paper: models.PublicationInput{
			Title:          paperAIString(normalized, "title"),
			Authors:        paperAIString(normalized, "authors"),
			Journal:        paperAIString(normalized, "journal"),
			DOI:            normalizeDOI(paperAIString(normalized, "doi")),
			URL:            paperAIString(normalized, "url"),
			Abstract:       paperAIString(normalized, "abstract"),
			Keywords:       paperAIString(normalized, "keywords"),
			ReadStatus:     valueOr(paperAIString(normalized, "readStatus"), "To read"),
			UserNotes:      paperAIString(normalized, "userNotes"),
			MainIdea:       paperAIString(normalized, "mainIdea"),
			WhyRelevant:    paperAIString(normalized, "whyRelevant"),
			MethodsData:    paperAIString(normalized, "methodsData"),
			ResearchGap:    paperAIString(normalized, "researchGap"),
			RelevanceScore: paperAIInt(normalized, "relevanceScore"),
			Year:           paperAIInt(normalized, "year"),
		},
		Sources: paperAISources(normalized["sources"]),
	}
	if result.Paper.Title != "" {
		result.Paper.Title = cleanPublicationText(result.Paper.Title)
	}
	return result, nil
}

func normalizePaperAIRecord(record map[string]any) map[string]any {
	normalized := map[string]any{}
	for key, value := range record {
		normalized[toCamelPaperKey(key)] = value
	}
	for _, key := range []string{"paper", "publication", "record"} {
		if nested, ok := normalized[key].(map[string]any); ok {
			for nestedKey, value := range normalizePaperAIRecord(nested) {
				if _, exists := normalized[nestedKey]; !exists {
					normalized[nestedKey] = value
				}
			}
		}
	}
	return normalized
}

func toCamelPaperKey(key string) string {
	key = strings.TrimSpace(key)
	for {
		index := strings.Index(key, "_")
		if index < 0 || index+1 >= len(key) {
			return key
		}
		key = key[:index] + strings.ToUpper(key[index+1:index+2]) + key[index+2:]
	}
}

func paperAIString(record map[string]any, key string) string {
	value, ok := record[key]
	if !ok || value == nil {
		return ""
	}
	switch typed := value.(type) {
	case string:
		return cleanPublicationText(typed)
	case float64:
		if typed == float64(int(typed)) {
			return fmt.Sprintf("%d", int(typed))
		}
		return fmt.Sprintf("%g", typed)
	case []any:
		parts := []string{}
		for _, item := range typed {
			if item == nil {
				continue
			}
			parts = append(parts, cleanPublicationText(fmt.Sprint(item)))
		}
		return strings.Join(parts, ", ")
	default:
		return cleanPublicationText(fmt.Sprint(typed))
	}
}

func paperAIInt(record map[string]any, key string) int {
	value, ok := record[key]
	if !ok || value == nil {
		return 0
	}
	switch typed := value.(type) {
	case float64:
		return int(typed)
	case int:
		return typed
	case string:
		var number int
		if _, err := fmt.Sscanf(typed, "%d", &number); err == nil {
			return number
		}
	}
	return 0
}

func paperAISources(value any) []models.SourceEvidenceInput {
	items, ok := value.([]any)
	if !ok {
		return []models.SourceEvidenceInput{}
	}
	sources := []models.SourceEvidenceInput{}
	for _, item := range items {
		source := models.SourceEvidenceInput{}
		if text, ok := item.(string); ok {
			if strings.HasPrefix(text, "http://") || strings.HasPrefix(text, "https://") {
				source.SourceURL = text
			} else {
				source.QuoteOrSummary = cleanPublicationText(text)
			}
		}
		if record, ok := item.(map[string]any); ok {
			source.SourceURL = firstPaperAIString(record, "url", "sourceUrl", "source_url")
			source.SourceName = firstPaperAIString(record, "sourceName", "source_name", "name", "title")
			source.Field = firstPaperAIString(record, "field", "key")
			source.QuoteOrSummary = firstPaperAIString(record, "quoteOrSummary", "quote_or_summary", "summary", "quote", "evidence")
			source.Notes = firstPaperAIString(record, "notes", "note")
			source.Confidence = paperAIInt(normalizePaperAIRecord(record), "confidence")
		}
		if source.SourceURL == "" && source.QuoteOrSummary == "" && source.SourceName == "" {
			continue
		}
		sources = append(sources, source)
	}
	return sources
}

func firstPaperAIString(record map[string]any, keys ...string) string {
	normalized := normalizePaperAIRecord(record)
	for _, key := range keys {
		if value := paperAIString(normalized, toCamelPaperKey(key)); value != "" {
			return value
		}
	}
	return ""
}

func (s *Store) SavePublicationSourceRecords(publicationID string, sources []models.SourceEvidenceInput) error {
	publicationID = clean(publicationID)
	if publicationID == "" {
		return errors.New("paper id is required")
	}
	stamp := now()
	if _, err := s.database.Conn.Exec("DELETE FROM source_records WHERE entity_type = 'publication' AND entity_id = ? AND source_type = 'ai_paper_json'", publicationID); err != nil {
		return err
	}
	for _, source := range sources {
		sourceURL := clean(source.SourceURL)
		sourceName := clean(source.SourceName)
		field := clean(source.Field)
		summary := clean(source.QuoteOrSummary)
		notes := clean(source.Notes)
		if sourceURL == "" && sourceName == "" && summary == "" && notes == "" {
			continue
		}
		_, err := s.database.Conn.Exec(`
INSERT INTO source_records(
  id, entity_type, entity_id, source_type, source_url, captured_text, confidence, verified_status,
  created_at, updated_at, source_name, imported_at, fields_found, confidence_score, notes
) VALUES (?, 'publication', ?, 'ai_paper_json', ?, ?, ?, 'unverified', ?, ?, ?, ?, ?, ?, ?)
`, newID(), publicationID, nullable(sourceURL), nullable(summary), source.Confidence, stamp, stamp, nullable(sourceName), stamp, nullable(field), source.Confidence, nullable(notes))
		if err != nil {
			return err
		}
	}
	return nil
}

func (s *Store) CreatePublication(input models.PublicationInput) (models.Publication, error) {
	if normalized := normalizeDOI(input.DOI); normalized != "" {
		input.DOI = normalized
	}
	title := cleanPublicationText(input.Title)
	if title == "" {
		return models.Publication{}, errors.New("paper title is required")
	}
	id := ""
	if clean(input.DOI) != "" {
		_ = s.database.Conn.QueryRow("SELECT id FROM publications WHERE lower(doi) = lower(?)", input.DOI).Scan(&id)
	}
	stamp := now()
	if id == "" {
		id = newID()
		_, err := s.database.Conn.Exec(`
INSERT INTO publications(
  id, title, abstract, year, journal, conference, publisher, doi, url, citation_count,
  authors_json, keywords_json, source, pdf_file_path, notes, main_idea, why_relevant, methods_data,
  email_mention, research_gap, created_at, updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`, id, title, nullable(input.Abstract), input.Year, nullable(input.Journal), nullable(input.Conference), nullable(input.Publisher),
			nullable(input.DOI), nullable(input.URL), input.CitationCount, nullable(input.Authors), nullable(input.Keywords), nullable(input.Source),
			nullable(input.PDFFilePath), nullable(input.UserNotes), nullable(input.MainIdea), nullable(input.WhyRelevant), nullable(input.MethodsData),
			nullable(input.EmailMention), nullable(input.ResearchGap), stamp, stamp)
		if err != nil {
			return models.Publication{}, err
		}
	} else {
		_, err := s.database.Conn.Exec(`
UPDATE publications SET title = ?, abstract = ?, year = ?, journal = ?, conference = ?, publisher = ?, url = ?,
  citation_count = ?, authors_json = ?, keywords_json = ?, source = ?, pdf_file_path = ?, notes = ?,
  main_idea = ?, why_relevant = ?, methods_data = ?, email_mention = ?, research_gap = ?, updated_at = ?
WHERE id = ?
`, title, nullable(input.Abstract), input.Year, nullable(input.Journal), nullable(input.Conference), nullable(input.Publisher),
			nullable(input.URL), input.CitationCount, nullable(input.Authors), nullable(input.Keywords), nullable(input.Source), nullable(input.PDFFilePath),
			nullable(input.UserNotes), nullable(input.MainIdea), nullable(input.WhyRelevant), nullable(input.MethodsData),
			nullable(input.EmailMention), nullable(input.ResearchGap), stamp, id)
		if err != nil {
			return models.Publication{}, err
		}
	}
	if clean(input.FolderID) != "" {
		_, _ = s.database.Conn.Exec(`
INSERT INTO folder_publications(id, folder_id, publication_id, relevance_score, read_status, use_in_email, user_notes, created_at, updated_at)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`, newID(), input.FolderID, id, input.RelevanceScore, valueOr(input.ReadStatus, "To read"), boolInt(input.UseInEmail), nullable(input.UserNotes), stamp, stamp)
		_ = s.insertTimeline("publication", id, input.FolderID, "created", "Paper added", title)
		_ = s.ensureGeneratedTask(models.TaskInput{
			Title:           "Read and summarize paper",
			FolderID:        input.FolderID,
			ProfessorID:     input.ProfessorID,
			RelatedPaperID:  id,
			Priority:        "High",
			ActionType:      "Read paper",
			ActionKey:       "read_summarize_paper",
			GeneratedByRule: "paper_added",
		}, "paper_added")
	}
	for _, professorID := range publicationProfessorIDs(input) {
		if err := s.linkPublicationToProfessor(id, professorID, input); err != nil {
			return models.Publication{}, err
		}
	}
	s.upsertSearch("publication", id, title, input.Abstract+" "+input.Authors+" "+input.Keywords+" "+input.UserNotes+" "+input.MainIdea+" "+input.WhyRelevant+" "+input.MethodsData+" "+input.EmailMention+" "+input.ResearchGap)
	_ = s.completePaperReviewTasksIfDone(id, input.ReadStatus)
	if clean(input.FolderID) != "" {
		_ = s.maybeCreateDraftEmailTask(input.FolderID, input.ProfessorID, id, input)
		_ = s.refreshOpportunityWorkflow(input.FolderID)
	}
	return s.GetPublicationRow(id)
}

func (s *Store) UpdatePublication(id string, input models.PublicationInput) (models.Publication, error) {
	id = clean(id)
	if id == "" {
		return models.Publication{}, errors.New("paper id is required")
	}
	if normalized := normalizeDOI(input.DOI); normalized != "" {
		input.DOI = normalized
	}
	existing, err := s.GetPublicationRow(id)
	if err != nil {
		return models.Publication{}, err
	}
	title := cleanPublicationText(valueOr(input.Title, existing.Title))
	stamp := now()
	_, err = s.database.Conn.Exec(`
UPDATE publications SET title = ?, abstract = ?, year = ?, journal = ?, conference = ?, publisher = ?, doi = ?, url = ?,
  citation_count = ?, authors_json = ?, keywords_json = ?, source = ?, pdf_file_path = ?, notes = ?,
  main_idea = ?, why_relevant = ?, methods_data = ?, email_mention = ?, research_gap = ?, updated_at = ?
WHERE id = ?
`, title, nullable(input.Abstract), input.Year, nullable(input.Journal), nullable(input.Conference), nullable(input.Publisher),
		nullable(input.DOI), nullable(input.URL), input.CitationCount, nullable(input.Authors), nullable(input.Keywords),
		nullable(input.Source), nullable(input.PDFFilePath), nullable(input.UserNotes), nullable(input.MainIdea), nullable(input.WhyRelevant),
		nullable(input.MethodsData), nullable(input.EmailMention), nullable(input.ResearchGap), stamp, id)
	if err != nil {
		return models.Publication{}, err
	}
	relationScore := input.RelevanceScore
	if relationScore == 0 {
		relationScore = existing.RelevanceScore
	}
	relationStatus := valueOr(input.ReadStatus, existing.ReadStatus)
	_, _ = s.database.Conn.Exec(`
UPDATE professor_publications
SET relevance_score = ?, read_status = ?, use_in_email = ?, user_notes = ?, updated_at = ?
WHERE publication_id = ?
`, relationScore, valueOr(relationStatus, "To read"), boolInt(input.UseInEmail), nullable(input.UserNotes), stamp, id)
	_, _ = s.database.Conn.Exec(`
UPDATE folder_publications
SET relevance_score = ?, read_status = ?, use_in_email = ?, user_notes = ?, updated_at = ?
WHERE publication_id = ?
`, relationScore, valueOr(relationStatus, "To read"), boolInt(input.UseInEmail), nullable(input.UserNotes), stamp, id)
	if input.ProfessorIDs != nil || clean(input.ProfessorID) != "" {
		if _, err := s.database.Conn.Exec("DELETE FROM professor_publications WHERE publication_id = ?", id); err != nil {
			return models.Publication{}, err
		}
		for _, professorID := range publicationProfessorIDs(input) {
			if err := s.linkPublicationToProfessor(id, professorID, input); err != nil {
				return models.Publication{}, err
			}
		}
	}
	s.upsertSearch("publication", id, title, input.Abstract+" "+input.Authors+" "+input.Keywords+" "+input.UserNotes+" "+input.MainIdea+" "+input.WhyRelevant+" "+input.MethodsData+" "+input.EmailMention+" "+input.ResearchGap)
	_ = s.completePaperReviewTasksIfDone(id, relationStatus)
	if clean(input.FolderID) != "" {
		_ = s.maybeCreateDraftEmailTask(input.FolderID, input.ProfessorID, id, input)
		_ = s.refreshOpportunityWorkflow(input.FolderID)
	}
	_ = s.applyPublicationWorkflowUpdates(id, input)
	return s.GetPublicationRow(id)
}

func (s *Store) completePaperReviewTasksIfDone(publicationID string, readStatus string) error {
	status := strings.ToLower(clean(readStatus))
	if status != "summarized" && status != "reviewed" && status != "read" {
		return nil
	}
	stamp := now()
	_, err := s.database.Conn.Exec(`
UPDATE tasks
SET status = 'done', completed_at = ?, updated_at = ?
WHERE related_paper_id = ?
  AND coalesce(action_key, '') = 'read_summarize_paper'
  AND lower(coalesce(status, '')) NOT IN ('done', 'completed', 'cancelled')
`, stamp, stamp, publicationID)
	return err
}

func (s *Store) applyPublicationWorkflowUpdates(publicationID string, input models.PublicationInput) error {
	if clean(publicationID) == "" {
		return nil
	}
	rows, err := s.database.Conn.Query(`
SELECT coalesce(pp.folder_id, ''), pp.professor_id
FROM professor_publications pp
WHERE pp.publication_id = ? AND coalesce(pp.folder_id, '') <> ''

UNION

SELECT fp.folder_id, coalesce(af.primary_professor_id, '')
FROM folder_publications fp
JOIN application_folders af ON af.id = fp.folder_id
WHERE fp.publication_id = ?
`, publicationID, publicationID)
	if err != nil {
		return err
	}
	defer rows.Close()
	folders := map[string]bool{}
	for rows.Next() {
		var folderID, professorID string
		if err := rows.Scan(&folderID, &professorID); err != nil {
			return err
		}
		if clean(folderID) == "" {
			continue
		}
		folders[folderID] = true
		_ = s.maybeCreateDraftEmailTask(folderID, professorID, publicationID, input)
	}
	if err := rows.Err(); err != nil {
		return err
	}
	for folderID := range folders {
		_ = s.refreshOpportunityWorkflow(folderID)
	}
	return nil
}

func (s *Store) maybeCreateDraftEmailTask(folderID string, professorID string, publicationID string, input models.PublicationInput) error {
	status := strings.ToLower(clean(input.ReadStatus))
	if status != "summarized" && status != "reviewed" && status != "read" {
		return nil
	}
	return s.ensureGeneratedTask(models.TaskInput{
		Title:           "Draft first email to professor",
		FolderID:        folderID,
		ProfessorID:     professorID,
		RelatedPaperID:  publicationID,
		Priority:        "High",
		ActionType:      "Draft email",
		ActionKey:       "draft_first_email",
		GeneratedByRule: "paper_reviewed",
	}, "paper_reviewed")
}

func publicationProfessorIDs(input models.PublicationInput) []string {
	seen := map[string]bool{}
	ids := []string{}
	for _, id := range append(input.ProfessorIDs, input.ProfessorID) {
		id = clean(id)
		if id == "" || seen[id] {
			continue
		}
		seen[id] = true
		ids = append(ids, id)
	}
	return ids
}

func (s *Store) linkPublicationToProfessor(publicationID string, professorID string, input models.PublicationInput) error {
	publicationID = clean(publicationID)
	professorID = clean(professorID)
	if publicationID == "" || professorID == "" {
		return nil
	}
	stamp := now()
	if count(s.database.Conn, "SELECT COUNT(*) FROM professor_publications WHERE professor_id = ? AND publication_id = ?", professorID, publicationID) > 0 {
		_, err := s.database.Conn.Exec(`
UPDATE professor_publications
SET relevance_score = ?, read_status = ?, use_in_email = ?, folder_id = ?, user_notes = ?, updated_at = ?
WHERE professor_id = ? AND publication_id = ?
`, input.RelevanceScore, valueOr(input.ReadStatus, "To read"), boolInt(input.UseInEmail), nullable(input.FolderID), nullable(input.UserNotes), stamp, professorID, publicationID)
		return err
	}
	_, err := s.database.Conn.Exec(`
INSERT INTO professor_publications(id, professor_id, publication_id, relevance_score, read_status, use_in_email, folder_id, user_notes, created_at, updated_at)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`, newID(), professorID, publicationID, input.RelevanceScore, valueOr(input.ReadStatus, "To read"), boolInt(input.UseInEmail), nullable(input.FolderID), nullable(input.UserNotes), stamp, stamp)
	return err
}

func (s *Store) syncProfessorPublications(professorID string, publications []models.PublicationInput) error {
	professorID = clean(professorID)
	if professorID == "" || len(publications) == 0 {
		return nil
	}
	for _, publication := range publications {
		if clean(publication.Title) == "" && clean(publication.DOI) != "" {
			if fetched, err := s.FetchPublicationMetadata(publication.DOI); err == nil {
				publication = mergePublicationInput(publication, fetched)
			}
		}
		if clean(publication.Title) == "" {
			continue
		}
		publication.ProfessorID = professorID
		publication.ProfessorIDs = append(publication.ProfessorIDs, professorID)
		if publication.ReadStatus == "" {
			publication.ReadStatus = "To read"
		}
		if _, err := s.CreatePublication(publication); err != nil {
			return err
		}
	}
	return nil
}

func (s *Store) DeletePublication(id string) error {
	id = clean(id)
	if id == "" {
		return errors.New("publication id is required")
	}
	return s.withTx(func(tx *sql.Tx) error {
		if err := execDeleteStatements(tx, id, []string{
			"DELETE FROM folder_publications WHERE publication_id = ?",
			"DELETE FROM professor_publications WHERE publication_id = ?",
			"DELETE FROM publication_authors WHERE publication_id = ?",
			"DELETE FROM search_index WHERE entity_type = 'publication' AND entity_id = ?",
			"DELETE FROM timeline_events WHERE entity_type = 'publication' AND entity_id = ?",
		}); err != nil {
			return err
		}
		_, err := tx.Exec("DELETE FROM publications WHERE id = ?", id)
		return err
	})
}
