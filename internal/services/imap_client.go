package services

import (
	"bufio"
	"bytes"
	"encoding/base64"
	"errors"
	"fmt"
	"html"
	"io"
	"mime"
	"mime/multipart"
	"mime/quotedprintable"
	"net/mail"
	"regexp"
	"strings"
)

type imapHeader struct {
	UID        string
	MessageID  string
	InReplyTo  string
	References string
	From       string
	To         string
	Cc         string
	Subject    string
	Date       string
	Body       string
	Snippet    string
}

type simpleIMAP struct {
	reader *bufio.Reader
	writer io.Writer
	seq    int
}

func (c *simpleIMAP) readLine() (string, error) {
	line, err := c.reader.ReadString('\n')
	if err != nil {
		return "", err
	}
	return strings.TrimRight(line, "\r\n"), nil
}

func (c *simpleIMAP) command(command string) (string, []string, error) {
	c.seq++
	tag := fmt.Sprintf("A%04d", c.seq)
	if _, err := fmt.Fprintf(c.writer, "%s %s\r\n", tag, command); err != nil {
		return "", nil, err
	}
	lines := []string{}
	for {
		line, err := c.readLine()
		if err != nil {
			return "", lines, err
		}
		if strings.HasPrefix(line, tag+" ") {
			if !strings.Contains(strings.ToUpper(line), " OK") {
				return line, lines, errors.New(line)
			}
			return line, lines, nil
		}
		lines = append(lines, line)
	}
}

func (c *simpleIMAP) search(field string, email string) ([]string, error) {
	_, lines, err := c.command("UID SEARCH " + field + " " + imapQuote(email))
	if err != nil {
		return nil, err
	}
	uids := []string{}
	for _, line := range lines {
		upper := strings.ToUpper(line)
		if strings.HasPrefix(upper, "* SEARCH") {
			for _, token := range strings.Fields(line[len("* SEARCH"):]) {
				if clean(token) != "" {
					uids = append(uids, clean(token))
				}
			}
		}
	}
	return uids, nil
}

func (c *simpleIMAP) fetchHeader(uid string) (imapHeader, error) {
	_, lines, err := c.command("UID FETCH " + uid + " (BODY.PEEK[HEADER.FIELDS (FROM TO CC SUBJECT DATE MESSAGE-ID IN-REPLY-TO REFERENCES)])")
	if err != nil {
		return imapHeader{}, err
	}
	headerLines := []string{}
	for _, line := range lines {
		trimmed := strings.TrimSpace(line)
		if strings.Contains(trimmed, ":") || strings.HasPrefix(line, " ") || strings.HasPrefix(line, "\t") {
			headerLines = append(headerLines, line)
		}
	}
	message, err := mail.ReadMessage(strings.NewReader(strings.Join(headerLines, "\r\n") + "\r\n\r\n"))
	if err != nil {
		return imapHeader{UID: uid}, nil
	}
	decode := func(value string) string {
		decoded, err := new(mime.WordDecoder).DecodeHeader(value)
		if err != nil {
			return value
		}
		return decoded
	}
	return imapHeader{
		UID:        uid,
		MessageID:  clean(message.Header.Get("Message-ID")),
		InReplyTo:  clean(message.Header.Get("In-Reply-To")),
		References: clean(message.Header.Get("References")),
		From:       message.Header.Get("From"),
		To:         message.Header.Get("To"),
		Cc:         message.Header.Get("Cc"),
		Subject:    decode(message.Header.Get("Subject")),
		Date:       message.Header.Get("Date"),
	}, nil
}

func (c *simpleIMAP) fetchMessage(uid string) (imapHeader, error) {
	_, lines, err := c.command("UID FETCH " + uid + " (UID BODY.PEEK[])")
	if err != nil {
		return c.fetchHeader(uid)
	}
	raw := extractIMAPMessageLiteral(lines)
	if clean(raw) == "" {
		return c.fetchHeader(uid)
	}
	message, err := mail.ReadMessage(strings.NewReader(raw))
	if err != nil {
		return c.fetchHeader(uid)
	}
	bodyBytes, _ := io.ReadAll(message.Body)
	body := extractBestMessageBody(message.Header, bodyBytes)
	decode := func(value string) string {
		decoded, err := new(mime.WordDecoder).DecodeHeader(value)
		if err != nil {
			return value
		}
		return decoded
	}
	return imapHeader{
		UID:        uid,
		MessageID:  clean(message.Header.Get("Message-ID")),
		InReplyTo:  clean(message.Header.Get("In-Reply-To")),
		References: clean(message.Header.Get("References")),
		From:       message.Header.Get("From"),
		To:         message.Header.Get("To"),
		Cc:         message.Header.Get("Cc"),
		Subject:    decode(message.Header.Get("Subject")),
		Date:       message.Header.Get("Date"),
		Body:       body,
		Snippet:    emailSnippet(body),
	}, nil
}

func extractIMAPMessageLiteral(lines []string) string {
	capturing := false
	rawLines := []string{}
	for _, line := range lines {
		upper := strings.ToUpper(line)
		if !capturing {
			if strings.Contains(upper, "FETCH") && strings.Contains(line, "{") {
				capturing = true
			}
			continue
		}
		trimmed := strings.TrimSpace(line)
		if trimmed == ")" || trimmed == "))" {
			continue
		}
		rawLines = append(rawLines, line)
	}
	for len(rawLines) > 0 {
		last := strings.TrimSpace(rawLines[len(rawLines)-1])
		if last != ")" && last != "))" {
			break
		}
		rawLines = rawLines[:len(rawLines)-1]
	}
	return strings.Join(rawLines, "\r\n")
}

func extractBestMessageBody(header mail.Header, body []byte) string {
	contentType := header.Get("Content-Type")
	mediaType, params, _ := mime.ParseMediaType(contentType)
	if mediaType == "" {
		mediaType = "text/plain"
	}
	mediaType = strings.ToLower(mediaType)
	if strings.HasPrefix(mediaType, "multipart/") {
		boundary := params["boundary"]
		if boundary == "" {
			return ""
		}
		reader := multipart.NewReader(bytes.NewReader(body), boundary)
		plainParts := []string{}
		htmlParts := []string{}
		for {
			part, err := reader.NextPart()
			if err == io.EOF {
				break
			}
			if err != nil {
				break
			}
			if part.FileName() != "" || strings.Contains(strings.ToLower(part.Header.Get("Content-Disposition")), "attachment") {
				_ = part.Close()
				continue
			}
			partBody, _ := io.ReadAll(part)
			partHeader := mail.Header(part.Header)
			partText := extractBestMessageBody(partHeader, partBody)
			partType, _, _ := mime.ParseMediaType(part.Header.Get("Content-Type"))
			partType = strings.ToLower(partType)
			if strings.HasPrefix(partType, "text/html") {
				htmlParts = append(htmlParts, partText)
			} else if partText != "" {
				plainParts = append(plainParts, partText)
			}
			_ = part.Close()
		}
		if len(plainParts) > 0 {
			return normalizeEmailBody(strings.Join(plainParts, "\n\n"))
		}
		return normalizeEmailBody(strings.Join(htmlParts, "\n\n"))
	}

	decoded := decodeTransferEncoding(body, header.Get("Content-Transfer-Encoding"))
	if strings.HasPrefix(mediaType, "text/html") {
		return stripHTMLToText(string(decoded))
	}
	if strings.HasPrefix(mediaType, "text/") || mediaType == "application/octet-stream" {
		return normalizeEmailBody(string(decoded))
	}
	return ""
}

func decodeTransferEncoding(body []byte, encoding string) []byte {
	switch strings.ToLower(strings.TrimSpace(encoding)) {
	case "base64":
		decoded, err := io.ReadAll(base64.NewDecoder(base64.StdEncoding, bytes.NewReader(body)))
		if err == nil {
			return decoded
		}
	case "quoted-printable":
		decoded, err := io.ReadAll(quotedprintable.NewReader(bytes.NewReader(body)))
		if err == nil {
			return decoded
		}
	}
	return body
}

func stripHTMLToText(value string) string {
	value = regexp.MustCompile(`(?is)<(script|style)[^>]*>.*?</(script|style)>`).ReplaceAllString(value, " ")
	value = regexp.MustCompile(`(?i)<br\s*/?>`).ReplaceAllString(value, "\n")
	value = regexp.MustCompile(`(?i)</(p|div|li|tr|h[1-6])>`).ReplaceAllString(value, "\n")
	value = regexp.MustCompile(`(?s)<[^>]+>`).ReplaceAllString(value, " ")
	value = html.UnescapeString(value)
	return normalizeEmailBody(value)
}

func normalizeEmailBody(value string) string {
	value = strings.ReplaceAll(value, "\r\n", "\n")
	value = strings.ReplaceAll(value, "\r", "\n")
	lines := strings.Split(value, "\n")
	for index, line := range lines {
		lines[index] = strings.TrimRight(line, " \t")
	}
	value = strings.Join(lines, "\n")
	value = regexp.MustCompile(`[ \t]{2,}`).ReplaceAllString(value, " ")
	value = regexp.MustCompile(`\n{3,}`).ReplaceAllString(value, "\n\n")
	return strings.TrimSpace(value)
}

func emailSnippet(value string) string {
	words := strings.Fields(value)
	if len(words) == 0 {
		return ""
	}
	snippet := strings.Join(words, " ")
	runes := []rune(snippet)
	if len(runes) > 220 {
		return string(runes[:220]) + "..."
	}
	return snippet
}

func imapQuote(value string) string {
	escaped := strings.ReplaceAll(value, "\\", "\\\\")
	escaped = strings.ReplaceAll(escaped, "\"", "\\\"")
	return "\"" + escaped + "\""
}
