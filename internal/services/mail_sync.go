package services

import (
	"bufio"
	"crypto/tls"
	"errors"
	"fmt"
	"net"
	"net/mail"
	"net/url"
	"regexp"
	"strings"
	"time"

	"phd-command-center/internal/models"
)

func (s *Store) GetMailSyncSettings() (models.MailSyncSettings, error) {
	value := func(key string) string {
		v, _ := s.getSetting(key)
		return v
	}
	port := 993
	if parsed := clean(value("mail_imap_port")); parsed != "" {
		_, _ = fmt.Sscanf(parsed, "%d", &port)
	}
	intervalMinutes := 15
	if parsed := clean(value("mail_sync_interval_minutes")); parsed != "" {
		_, _ = fmt.Sscanf(parsed, "%d", &intervalMinutes)
	}
	if intervalMinutes < 1 {
		intervalMinutes = 15
	}
	if intervalMinutes > 1440 {
		intervalMinutes = 1440
	}
	matchScope := valueOr(value("mail_professor_match_mode"), "known_contacts")
	if matchScope == "professor_email" || matchScope == "folder_primary_professor" {
		matchScope = "known_contacts"
	}
	settings := models.MailSyncSettings{
		Provider:             valueOr(value("mail_provider"), "imap"),
		EmailAddress:         value("mail_email_address"),
		GmailClientID:        value("mail_gmail_client_id"),
		GmailClientSecretSet: clean(value("mail_gmail_client_secret")) != "",
		IMAPHost:             valueOr(value("mail_imap_host"), "imap.gmail.com"),
		IMAPPort:             port,
		IMAPUsername:         value("mail_imap_username"),
		IMAPPasswordSet:      clean(value("mail_imap_password")) != "",
		SyncEnabled:          value("mail_sync_enabled") != "false",
		SyncIntervalMinutes:  intervalMinutes,
		ProfessorMatchMode:   matchScope,
		LastSyncAt:           value("mail_last_sync_at"),
		StatusMessage:        value("mail_status_message"),
	}
	return settings, nil
}

func (s *Store) UpdateMailSyncSettings(input models.MailSyncSettingsInput) (models.MailSyncSettings, error) {
	provider := valueOr(input.Provider, "imap")
	if provider != "gmail_api" && provider != "imap" {
		return models.MailSyncSettings{}, errors.New("provider must be gmail_api or imap")
	}
	emailAddress := clean(input.EmailAddress)
	imapUsername := clean(input.IMAPUsername)
	if emailAddress == "" && strings.Contains(imapUsername, "@") {
		emailAddress = imapUsername
	}
	if imapUsername == "" {
		imapUsername = emailAddress
	}
	matchScope := valueOr(input.ProfessorMatchMode, "known_contacts")
	switch matchScope {
	case "professor_email", "folder_primary_professor":
		matchScope = "known_contacts"
	case "known_contacts", "professors_only", "universities_only":
	default:
		return models.MailSyncSettings{}, errors.New("mail match scope must be known_contacts, professors_only, or universities_only")
	}
	port := input.IMAPPort
	if port == 0 {
		port = 993
	}
	intervalMinutes := input.SyncIntervalMinutes
	if intervalMinutes < 1 {
		intervalMinutes = 15
	}
	if intervalMinutes > 1440 {
		intervalMinutes = 1440
	}
	if err := s.setSetting("mail_provider", provider); err != nil {
		return models.MailSyncSettings{}, err
	}
	if err := s.setSetting("mail_email_address", emailAddress); err != nil {
		return models.MailSyncSettings{}, err
	}
	if err := s.setSetting("mail_gmail_client_id", clean(input.GmailClientID)); err != nil {
		return models.MailSyncSettings{}, err
	}
	if clean(input.GmailClientSecret) != "" {
		if err := s.setSetting("mail_gmail_client_secret", clean(input.GmailClientSecret)); err != nil {
			return models.MailSyncSettings{}, err
		}
	}
	if err := s.setSetting("mail_imap_host", valueOr(input.IMAPHost, "imap.gmail.com")); err != nil {
		return models.MailSyncSettings{}, err
	}
	if err := s.setSetting("mail_imap_port", fmt.Sprintf("%d", port)); err != nil {
		return models.MailSyncSettings{}, err
	}
	if err := s.setSetting("mail_imap_username", imapUsername); err != nil {
		return models.MailSyncSettings{}, err
	}
	if clean(input.IMAPPassword) != "" {
		if err := s.setSetting("mail_imap_password", clean(input.IMAPPassword)); err != nil {
			return models.MailSyncSettings{}, err
		}
	}
	if err := s.setSetting("mail_sync_enabled", fmt.Sprintf("%t", input.SyncEnabled)); err != nil {
		return models.MailSyncSettings{}, err
	}
	if err := s.setSetting("mail_sync_interval_minutes", fmt.Sprintf("%d", intervalMinutes)); err != nil {
		return models.MailSyncSettings{}, err
	}
	if err := s.setSetting("mail_professor_match_mode", matchScope); err != nil {
		return models.MailSyncSettings{}, err
	}
	return s.GetMailSyncSettings()
}

func (s *Store) PullMailNow() (models.MailSyncResult, error) {
	settings, err := s.GetMailSyncSettings()
	if err != nil {
		return models.MailSyncResult{}, err
	}
	matchedProfessors := count(s.database.Conn, "SELECT COUNT(*) FROM professors WHERE coalesce(email, '') <> ''")
	matchedUniversities, _ := s.countUniversityMailTargets()
	matchedFolders := count(s.database.Conn, `
SELECT COUNT(DISTINCT af.id)
FROM application_folders af
LEFT JOIN professors pr ON pr.id = af.primary_professor_id
LEFT JOIN universities u ON u.id = af.university_id
WHERE coalesce(pr.email, '') <> ''
   OR coalesce(u.official_url, '') <> ''
   OR coalesce(u.graduate_research_url, '') <> ''
   OR coalesce(u.scholarship_url, '') <> ''
   OR coalesce(u.application_portal_url, '') <> ''
`)
	stamp := now()
	status := "configuration_checked"
	message := "Mail matching rules are saved. IMAP can pull message bodies from known professor emails, university contacts, and university domains."
	if settings.Provider == "imap" {
		if settings.IMAPHost == "" || settings.IMAPUsername == "" {
			message = "IMAP settings are incomplete. Add host, Gmail address/username, and a Gmail app password before pulling messages."
		} else {
			imported, pullErr := s.pullMailIMAP(settings)
			if pullErr != nil {
				status = "imap_failed"
				message = "IMAP pull failed: " + pullErr.Error()
			} else {
				status = "imap_pulled"
				message = fmt.Sprintf("IMAP pull completed. Imported %d new message(s) with bodies matched by professor email, university contact, or university domain.", imported)
			}
		}
	}
	if settings.Provider == "gmail_api" {
		if settings.GmailClientID == "" {
			message = "Gmail API settings are incomplete. Add a Google OAuth client ID/secret before OAuth sign-in can be wired."
		} else {
			message = "Gmail API OAuth settings are saved. OAuth browser sign-in still needs a Google redirect URI in a networked runtime; IMAP can pull now with a Gmail app password."
		}
	}
	_ = s.setSetting("mail_last_sync_at", stamp)
	_ = s.setSetting("mail_status_message", message)
	return models.MailSyncResult{Status: status, Message: message, MatchedProfessors: matchedProfessors, MatchedUniversities: matchedUniversities, MatchedFolders: matchedFolders, LastSyncAt: stamp}, nil
}

func (s *Store) pullMailIMAP(settings models.MailSyncSettings) (int, error) {
	password, _ := s.getSetting("mail_imap_password")
	if clean(password) == "" {
		return 0, errors.New("IMAP app password is missing")
	}
	host := valueOr(settings.IMAPHost, "imap.gmail.com")
	port := settings.IMAPPort
	if port == 0 {
		port = 993
	}
	address := fmt.Sprintf("%s:%d", host, port)
	conn, err := tls.DialWithDialer(&net.Dialer{Timeout: 20 * time.Second}, "tcp", address, &tls.Config{ServerName: host, MinVersion: tls.VersionTLS12})
	if err != nil {
		return 0, err
	}
	defer conn.Close()
	_ = conn.SetDeadline(time.Now().Add(120 * time.Second))
	client := &simpleIMAP{reader: bufio.NewReader(conn), writer: conn}
	if _, err := client.readLine(); err != nil {
		return 0, err
	}
	if _, _, err := client.command("LOGIN " + imapQuote(settings.IMAPUsername) + " " + imapQuote(password)); err != nil {
		return 0, err
	}
	targets, err := s.mailTargets(settings.ProfessorMatchMode)
	if err != nil {
		return 0, err
	}
	if len(targets) == 0 {
		return 0, errors.New("no professor emails or university domains are available to match")
	}
	accountEmail := valueOr(settings.EmailAddress, settings.IMAPUsername)

	mailboxes := []string{"INBOX", "[Gmail]/Sent Mail"}
	imported := 0
	seenUIDs := map[string]bool{}
	for _, mailbox := range mailboxes {
		selectedMailbox := mailbox
		if _, _, err := client.command("SELECT " + imapQuote(mailbox)); err != nil {
			// Some IMAP servers use different sent folder names; try alternatives
			if mailbox == "[Gmail]/Sent Mail" {
				// Try alternative names used by some IMAP providers
				altNames := []string{"Sent", "INBOX.Sent", "[Gmail]/Sent Items", "Sent Messages", "Sent Items"}
				selected := false
				for _, alt := range altNames {
					if _, _, altErr := client.command("SELECT " + imapQuote(alt)); altErr == nil {
						selected = true
						selectedMailbox = alt
						break
					}
				}
				if !selected {
					continue // skip sent folder if none found
				}
			} else {
				return imported, err
			}
		}
		for _, target := range targets {
			searchValue := target.searchValue()
			if searchValue == "" {
				continue
			}
			for _, field := range []string{"FROM", "TO", "CC"} {
				uids, err := client.search(field, searchValue)
				if err != nil {
					continue // don't fail entire sync for one search error
				}
				for _, uid := range tailStrings(uids, 25) {
					key := selectedMailbox + ":" + target.key() + ":" + uid
					if seenUIDs[key] {
						continue
					}
					seenUIDs[key] = true
					header, err := client.fetchMessage(uid)
					if err != nil {
						continue
					}
					direction := "inbound"
					if containsEmail(header.From, accountEmail) {
						direction = "outbound"
					} else if containsTarget(header.To+" "+header.Cc, target) && !containsTarget(header.From, target) {
						direction = "outbound"
					}
					inserted, err := s.insertSyncedEmail(target, header, direction, selectedMailbox)
					if err != nil {
						return imported, err
					}
					if inserted {
						imported++
					}
				}
			}
		}
	}
	_, _, _ = client.command("LOGOUT")
	return imported, nil
}

type mailTarget struct {
	TargetType          string
	ProfessorID         string
	ProfessorName       string
	Email               string
	Domain              string
	UniversityID        string
	UniversityName      string
	UniversityContactID string
	ContactLabel        string
	ContactType         string
	FolderID            string
}

func (t mailTarget) searchValue() string {
	if clean(t.Email) != "" {
		return clean(t.Email)
	}
	return clean(t.Domain)
}

func (t mailTarget) key() string {
	return strings.Join([]string{t.TargetType, t.ProfessorID, t.UniversityID, t.UniversityContactID, t.FolderID, t.searchValue()}, ":")
}

func (s *Store) mailTargets(matchScope string) ([]mailTarget, error) {
	if matchScope == "" || matchScope == "professor_email" || matchScope == "folder_primary_professor" {
		matchScope = "known_contacts"
	}
	targets := []mailTarget{}
	if matchScope != "universities_only" {
		professorTargets, err := s.professorMailTargets()
		if err != nil {
			return nil, err
		}
		targets = append(targets, professorTargets...)
	}
	if matchScope != "professors_only" {
		universityTargets, err := s.universityMailTargets()
		if err != nil {
			return nil, err
		}
		targets = append(targets, universityTargets...)
	}
	seen := map[string]bool{}
	deduped := []mailTarget{}
	for _, target := range targets {
		key := target.key()
		if target.searchValue() == "" || seen[key] {
			continue
		}
		seen[key] = true
		deduped = append(deduped, target)
	}
	return deduped, nil
}

func (s *Store) professorMailTargets() ([]mailTarget, error) {
	rows, err := s.database.Conn.Query(`
SELECT pr.id, pr.full_name, lower(coalesce(pr.email, '')), coalesce(pr.university_id, ''), coalesce(u.name, ''),
  coalesce((SELECT af.id FROM application_folders af WHERE af.primary_professor_id = pr.id LIMIT 1), '')
FROM professors pr
LEFT JOIN universities u ON u.id = pr.university_id
WHERE coalesce(pr.email, '') <> ''
ORDER BY pr.full_name
`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	targets := []mailTarget{}
	for rows.Next() {
		var target mailTarget
		target.TargetType = "professor_email"
		if err := rows.Scan(&target.ProfessorID, &target.ProfessorName, &target.Email, &target.UniversityID, &target.UniversityName, &target.FolderID); err != nil {
			return nil, err
		}
		targets = append(targets, target)
	}
	return targets, rows.Err()
}

func (s *Store) universityMailTargets() ([]mailTarget, error) {
	rows, err := s.database.Conn.Query(`
SELECT u.id, u.name, coalesce(u.official_url, ''), coalesce(u.graduate_research_url, ''),
  coalesce(u.scholarship_url, ''), coalesce(u.application_portal_url, ''), coalesce(u.notes, ''),
  coalesce((SELECT af.id FROM application_folders af WHERE af.university_id = u.id LIMIT 1), '')
FROM universities u
ORDER BY u.name
`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	targets := []mailTarget{}
	for rows.Next() {
		var id, name, officialURL, graduateURL, scholarshipURL, portalURL, notes, folderID string
		if err := rows.Scan(&id, &name, &officialURL, &graduateURL, &scholarshipURL, &portalURL, &notes, &folderID); err != nil {
			return nil, err
		}
		for _, domain := range domainsFromValues(officialURL, graduateURL, scholarshipURL, portalURL) {
			targets = append(targets, mailTarget{
				TargetType:     "university_domain",
				Domain:         domain,
				UniversityID:   id,
				UniversityName: name,
				FolderID:       folderID,
			})
		}
		for _, email := range extractEmailAddresses(notes) {
			targets = append(targets, mailTarget{
				TargetType:     "university_email",
				Email:          email,
				UniversityID:   id,
				UniversityName: name,
				FolderID:       folderID,
			})
		}
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	contactTargets, err := s.universityContactMailTargets()
	if err != nil {
		return nil, err
	}
	targets = append(targets, contactTargets...)

	professorDomains, err := s.professorEmailDomainTargets()
	if err != nil {
		return nil, err
	}
	targets = append(targets, professorDomains...)
	return dedupeMailTargets(targets), nil
}

func (s *Store) universityContactMailTargets() ([]mailTarget, error) {
	rows, err := s.database.Conn.Query(`
SELECT uc.id, uc.university_id, coalesce(u.name, ''), lower(coalesce(uc.email, '')),
  coalesce(uc.contact_type, ''), coalesce(uc.label, ''),
  coalesce((SELECT af.id FROM application_folders af WHERE af.university_id = uc.university_id LIMIT 1), '')
FROM university_contacts uc
JOIN universities u ON u.id = uc.university_id
WHERE coalesce(uc.email, '') <> ''
ORDER BY u.name, uc.contact_type, uc.label
`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	targets := []mailTarget{}
	for rows.Next() {
		var target mailTarget
		target.TargetType = "university_contact"
		if err := rows.Scan(&target.UniversityContactID, &target.UniversityID, &target.UniversityName, &target.Email, &target.ContactType, &target.ContactLabel, &target.FolderID); err != nil {
			return nil, err
		}
		targets = append(targets, target)
	}
	return targets, rows.Err()
}

func (s *Store) professorEmailDomainTargets() ([]mailTarget, error) {
	rows, err := s.database.Conn.Query(`
SELECT coalesce(pr.university_id, ''), coalesce(u.name, ''), lower(coalesce(pr.email, '')),
  coalesce((SELECT af.id FROM application_folders af WHERE af.university_id = pr.university_id LIMIT 1), '')
FROM professors pr
LEFT JOIN universities u ON u.id = pr.university_id
WHERE coalesce(pr.email, '') <> '' AND coalesce(pr.university_id, '') <> ''
`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	targets := []mailTarget{}
	for rows.Next() {
		var universityID, universityName, email, folderID string
		if err := rows.Scan(&universityID, &universityName, &email, &folderID); err != nil {
			return nil, err
		}
		domain := domainFromEmail(email)
		if !trackableDomain(domain) {
			continue
		}
		targets = append(targets, mailTarget{
			TargetType:     "university_domain",
			Domain:         domain,
			UniversityID:   universityID,
			UniversityName: universityName,
			FolderID:       folderID,
		})
	}
	return targets, rows.Err()
}

func (s *Store) countUniversityMailTargets() (int, error) {
	targets, err := s.universityMailTargets()
	if err != nil {
		return 0, err
	}
	universities := map[string]bool{}
	for _, target := range targets {
		if target.UniversityID != "" {
			universities[target.UniversityID] = true
		}
	}
	return len(universities), nil
}

func dedupeMailTargets(targets []mailTarget) []mailTarget {
	seen := map[string]bool{}
	deduped := []mailTarget{}
	for _, target := range targets {
		key := target.key()
		if target.searchValue() == "" || seen[key] {
			continue
		}
		seen[key] = true
		deduped = append(deduped, target)
	}
	return deduped
}

func domainsFromValues(values ...string) []string {
	seen := map[string]bool{}
	domains := []string{}
	for _, value := range values {
		domain := domainFromURL(value)
		if !trackableDomain(domain) || seen[domain] {
			continue
		}
		seen[domain] = true
		domains = append(domains, domain)
	}
	return domains
}

func domainFromURL(raw string) string {
	value := strings.TrimSpace(strings.ToLower(raw))
	if value == "" {
		return ""
	}
	if strings.HasPrefix(value, "mailto:") {
		return domainFromEmail(strings.TrimPrefix(value, "mailto:"))
	}
	if strings.Contains(value, "@") && !strings.Contains(value, "://") {
		return domainFromEmail(value)
	}
	if !strings.Contains(value, "://") {
		value = "https://" + value
	}
	parsed, err := url.Parse(value)
	if err != nil {
		return ""
	}
	host := strings.Trim(parsed.Hostname(), ".")
	return trimCommonHostPrefix(host)
}

func domainFromEmail(raw string) string {
	value := strings.TrimSpace(strings.ToLower(raw))
	if parsed, err := mail.ParseAddress(value); err == nil {
		value = parsed.Address
	}
	at := strings.LastIndex(value, "@")
	if at < 0 || at == len(value)-1 {
		return ""
	}
	return strings.Trim(value[at+1:], ".")
}

func trimCommonHostPrefix(host string) string {
	host = strings.TrimPrefix(strings.TrimSpace(strings.ToLower(host)), "www.")
	commonPrefixes := map[string]bool{
		"admissions": true, "apply": true, "applications": true, "grad": true,
		"graduate": true, "graduateschool": true, "graduate-school": true,
		"phd": true, "postgraduate": true, "research": true, "study": true,
		"future": true, "future-students": true,
	}
	parts := strings.Split(host, ".")
	if len(parts) > 2 && commonPrefixes[parts[0]] {
		return strings.Join(parts[1:], ".")
	}
	return host
}

func trackableDomain(domain string) bool {
	domain = strings.TrimSpace(strings.ToLower(domain))
	if domain == "" || !strings.Contains(domain, ".") {
		return false
	}
	blocked := map[string]bool{
		"gmail.com": true, "google.com": true, "docs.google.com": true, "facebook.com": true,
		"linkedin.com": true, "researchgate.net": true, "x.com": true, "twitter.com": true,
		"youtube.com": true, "orcid.org": true, "openalex.org": true, "semanticscholar.org": true,
	}
	return !blocked[domain]
}

func extractEmailAddresses(raw string) []string {
	matches := regexp.MustCompile(`(?i)[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}`).FindAllString(raw, -1)
	seen := map[string]bool{}
	emails := []string{}
	for _, match := range matches {
		email := strings.ToLower(clean(match))
		if email == "" || seen[email] {
			continue
		}
		seen[email] = true
		emails = append(emails, email)
	}
	return emails
}

func (s *Store) insertSyncedEmail(target mailTarget, header imapHeader, direction string, mailbox string) (bool, error) {
	providerMessageID := valueOr(header.MessageID, "imap:"+mailbox+":"+header.UID)
	providerThreadID := imapProviderThreadID(header, target, header.Subject)
	externalID := providerMessageID
	if count(s.database.Conn, "SELECT COUNT(*) FROM emails WHERE external_provider = ? AND external_message_id = ?", "imap", externalID) > 0 {
		return false, nil
	}
	threadID := s.findSyncedEmailThread(target, header.Subject, providerThreadID, header)
	id := newID()
	stamp := now()
	messageTime := parseMailTime(header.Date)
	sentAt := ""
	receivedAt := messageTime
	status := "Received"
	if direction == "outbound" {
		status = "Sent"
		sentAt = messageTime
		receivedAt = ""
	}
	subject := valueOr(header.Subject, "(no subject)")
	if threadID == "" {
		threadID = newID()
		if _, err := s.database.Conn.Exec(`
INSERT INTO email_threads(id, folder_id, professor_id, university_contact_id, subject, status, provider_thread_id, mailbox, created_at, updated_at)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`, threadID, nullable(target.FolderID), nullable(target.ProfessorID), nullable(target.UniversityContactID), subject, status, nullable(providerThreadID), nullable(mailbox), stamp, stamp); err != nil {
			return false, err
		}
	} else {
		_, _ = s.database.Conn.Exec(`
UPDATE email_threads
SET status = ?, provider_thread_id = coalesce(nullif(provider_thread_id, ''), ?), mailbox = coalesce(nullif(mailbox, ''), ?),
    university_contact_id = coalesce(nullif(university_contact_id, ''), ?), updated_at = ?
WHERE id = ?
`, status, nullable(providerThreadID), nullable(mailbox), nullable(target.UniversityContactID), stamp, threadID)
	}
	matchNote := "Imported from IMAP by professor email match."
	if target.TargetType == "university_contact" {
		matchNote = "Imported from IMAP by university contact match: " + valueOr(target.ContactLabel, target.searchValue()) + "."
	} else if target.TargetType != "professor_email" {
		matchNote = "Imported from IMAP by university email/domain match: " + target.searchValue() + "."
	}
	_, err := s.database.Conn.Exec(`
INSERT INTO emails(
  id, thread_id, folder_id, professor_id, university_id, university_contact_id, subject, body, snippet, email_type, direction, status,
  sender_email, recipient_emails, cc_emails, sent_at, received_at, replied_at, external_provider, external_message_id,
  provider_thread_id, provider_message_id, in_reply_to, references_header, mailbox, labels, notes, created_at, updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`, id, threadID, nullable(target.FolderID), nullable(target.ProfessorID), nullable(target.UniversityID), nullable(target.UniversityContactID), subject, nullable(header.Body), nullable(header.Snippet), "Synced Gmail", direction, status,
		nullable(primaryEmail(header.From)), nullable(addressListEmails(header.To)), nullable(addressListEmails(header.Cc)),
		nullable(sentAt), nullable(receivedAt), nil, "imap", externalID,
		nullable(providerThreadID), nullable(providerMessageID), nullable(header.InReplyTo), nullable(header.References), nullable(mailbox), nullable(mailbox),
		matchNote, stamp, stamp)
	if err != nil {
		return false, err
	}
	if target.FolderID != "" {
		_ = s.insertTimeline("email", id, target.FolderID, "synced", "Email synced", subject)
	}
	_ = s.applyEmailWorkflow(target.FolderID, target.ProfessorID, threadID, models.EmailInput{
		FolderID:            target.FolderID,
		ProfessorID:         target.ProfessorID,
		UniversityID:        target.UniversityID,
		UniversityContactID: target.UniversityContactID,
		Subject:             subject,
		Body:                header.Body,
		EmailType:           "Synced Gmail",
		Direction:           direction,
		Status:              status,
		SenderEmail:         primaryEmail(header.From),
		RecipientEmails:     addressListEmails(header.To),
		CcEmails:            addressListEmails(header.Cc),
		SentAt:              sentAt,
		ReceivedAt:          receivedAt,
	})
	s.upsertSearch("email", id, subject, header.From+" "+header.To+" "+header.Cc+" "+header.Body+" "+header.Snippet)
	return true, nil
}

func (s *Store) findSyncedEmailThread(target mailTarget, subject string, providerThreadID string, header imapHeader) string {
	for _, candidate := range messageIDCandidates(providerThreadID, header.InReplyTo, header.References) {
		var threadID string
		err := s.database.Conn.QueryRow(`
SELECT coalesce(thread_id, '')
FROM emails
WHERE external_provider = 'imap'
  AND coalesce(thread_id, '') <> ''
  AND (
    coalesce(provider_message_id, '') = ?
    OR coalesce(external_message_id, '') = ?
    OR coalesce(provider_thread_id, '') = ?
  )
ORDER BY created_at DESC
LIMIT 1
`, candidate, candidate, candidate).Scan(&threadID)
		if err == nil && clean(threadID) != "" {
			return threadID
		}
	}
	if clean(providerThreadID) != "" {
		var threadID string
		err := s.database.Conn.QueryRow(`
SELECT id
FROM email_threads
WHERE coalesce(provider_thread_id, '') = ?
ORDER BY updated_at DESC
LIMIT 1
`, providerThreadID).Scan(&threadID)
		if err == nil && clean(threadID) != "" {
			return threadID
		}
	}
	subjectKey := normalizedEmailSubject(subject)
	if subjectKey == "" {
		return ""
	}
	var threadID string
	err := s.database.Conn.QueryRow(`
SELECT et.id
FROM email_threads et
WHERE coalesce(et.folder_id, '') = coalesce(?, '')
  AND coalesce(et.professor_id, '') = coalesce(?, '')
  AND coalesce(et.university_contact_id, '') = coalesce(?, '')
  AND lower(coalesce(et.subject, '')) IN (?, ?, ?)
ORDER BY et.updated_at DESC
LIMIT 1
`, target.FolderID, target.ProfessorID, target.UniversityContactID, strings.ToLower(subject), "re: "+subjectKey, subjectKey).Scan(&threadID)
	if err == nil {
		return threadID
	}
	return ""
}

func imapProviderThreadID(header imapHeader, target mailTarget, subject string) string {
	candidates := messageIDCandidates(header.References, header.InReplyTo, header.MessageID)
	if len(candidates) > 0 {
		return candidates[0]
	}
	subjectKey := normalizedEmailSubject(subject)
	if subjectKey == "" {
		return ""
	}
	return "imap-subject:" + target.key() + ":" + subjectKey
}

func messageIDCandidates(values ...string) []string {
	seen := map[string]bool{}
	candidates := []string{}
	for _, value := range values {
		for _, match := range regexp.MustCompile(`<[^>]+>`).FindAllString(value, -1) {
			match = clean(match)
			if match != "" && !seen[match] {
				seen[match] = true
				candidates = append(candidates, match)
			}
		}
		trimmed := clean(value)
		if trimmed != "" && !strings.Contains(trimmed, " ") && !seen[trimmed] {
			seen[trimmed] = true
			candidates = append(candidates, trimmed)
		}
	}
	return candidates
}

func normalizedEmailSubject(subject string) string {
	value := strings.ToLower(clean(subject))
	for {
		next := strings.TrimSpace(strings.TrimPrefix(value, "re:"))
		next = strings.TrimSpace(strings.TrimPrefix(next, "fw:"))
		next = strings.TrimSpace(strings.TrimPrefix(next, "fwd:"))
		if next == value {
			break
		}
		value = next
	}
	return value
}

func containsEmail(header string, email string) bool {
	email = strings.ToLower(clean(email))
	if email == "" {
		return false
	}
	addresses, err := mail.ParseAddressList(header)
	if err == nil {
		for _, address := range addresses {
			if strings.EqualFold(address.Address, email) {
				return true
			}
		}
	}
	return strings.Contains(strings.ToLower(header), email)
}

func containsTarget(header string, target mailTarget) bool {
	if clean(target.Email) != "" {
		return containsEmail(header, target.Email)
	}
	domain := strings.ToLower(clean(target.Domain))
	if domain == "" {
		return false
	}
	addresses, err := mail.ParseAddressList(header)
	if err == nil {
		for _, address := range addresses {
			addressDomain := domainFromEmail(address.Address)
			if addressDomain == domain || strings.HasSuffix(addressDomain, "."+domain) {
				return true
			}
		}
	}
	return strings.Contains(strings.ToLower(header), domain)
}

func primaryEmail(header string) string {
	addresses, err := mail.ParseAddressList(header)
	if err == nil && len(addresses) > 0 {
		return addresses[0].Address
	}
	return clean(header)
}

func addressListEmails(header string) string {
	addresses, err := mail.ParseAddressList(header)
	if err != nil {
		return clean(header)
	}
	values := []string{}
	for _, address := range addresses {
		values = append(values, address.Address)
	}
	return strings.Join(values, ", ")
}

func parseMailTime(value string) string {
	if parsed, err := mail.ParseDate(value); err == nil {
		return parsed.Format(timeLayout)
	}
	return now()
}

func tailStrings(values []string, max int) []string {
	if max <= 0 || len(values) <= max {
		return values
	}
	return values[len(values)-max:]
}
