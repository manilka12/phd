package main

import (
	"context"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"

	wailsruntime "github.com/wailsapp/wails/v2/pkg/runtime"

	"phd-command-center/internal/models"
	"phd-command-center/internal/services"
)

type App struct {
	ctx   context.Context
	store *services.Store
}

func NewApp() *App {
	return &App{}
}

func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
	store, err := services.NewStore()
	if err != nil {
		panic(err)
	}
	a.store = store
}

func (a *App) shutdown(ctx context.Context) {
	if a.store != nil {
		_ = a.store.Close()
	}
}

func (a *App) ensureStore() *services.Store {
	if a.store != nil {
		return a.store
	}
	store, err := services.NewStore()
	if err != nil {
		panic(err)
	}
	a.store = store
	return store
}

func (a *App) GetDashboard() (models.DashboardData, error) {
	return a.ensureStore().GetDashboard()
}

func (a *App) ListApplicationFolders() ([]models.ApplicationFolder, error) {
	return a.ensureStore().ListApplicationFolders()
}

func (a *App) ListApplications() ([]models.Application, error) {
	return a.ensureStore().ListApplications()
}

func (a *App) GetApplicationFolder(id string) (models.ApplicationFolderDetail, error) {
	return a.ensureStore().GetApplicationFolder(id)
}

func (a *App) GetApplication(id string) (models.ApplicationDetail, error) {
	return a.ensureStore().GetApplication(id)
}

func (a *App) CreateApplicationFolder(input models.ApplicationFolderInput) (models.ApplicationFolder, error) {
	return a.ensureStore().CreateApplicationFolder(input)
}

func (a *App) CreateApplication(input models.ApplicationInput) (models.Application, error) {
	return a.ensureStore().CreateApplication(input)
}

func (a *App) UpdateApplicationFolder(id string, input models.ApplicationFolderInput) (models.ApplicationFolder, error) {
	return a.ensureStore().UpdateApplicationFolder(id, input)
}

func (a *App) UpdateApplication(id string, input models.ApplicationInput) (models.Application, error) {
	return a.ensureStore().UpdateApplication(id, input)
}

func (a *App) DeleteApplicationFolder(id string) error {
	return a.ensureStore().DeleteApplicationFolder(id)
}

func (a *App) DeleteApplication(id string) error {
	return a.ensureStore().DeleteApplication(id)
}

func (a *App) ArchiveApplicationFolder(id string) error {
	return a.ensureStore().ArchiveApplicationFolder(id)
}

func (a *App) ArchiveApplication(id string) error {
	return a.ensureStore().ArchiveApplication(id)
}

func (a *App) ListUniversities() ([]models.University, error) {
	return a.ensureStore().ListUniversities()
}

func (a *App) ListUniversityContacts() ([]models.UniversityContact, error) {
	return a.ensureStore().ListUniversityContacts()
}

func (a *App) CreateUniversity(input models.UniversityInput) (models.University, error) {
	return a.ensureStore().CreateUniversity(input)
}

func (a *App) CreateUniversityContact(input models.UniversityContactInput) (models.UniversityContact, error) {
	return a.ensureStore().CreateUniversityContact(input)
}

func (a *App) ListProfessors() ([]models.Professor, error) {
	return a.ensureStore().ListProfessors()
}

func (a *App) GetProfessor(id string) (models.ProfessorDetail, error) {
	return a.ensureStore().GetProfessor(id)
}

func (a *App) CreateProfessor(input models.ProfessorInput) (models.Professor, error) {
	return a.ensureStore().CreateProfessor(input)
}

func (a *App) GetSettings() (models.AppSettings, error) {
	return a.ensureStore().GetSettings()
}

func (a *App) UpdateSettings(input models.AppSettingsInput) (models.AppSettings, error) {
	return a.ensureStore().UpdateSettings(input)
}

func (a *App) ListChromeProfiles() ([]models.ChromeProfile, error) {
	return services.ListChromeProfiles()
}

func (a *App) VerifyVaultHealth() (models.VaultHealth, error) {
	return a.ensureStore().VerifyVaultHealth()
}

func (a *App) BackupDatabase() (models.BackupResult, error) {
	return a.ensureStore().BackupDatabase()
}
func (a *App) ListPrograms() ([]models.Program, error) {
	return a.ensureStore().ListPrograms()
}

func (a *App) ListLabs() ([]models.Lab, error) {
	return a.ensureStore().ListLabs()
}

func (a *App) ListScholarships() ([]models.Scholarship, error) {
	return a.ensureStore().ListScholarships()
}

func (a *App) ListDocuments() ([]models.DocumentVersion, error) {
	return a.ensureStore().ListDocuments()
}

func (a *App) ListPublications() ([]models.Publication, error) {
	return a.ensureStore().ListPublications()
}

func (a *App) ListEmails() ([]models.Email, error) {
	return a.ensureStore().ListEmails()
}

func (a *App) ListTasks() ([]models.Task, error) {
	return a.ensureStore().ListTasks()
}

func (a *App) CreateProgram(input models.ProgramInput) (models.Program, error) {
	return a.ensureStore().CreateProgram(input)
}

func (a *App) UpdateProgram(id string, input models.ProgramInput) (models.Program, error) {
	return a.ensureStore().UpdateProgram(id, input)
}

func (a *App) DeleteProgram(id string) error {
	return a.ensureStore().DeleteProgram(id)
}

func (a *App) CreateLab(input models.LabInput) (models.Lab, error) {
	return a.ensureStore().CreateLab(input)
}

func (a *App) UpdateLab(id string, input models.LabInput) (models.Lab, error) {
	return a.ensureStore().UpdateLab(id, input)
}

func (a *App) DeleteLab(id string) error {
	return a.ensureStore().DeleteLab(id)
}

func (a *App) CreateScholarship(input models.ScholarshipInput) (models.Scholarship, error) {
	return a.ensureStore().CreateScholarship(input)
}

func (a *App) UpdateScholarship(id string, input models.ScholarshipInput) (models.Scholarship, error) {
	return a.ensureStore().UpdateScholarship(id, input)
}

func (a *App) DeleteScholarship(id string) error {
	return a.ensureStore().DeleteScholarship(id)
}

func (a *App) DeleteUniversity(id string) error {
	return a.ensureStore().DeleteUniversity(id)
}

func (a *App) DeleteUniversityContact(id string) error {
	return a.ensureStore().DeleteUniversityContact(id)
}

func (a *App) DeleteProfessor(id string) error {
	return a.ensureStore().DeleteProfessor(id)
}

func (a *App) DeleteDocumentVersion(id string) error {
	return a.ensureStore().DeleteDocumentVersion(id)
}

func (a *App) DeletePublication(id string) error {
	return a.ensureStore().DeletePublication(id)
}

func (a *App) DeleteTask(id string) error {
	return a.ensureStore().DeleteTask(id)
}

func (a *App) UpdateTask(id string, input models.TaskInput) (models.Task, error) {
	return a.ensureStore().UpdateTask(id, input)
}

func (a *App) CompleteTask(id string) (models.Task, error) {
	return a.ensureStore().CompleteTask(id)
}

func (a *App) RescheduleTask(id string, dueDate string) (models.Task, error) {
	return a.ensureStore().RescheduleTask(id, dueDate)
}

func (a *App) GetMailSyncSettings() (models.MailSyncSettings, error) {
	return a.ensureStore().GetMailSyncSettings()
}

func (a *App) UpdateMailSyncSettings(input models.MailSyncSettingsInput) (models.MailSyncSettings, error) {
	return a.ensureStore().UpdateMailSyncSettings(input)
}

func (a *App) PullMailNow() (models.MailSyncResult, error) {
	return a.ensureStore().PullMailNow()
}

func (a *App) ListPromptTemplates() ([]models.PromptTemplate, error) {
	return a.ensureStore().ListPromptTemplates()
}

func (a *App) SearchAll(query string) ([]models.SearchResult, error) {
	return a.ensureStore().SearchAll(query)
}

func (a *App) UpdateUniversity(id string, input models.UniversityInput) (models.University, error) {
	return a.ensureStore().UpdateUniversity(id, input)
}

func (a *App) UpdateUniversityContact(id string, input models.UniversityContactInput) (models.UniversityContact, error) {
	return a.ensureStore().UpdateUniversityContact(id, input)
}

func (a *App) UpdateProfessor(id string, input models.ProfessorInput) (models.Professor, error) {
	return a.ensureStore().UpdateProfessor(id, input)
}

func (a *App) AddProfessorToFolder(folderID string, input models.ProfessorInput) (models.Professor, error) {
	return a.ensureStore().AddProfessorToFolder(folderID, input)
}

func (a *App) AddProfessorToApplication(applicationID string, input models.ProfessorInput) (models.Professor, error) {
	return a.ensureStore().AddProfessorToApplication(applicationID, input)
}

func (a *App) LinkProfessorToFolder(folderID string, professorID string) (models.Professor, error) {
	return a.ensureStore().LinkProfessorToFolder(folderID, professorID)
}

func (a *App) LinkProfessorToApplication(applicationID string, professorID string) (models.Professor, error) {
	return a.ensureStore().LinkProfessorToApplication(applicationID, professorID)
}

func (a *App) UpdateOutreachStage(folderID string, professorID string, input models.OpportunityProfessorInput) (models.OpportunityProfessor, error) {
	return a.ensureStore().UpdateOutreachStage(folderID, professorID, input)
}

func (a *App) MarkProfessorReply(folderID string, professorID string, outcome string) (models.OpportunityProfessor, error) {
	return a.ensureStore().MarkProfessorReply(folderID, professorID, outcome)
}

func (a *App) MarkOpportunityPositive(folderID string, professorID string, notes string) (models.OpportunityProfessor, error) {
	return a.ensureStore().MarkOpportunityPositive(folderID, professorID, notes)
}

func (a *App) MarkOpportunityRejected(folderID string, professorID string, reason string) (models.OpportunityProfessor, error) {
	return a.ensureStore().MarkOpportunityRejected(folderID, professorID, reason)
}

func (a *App) SelectDocumentFile() (models.SelectedFile, error) {
	path, err := wailsruntime.OpenFileDialog(a.ctx, wailsruntime.OpenDialogOptions{
		Title: "Select application document",
		Filters: []wailsruntime.FileFilter{
			{DisplayName: "Documents", Pattern: "*.pdf;*.doc;*.docx;*.rtf;*.odt;*.txt;*.png;*.jpg;*.jpeg"},
			{DisplayName: "All Files", Pattern: "*.*"},
		},
	})
	if err != nil {
		return models.SelectedFile{}, err
	}
	if strings.TrimSpace(path) == "" {
		return models.SelectedFile{}, nil
	}
	name := filepath.Base(path)
	extension := strings.TrimPrefix(strings.ToLower(filepath.Ext(name)), ".")
	return models.SelectedFile{
		Path:      path,
		Name:      name,
		BaseTitle: strings.TrimSuffix(name, filepath.Ext(name)),
		Extension: extension,
		FileType:  extension,
	}, nil
}

func (a *App) SelectPaperPDFFile() (models.SelectedFile, error) {
	path, err := wailsruntime.OpenFileDialog(a.ctx, wailsruntime.OpenDialogOptions{
		Title: "Select paper PDF",
		Filters: []wailsruntime.FileFilter{
			{DisplayName: "PDF Files", Pattern: "*.pdf"},
			{DisplayName: "All Files", Pattern: "*.*"},
		},
	})
	if err != nil {
		return models.SelectedFile{}, err
	}
	if strings.TrimSpace(path) == "" {
		return models.SelectedFile{}, nil
	}
	name := filepath.Base(path)
	extension := strings.TrimPrefix(strings.ToLower(filepath.Ext(name)), ".")
	return models.SelectedFile{
		Path:      path,
		Name:      name,
		BaseTitle: strings.TrimSuffix(name, filepath.Ext(name)),
		Extension: extension,
		FileType:  extension,
	}, nil
}

func (a *App) SelectImageFile() (models.SelectedFile, error) {
	path, err := wailsruntime.OpenFileDialog(a.ctx, wailsruntime.OpenDialogOptions{
		Title: "Select image",
		Filters: []wailsruntime.FileFilter{
			{DisplayName: "Images", Pattern: "*.png;*.jpg;*.jpeg;*.webp;*.gif;*.bmp"},
			{DisplayName: "All Files", Pattern: "*.*"},
		},
	})
	if err != nil {
		return models.SelectedFile{}, err
	}
	if strings.TrimSpace(path) == "" {
		return models.SelectedFile{}, nil
	}
	name := filepath.Base(path)
	extension := strings.TrimPrefix(strings.ToLower(filepath.Ext(name)), ".")
	return models.SelectedFile{
		Path:      path,
		Name:      name,
		BaseTitle: strings.TrimSuffix(name, filepath.Ext(name)),
		Extension: extension,
		FileType:  extension,
	}, nil
}

func (a *App) CreateDocumentVersion(input models.DocumentVersionInput) (models.DocumentVersion, error) {
	return a.ensureStore().CreateDocumentVersion(input)
}

func (a *App) CreatePublication(input models.PublicationInput) (models.Publication, error) {
	return a.ensureStore().CreatePublication(input)
}

func (a *App) GetPublication(id string) (models.Publication, error) {
	return a.ensureStore().GetPublicationRow(id)
}

func (a *App) UpdatePublication(id string, input models.PublicationInput) (models.Publication, error) {
	return a.ensureStore().UpdatePublication(id, input)
}

func (a *App) FetchPublicationMetadata(identifier string) (models.PublicationInput, error) {
	return a.ensureStore().FetchPublicationMetadata(identifier)
}

func (a *App) BuildPaperAIPrompt(input models.BuildPaperAIPromptInput) (models.PromptResult, error) {
	return a.ensureStore().BuildPaperAIPrompt(input)
}

func (a *App) ValidateAIPaperJSON(raw string) (models.ValidatedPaperAIResult, error) {
	return a.ensureStore().ValidateAIPaperJSON(raw)
}

func (a *App) SavePublicationSourceRecords(publicationID string, sources []models.SourceEvidenceInput) error {
	return a.ensureStore().SavePublicationSourceRecords(publicationID, sources)
}

func (a *App) CopyPublicationPDFToClipboard(publicationID string) (models.AttachmentPackResult, error) {
	paper, err := a.ensureStore().GetPublicationRow(publicationID)
	if err != nil {
		return models.AttachmentPackResult{}, err
	}
	path := strings.TrimSpace(paper.PDFFilePath)
	if path == "" {
		return models.AttachmentPackResult{}, nil
	}
	info, err := os.Stat(path)
	if err != nil {
		return models.AttachmentPackResult{}, err
	}
	if info.IsDir() {
		return models.AttachmentPackResult{}, nil
	}
	result := models.AttachmentPackResult{
		FilePaths:          []string{path},
		SelectedFileCount:  1,
		SelectedTotalBytes: info.Size(),
	}
	if err := services.CopyFilesToClipboard([]string{path}); err == nil {
		result.CopiedToClipboard = true
		result.ClipboardMode = "files"
		result.Message = "Paper PDF copied. Go to ChatGPT and paste using Ctrl+V."
		return result, nil
	} else {
		result.CopiedToClipboard = false
		result.ClipboardMode = "paths"
		result.UnsupportedReason = err.Error()
		result.Message = "Paper PDF path copied. If file paste is unavailable, upload or drag the file manually."
		_ = wailsruntime.ClipboardSetText(a.ctx, path)
		return result, nil
	}
}

func (a *App) CreateEmail(input models.EmailInput) (models.Email, error) {
	return a.ensureStore().CreateEmail(input)
}

func (a *App) PrepareEmailContext(input models.PrepareEmailContextInput) (models.EmailContextResult, error) {
	return a.ensureStore().PrepareEmailContext(input)
}

func (a *App) BuildAIPrompt(input models.BuildAIPromptInput) (models.PromptResult, error) {
	return a.ensureStore().BuildAIPrompt(input)
}

func (a *App) CopyEmailPromptToClipboard(prompt string) error {
	return wailsruntime.ClipboardSetText(a.ctx, prompt)
}

func (a *App) OpenChatGPTWithPrompt(prompt string) (models.ChatGPTOpenResult, error) {
	encoded := url.QueryEscape(prompt)
	result := models.ChatGPTOpenResult{EncodedPromptBytes: len(encoded)}
	if len(encoded) <= 6000 {
		result.URL = "https://chatgpt.com/?q=" + encoded
		result.Message = "ChatGPT will open with the prompt loaded. If attachments are selected, return here and copy them."
		a.openChatGPTURL(result.URL)
		return result, nil
	}
	if err := wailsruntime.ClipboardSetText(a.ctx, prompt); err != nil {
		return result, err
	}
	result.URL = "https://chatgpt.com/"
	result.CopiedToClipboard = true
	result.PromptTooLarge = true
	result.Message = "Prompt was too large to load through the browser URL. It has been copied instead. Paste it into ChatGPT using Ctrl+V."
	a.openChatGPTURL(result.URL)
	return result, nil
}

func (a *App) openChatGPTURL(targetURL string) {
	settings, err := a.ensureStore().GetSettings()
	if err == nil && strings.TrimSpace(settings.PreferredChromeProfileDir) != "" {
		if chromePath := services.ChromeExecutablePath(); chromePath != "" {
			args := []string{
				"--profile-directory=" + settings.PreferredChromeProfileDir,
				targetURL,
			}
			if err := exec.Command(chromePath, args...).Start(); err == nil {
				return
			}
		}
	}
	wailsruntime.BrowserOpenURL(a.ctx, targetURL)
}

func (a *App) PrepareAttachmentPack(input models.AttachmentPackInput) (models.AttachmentPackResult, error) {
	return a.ensureStore().PrepareAttachmentPack(input)
}

func (a *App) CopyAttachmentsToClipboard(input models.AttachmentPackInput) (models.AttachmentPackResult, error) {
	result, err := a.ensureStore().PrepareAttachmentPack(input)
	if err != nil {
		return result, err
	}
	clipboardPaths := result.FilePaths
	if result.PackPath != "" {
		clipboardPaths = []string{result.PackPath}
	}
	if err := services.CopyFilesToClipboard(clipboardPaths); err == nil {
		result.CopiedToClipboard = true
		result.ClipboardMode = "files"
		result.Message = "Attachments copied. Go to ChatGPT and paste using Ctrl+V."
		return result, nil
	} else {
		result.CopiedToClipboard = false
		result.ClipboardMode = "paths"
		result.UnsupportedReason = err.Error()
		result.Message = "Attachments are ready, but direct file clipboard is not supported on this system. The folder has been opened. Drag or upload the files manually."
		_ = wailsruntime.ClipboardSetText(a.ctx, strings.Join(clipboardPaths, "\n"))
		if result.TempDir != "" {
			_ = a.OpenPath(result.TempDir)
		}
		return result, nil
	}
}

func (a *App) ValidateAIEmailJSON(raw string) (models.ValidatedEmailDraft, error) {
	return a.ensureStore().ValidateAIEmailJSON(raw)
}

func (a *App) SaveLocalEmailDraft(input models.SaveDraftInput) (models.Email, error) {
	return a.ensureStore().SaveLocalEmailDraft(input)
}

func (a *App) SaveGmailDraftIMAP(input models.SaveGmailDraftInput) (models.GmailDraftResult, error) {
	return a.ensureStore().SaveGmailDraftIMAP(input)
}

func (a *App) SendEmailSMTP(input models.SendEmailInput) (models.SendEmailResult, error) {
	return a.ensureStore().SendEmailSMTP(input)
}

func (a *App) BuildEmailPreview(input models.EmailPreviewInput) (models.EmailPreviewResult, error) {
	return a.ensureStore().BuildEmailPreview(input)
}

func (a *App) MarkEmailThreadRead(id string) ([]models.Email, error) {
	return a.ensureStore().MarkEmailThreadRead(id)
}

func (a *App) CreateTask(input models.TaskInput) (models.Task, error) {
	return a.ensureStore().CreateTask(input)
}

func (a *App) OpenPath(path string) error {
	path = strings.TrimSpace(path)
	if path == "" {
		return nil
	}
	if _, err := os.Stat(path); err != nil {
		return err
	}
	switch runtime.GOOS {
	case "windows":
		return exec.Command("rundll32", "url.dll,FileProtocolHandler", path).Start()
	case "darwin":
		return exec.Command("open", path).Start()
	default:
		return exec.Command("xdg-open", path).Start()
	}
}
