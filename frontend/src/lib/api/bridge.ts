import type {
  AppSettings,
  AppSettingsInput,
  ApplicationFolder,
  ApplicationFolderDetail,
  ApplicationFolderInput,
  BackupResult,
  BuildPaperAIPromptInput,
  DashboardData,
  DocumentVersion,
  DocumentVersionInput,
  AttachmentPackInput,
  AttachmentPackResult,
  BuildAIPromptInput,
  ChatGPTOpenResult,
  ChromeProfile,
  EmailContextResult,
  EmailInput,
  EmailPreviewInput,
  EmailPreviewResult,
  EmailRecord,
  GmailDraftResult,
  Lab,
  LabInput,
  MailSyncResult,
  MailSyncSettings,
  MailSyncSettingsInput,
  Professor,
  ProfessorDetail,
  ProfessorInput,
  OpportunityProfessor,
  OpportunityProfessorInput,
  Program,
  ProgramInput,
  PromptResult,
  PromptTemplate,
  Publication,
  PublicationInput,
  Scholarship,
  ScholarshipInput,
  SearchResult,
  SendEmailResult,
  SaveDraftInput,
  Task,
  TaskInput,
  University,
  UniversityContact,
  UniversityContactInput,
  UniversityInput,
  PrepareEmailContextInput,
  ValidatedEmailDraft,
  VaultHealth,
  SelectedFile,
  SourceEvidenceInput,
  ValidatedPaperAIResult,
} from "../types";

export type WailsApp = {
  GetDashboard?: () => Promise<DashboardData>;
  ListApplications?: () => Promise<ApplicationFolder[]>;
  ListApplicationFolders?: () => Promise<ApplicationFolder[]>;
  GetApplication?: (id: string) => Promise<ApplicationFolderDetail>;
  GetApplicationFolder?: (id: string) => Promise<ApplicationFolderDetail>;
  CreateApplication?: (input: ApplicationFolderInput) => Promise<ApplicationFolder>;
  CreateApplicationFolder?: (input: ApplicationFolderInput) => Promise<ApplicationFolder>;
  UpdateApplication?: (id: string, input: ApplicationFolderInput) => Promise<ApplicationFolder>;
  UpdateApplicationFolder?: (id: string, input: ApplicationFolderInput) => Promise<ApplicationFolder>;
  DeleteApplication?: (id: string) => Promise<void>;
  DeleteApplicationFolder?: (id: string) => Promise<void>;
  ArchiveApplication?: (id: string) => Promise<void>;
  ArchiveApplicationFolder?: (id: string) => Promise<void>;
  ListUniversities?: () => Promise<University[]>;
  ListUniversityContacts?: () => Promise<UniversityContact[]>;
  CreateUniversity?: (input: UniversityInput) => Promise<University>;
  UpdateUniversity?: (id: string, input: UniversityInput) => Promise<University>;
  DeleteUniversity?: (id: string) => Promise<void>;
  CreateUniversityContact?: (input: UniversityContactInput) => Promise<UniversityContact>;
  UpdateUniversityContact?: (id: string, input: UniversityContactInput) => Promise<UniversityContact>;
  DeleteUniversityContact?: (id: string) => Promise<void>;
  ListProfessors?: () => Promise<Professor[]>;
  CreateProfessor?: (input: ProfessorInput) => Promise<Professor>;
  UpdateProfessor?: (id: string, input: ProfessorInput) => Promise<Professor>;
  DeleteProfessor?: (id: string) => Promise<void>;
  LinkProfessorToApplication?: (applicationId: string, professorId: string) => Promise<Professor>;
  LinkProfessorToFolder?: (folderId: string, professorId: string) => Promise<Professor>;
  SelectDocumentFile?: () => Promise<SelectedFile>;
  SelectPaperPDFFile?: () => Promise<SelectedFile>;
  SelectImageFile?: () => Promise<SelectedFile>;
  AddProfessorToApplication?: (applicationId: string, input: ProfessorInput) => Promise<Professor>;
  AddProfessorToFolder?: (folderId: string, input: ProfessorInput) => Promise<Professor>;
  GetProfessor?: (id: string) => Promise<ProfessorDetail>;
  ListPrograms?: () => Promise<Program[]>;
  CreateProgram?: (input: ProgramInput) => Promise<Program>;
  UpdateProgram?: (id: string, input: ProgramInput) => Promise<Program>;
  DeleteProgram?: (id: string) => Promise<void>;
  ListLabs?: () => Promise<Lab[]>;
  CreateLab?: (input: LabInput) => Promise<Lab>;
  UpdateLab?: (id: string, input: LabInput) => Promise<Lab>;
  DeleteLab?: (id: string) => Promise<void>;
  ListScholarships?: () => Promise<Scholarship[]>;
  CreateScholarship?: (input: ScholarshipInput) => Promise<Scholarship>;
  UpdateScholarship?: (id: string, input: ScholarshipInput) => Promise<Scholarship>;
  DeleteScholarship?: (id: string) => Promise<void>;
  ListDocuments?: () => Promise<DocumentVersion[]>;
  ListPublications?: () => Promise<Publication[]>;
  GetPublication?: (id: string) => Promise<Publication>;
  ListEmails?: () => Promise<EmailRecord[]>;
  ListTasks?: () => Promise<Task[]>;
  CreateDocumentVersion?: (input: DocumentVersionInput) => Promise<DocumentVersion>;
  DeleteDocumentVersion?: (id: string) => Promise<void>;
  CreatePublication?: (input: PublicationInput) => Promise<Publication>;
  UpdatePublication?: (id: string, input: PublicationInput) => Promise<Publication>;
  FetchPublicationMetadata?: (identifier: string) => Promise<PublicationInput>;
  BuildPaperAIPrompt?: (input: BuildPaperAIPromptInput) => Promise<PromptResult>;
  ValidateAIPaperJSON?: (raw: string) => Promise<ValidatedPaperAIResult>;
  SavePublicationSourceRecords?: (publicationId: string, sources: SourceEvidenceInput[]) => Promise<void>;
  CopyPublicationPDFToClipboard?: (publicationId: string) => Promise<AttachmentPackResult>;
  DeletePublication?: (id: string) => Promise<void>;
  CreateEmail?: (input: EmailInput) => Promise<EmailRecord>;
  PrepareEmailContext?: (input: PrepareEmailContextInput) => Promise<EmailContextResult>;
  BuildAIPrompt?: (input: BuildAIPromptInput) => Promise<PromptResult>;
  CopyEmailPromptToClipboard?: (prompt: string) => Promise<void>;
  OpenChatGPTWithPrompt?: (prompt: string) => Promise<ChatGPTOpenResult>;
  PrepareAttachmentPack?: (input: AttachmentPackInput) => Promise<AttachmentPackResult>;
  CopyAttachmentsToClipboard?: (input: AttachmentPackInput) => Promise<AttachmentPackResult>;
  ValidateAIEmailJSON?: (raw: string) => Promise<ValidatedEmailDraft>;
  SaveLocalEmailDraft?: (input: SaveDraftInput) => Promise<EmailRecord>;
  SaveGmailDraftIMAP?: (input: SaveDraftInput) => Promise<GmailDraftResult>;
  SendEmailSMTP?: (input: SaveDraftInput) => Promise<SendEmailResult>;
  BuildEmailPreview?: (input: EmailPreviewInput) => Promise<EmailPreviewResult>;
  MarkEmailThreadRead?: (id: string) => Promise<EmailRecord[]>;
  CreateTask?: (input: TaskInput) => Promise<Task>;
  DeleteTask?: (id: string) => Promise<void>;
  UpdateTask?: (id: string, input: TaskInput) => Promise<Task>;
  CompleteTask?: (id: string) => Promise<Task>;
  RescheduleTask?: (id: string, dueDate: string) => Promise<Task>;
  UpdateOutreachStage?: (folderId: string, professorId: string, input: OpportunityProfessorInput) => Promise<OpportunityProfessor>;
  MarkProfessorReply?: (folderId: string, professorId: string, outcome: string) => Promise<OpportunityProfessor>;
  MarkOpportunityPositive?: (folderId: string, professorId: string, notes: string) => Promise<OpportunityProfessor>;
  MarkOpportunityRejected?: (folderId: string, professorId: string, reason: string) => Promise<OpportunityProfessor>;
  OpenPath?: (path: string) => Promise<void>;
  ListPromptTemplates?: () => Promise<PromptTemplate[]>;
  SearchAll?: (query: string) => Promise<SearchResult[]>;
  GetSettings?: () => Promise<AppSettings>;
  UpdateSettings?: (input: AppSettingsInput) => Promise<AppSettings>;
  ListChromeProfiles?: () => Promise<ChromeProfile[]>;
  VerifyVaultHealth?: () => Promise<VaultHealth>;
  BackupDatabase?: () => Promise<BackupResult>;
  GetMailSyncSettings?: () => Promise<MailSyncSettings>;
  UpdateMailSyncSettings?: (input: MailSyncSettingsInput) => Promise<MailSyncSettings>;
  PullMailNow?: () => Promise<MailSyncResult>;
};

declare global {
  interface Window {
    go?: {
      main?: {
        App?: WailsApp;
      };
    };
  }
}

export function bridge(): WailsApp | undefined {
  return window.go?.main?.App;
}
