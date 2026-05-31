export type ApplicationFolder = {
  id: string;
  title: string;
  displayTitleOverride?: string;
  nextActionGenerated?: string;
  nextActionManual?: string;
  nextActionSource?: string;
  sourceVerificationStatus?: string;
  countryId: string;
  countryName: string;
  universityId: string;
  universityName: string;
  departmentId: string;
  departmentName: string;
  programId: string;
  programName: string;
  programmeName?: string;
  programmeDegreeLevel?: string;
  programmeUrl?: string;
  programmeApplicationUrl?: string;
  programmeFundingUrl?: string;
  programmeIntake?: string;
  programmeRequirements?: string;
  programmeIeltsRequirement?: string;
  programmeGreRequirement?: string;
  programmeSupervisorRequired?: boolean;
  labId: string;
  labName: string;
  primaryProfessorId: string;
  primaryProfessorName: string;
  scholarshipId: string;
  scholarshipName: string;
  hasScholarship?: boolean;
  scholarshipFundingType?: string;
  scholarshipAmount?: string;
  scholarshipCoverage?: string;
  scholarshipEligibility?: string;
  scholarshipApplicationUrl?: string;
  scholarshipRequiredDocuments?: string;
  scholarshipDeadline?: string;
  researchTopic: string;
  applicationStyle: string;
  fundingStatus: string;
  officialUrl: string;
  priority: string;
  fitScore: number;
  status: string;
  deadline: string;
  nextAction: string;
  vaultPath: string;
  notes: string;
  legacyTitle?: string;
  sourceProgramId?: string;
  sourceScholarshipId?: string;
  createdAt: string;
  updatedAt: string;
};

export type ApplicationFolderInput = {
  title: string;
  displayTitleOverride?: string;
  nextActionManual?: string;
  nextActionSource?: string;
  countryId?: string;
  countryName?: string;
  universityId?: string;
  universityName?: string;
  departmentId?: string;
  programId?: string;
  programName?: string;
  programmeName?: string;
  programmeDegreeLevel?: string;
  programmeUrl?: string;
  programmeApplicationUrl?: string;
  programmeFundingUrl?: string;
  programmeIntake?: string;
  programmeRequirements?: string;
  programmeIeltsRequirement?: string;
  programmeGreRequirement?: string;
  programmeSupervisorRequired?: boolean;
  labId?: string;
  primaryProfessorId?: string;
  professorName?: string;
  scholarshipId?: string;
  scholarshipName?: string;
  hasScholarship?: boolean;
  scholarshipFundingType?: string;
  scholarshipAmount?: string;
  scholarshipCoverage?: string;
  scholarshipEligibility?: string;
  scholarshipApplicationUrl?: string;
  scholarshipRequiredDocuments?: string;
  scholarshipDeadline?: string;
  researchTopic?: string;
  applicationStyle?: string;
  fundingStatus?: string;
  officialUrl?: string;
  priority?: string;
  fitScore?: number;
  status?: string;
  deadline?: string;
  nextAction?: string;
  notes?: string;
  legacyTitle?: string;
  sourceProgramId?: string;
  sourceScholarshipId?: string;
};

export type Application = ApplicationFolder;
export type ApplicationInput = ApplicationFolderInput;

export type ChecklistItem = {
  label: string;
  done: boolean;
};

export type WorkflowAction = {
  key: string;
  label: string;
  state: "available" | "waiting" | "locked" | string;
  reason: string;
  targetType: string;
  targetId: string;
};

export type OpportunityProfessor = {
  id: string;
  folderId: string;
  applicationId?: string;
  folderTitle: string;
  applicationTitle?: string;
  professorId: string;
  professorName: string;
  role: string;
  outreachStage: string;
  latestOutcome: string;
  firstEmailSentAt: string;
  followUp1DueAt: string;
  followUp1SentAt: string;
  followUp2DueAt: string;
  followUp2SentAt: string;
  nextFollowUpDueAt: string;
  replyReceivedAt: string;
  rejectionReason: string;
  positiveNotes: string;
  requestedDocuments: string;
  notes: string;
  emailThreadId: string;
  createdAt: string;
  updatedAt: string;
};

export type OpportunityProfessorInput = Partial<
  Pick<
    OpportunityProfessor,
    | "role"
    | "outreachStage"
    | "latestOutcome"
    | "firstEmailSentAt"
    | "followUp1DueAt"
    | "followUp1SentAt"
    | "followUp2DueAt"
    | "followUp2SentAt"
    | "nextFollowUpDueAt"
    | "replyReceivedAt"
    | "rejectionReason"
    | "positiveNotes"
    | "requestedDocuments"
    | "notes"
    | "emailThreadId"
  >
>;

export type ApplicationFolderDetail = {
  folder: ApplicationFolder;
  application?: ApplicationFolder;
  professors: Professor[];
  documents: DocumentVersion[];
  publications: Publication[];
  emails: EmailRecord[];
  tasks: Task[];
  timeline: TimelineEvent[];
  professorOutreach: OpportunityProfessor[];
  actionRoadmap: WorkflowAction[];
  completenessChecks: ChecklistItem[];
  sourceEvidenceCount: number;
};

export type ApplicationDetail = ApplicationFolderDetail;

export type University = {
  id: string;
  name: string;
  countryId: string;
  countryName: string;
  city: string;
  state: string;
  logoImagePath: string;
  coverImagePath: string;
  officialUrl: string;
  graduateResearchUrl: string;
  scholarshipUrl: string;
  applicationPortalUrl: string;
  applicationStyle: string;
  priority: string;
  status: string;
  vaultPath: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type UniversityContact = {
  id: string;
  universityId: string;
  universityName: string;
  label: string;
  email: string;
  contactType: string;
  notes: string;
  linkedEmailThreadId: string;
  createdAt: string;
  updatedAt: string;
};

export type Professor = {
  id: string;
  fullName: string;
  title: string;
  universityId: string;
  universityName: string;
  departmentId: string;
  departmentName: string;
  email: string;
  phone: string;
  officeLocation: string;
  profilePhotoUrl: string;
  profilePhotoPath: string;
  officialProfileUrl: string;
  biography: string;
  researchInterests: string;
  supervisionStatus: string;
  fundingStatus: string;
  fitScore: number;
  outreachStatus: string;
  vaultPath: string;
  personalNotes: string;
  lastCheckedAt: string;
  createdAt: string;
  updatedAt: string;
};

export type ProfessorLink = {
  id: string;
  professorId: string;
  category: string;
  linkType: string;
  url: string;
  label: string;
  sourceUrl: string;
  verificationStatus: string;
  isPrimary: boolean;
  lastCheckedAt: string;
  createdAt: string;
  updatedAt: string;
};

export type ProfessorLinkInput = {
  category?: string;
  linkType: string;
  url: string;
  label?: string;
  sourceUrl?: string;
  verificationStatus?: string;
  isPrimary?: boolean;
};


export type UniversityInput = {
  name: string;
  countryId?: string;
  countryName?: string;
  city?: string;
  state?: string;
  logoImagePath?: string;
  coverImagePath?: string;
  officialUrl?: string;
  graduateResearchUrl?: string;
  scholarshipUrl?: string;
  applicationPortalUrl?: string;
  applicationStyle?: string;
  priority?: string;
  status?: string;
  notes?: string;
};

export type UniversityContactInput = {
  universityId: string;
  label?: string;
  email: string;
  contactType?: string;
  notes?: string;
  linkedEmailThreadId?: string;
};

export type ProfessorInput = {
  fullName: string;
  existingProfessorId?: string;
  title?: string;
  universityId?: string;
  universityName?: string;
  departmentId?: string;
  email?: string;
  phone?: string;
  officeLocation?: string;
  profilePhotoUrl?: string;
  officialProfileUrl?: string;
  biography?: string;
  researchInterests?: string;
  supervisionStatus?: string;
  fundingStatus?: string;
  fitScore?: number;
  outreachStatus?: string;
  personalNotes?: string;
  links?: ProfessorLinkInput[];
  publications?: PublicationInput[];
};

export type ProfessorDetail = {
  professor: Professor;
  links: ProfessorLink[];
  folders: ApplicationFolder[];
  opportunityOutreach: OpportunityProfessor[];
  papers: Publication[];
  emails: EmailRecord[];
  documents: DocumentVersion[];
  timeline: TimelineEvent[];
};

export type PublicationProfessor = {
  id: string;
  fullName: string;
  universityId: string;
  universityName: string;
};

export type Publication = {
  id: string;
  title: string;
  abstract: string;
  year: number;
  journal: string;
  conference?: string;
  publisher?: string;
  doi: string;
  url: string;
  citationCount: number;
  authors: string;
  keywords: string;
  source: string;
  pdfFilePath: string;
  relevanceScore: number;
  readStatus: string;
  useInEmail: boolean;
  userNotes: string;
  mainIdea: string;
  whyRelevant: string;
  methodsData: string;
  emailMention: string;
  researchGap: string;
  professors?: PublicationProfessor[];
};

export type DocumentVersion = {
  id: string;
  documentId: string;
  documentType: string;
  baseTitle: string;
  versionName: string;
  filePath: string;
  fileHash: string;
  fileType: string;
  countryId: string;
  universityId: string;
  programId: string;
  professorId: string;
  folderId: string;
  applicationId?: string;
  topic: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  lastSentAt: string;
  sentCount: number;
};

export type EmailRecord = {
  id: string;
  threadId: string;
  folderId: string;
  applicationId?: string;
  professorId: string;
  universityId: string;
  universityContactId: string;
  subject: string;
  body: string;
  snippet: string;
  emailType: string;
  direction: string;
  status: string;
  senderEmail: string;
  recipientEmails: string;
  ccEmails: string;
  sentAt: string;
  receivedAt: string;
  repliedAt: string;
  externalProvider: string;
  providerThreadId: string;
  providerMessageId: string;
  inReplyTo: string;
  references: string;
  mailbox: string;
  labels: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type Task = {
  id: string;
  title: string;
  folderId: string;
  applicationId?: string;
  professorId: string;
  relatedUniversityId: string;
  relatedPaperId: string;
  relatedDocumentId: string;
  emailThreadId: string;
  dueDate: string;
  priority: string;
  actionType: string;
  actionKey: string;
  generatedByRule: string;
  lockedUntilStage: string;
  dueRule: string;
  status: string;
  notes: string;
  completedAt: string;
  cancelledReason: string;
  createdAt: string;
  updatedAt: string;
  relatedName: string;
  relatedContext: string;
};

export type TimelineEvent = {
  id: string;
  entityType: string;
  entityId: string;
  folderId: string;
  applicationId?: string;
  eventType: string;
  title: string;
  description: string;
  occurredAt: string;
  createdAt: string;
};

export type DashboardData = {
  stats: DashboardStat[];
  pipeline: PipelineItem[];
  todayActions: Task[];
  emailUpdates: EmailUpdate[];
  activeFolders: ApplicationFolder[];
  researchMap: ResearchMapItem[];
  documentAlerts: DocumentAlert[];
  recentActivity: TimelineEvent[];
  vaultHealth: VaultHealth;
};

export type DashboardStat = {
  label: string;
  value: number;
  tone: string;
  filter: string;
};

export type PipelineItem = {
  status: string;
  count: number;
  tone: string;
};

export type EmailUpdate = {
  title: string;
  context: string;
  status: string;
  occurredAt: string;
  professorId: string;
  folderId: string;
  applicationId?: string;
  threadId: string;
};

export type ResearchMapItem = {
  country: string;
  folderCount: number;
  professorCount: number;
  positiveReplies: number;
  appliedCount: number;
};

export type DocumentAlert = {
  title: string;
  context: string;
  severity: string;
  folderId: string;
};

export type VaultHealth = {
  vaultLocation: string;
  lastSync: string;
  unsyncedCount: number;
  databaseBackup: string;
  folderMirror: string;
  brokenLinks: number;
};

export type AppSettings = {
  vaultRoot: string;
  dbPath: string;
  preferredChromeProfileDir: string;
  preferredChromeProfileName: string;
  preferredChromeProfileEmail: string;
};

export type AppSettingsInput = {
  vaultRoot: string;
  preferredChromeProfileDir?: string;
  preferredChromeProfileName?: string;
  preferredChromeProfileEmail?: string;
};

export type ChromeProfile = {
  profileDir: string;
  name: string;
  email: string;
  userDataDir: string;
};

export type BackupResult = {
  path: string;
  createdAt: string;
};

export type Program = {
  id: string;
  programName: string;
  degreeLevel: string;
  universityId: string;
  universityName: string;
  departmentId: string;
  departmentName: string;
  officialUrl: string;
  applicationUrl: string;
  fundingUrl: string;
  deadline: string;
  intake: string;
  requirements: string;
  ieltsRequirement: string;
  greRequirement: string;
  supervisorRequired: boolean;
  applicationStyle: string;
  notes: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export type Lab = {
  id: string;
  labName: string;
  universityId: string;
  universityName: string;
  departmentId: string;
  departmentName: string;
  officialUrl: string;
  researchAreas: string;
  directorProfessorId: string;
  directorName: string;
  members: string;
  currentProjects: string;
  fundingNotes: string;
  status: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type Scholarship = {
  id: string;
  scholarshipName: string;
  countryId: string;
  countryName: string;
  universityId: string;
  universityName: string;
  programId: string;
  programName: string;
  fundingType: string;
  amount: string;
  coverage: string;
  eligibility: string;
  deadline: string;
  officialUrl: string;
  applicationUrl: string;
  requiredDocuments: string;
  status: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
};



export type ProgramInput = {
  programName: string;
  degreeLevel?: string;
  universityId?: string;
  universityName?: string;
  departmentId?: string;
  officialUrl?: string;
  applicationUrl?: string;
  fundingUrl?: string;
  deadline?: string;
  intake?: string;
  requirements?: string;
  ieltsRequirement?: string;
  greRequirement?: string;
  supervisorRequired?: boolean;
  applicationStyle?: string;
  notes?: string;
  status?: string;
};

export type LabInput = {
  labName: string;
  universityId?: string;
  universityName?: string;
  departmentId?: string;
  officialUrl?: string;
  researchAreas?: string;
  directorProfessorId?: string;
  members?: string;
  currentProjects?: string;
  fundingNotes?: string;
  status?: string;
  notes?: string;
};

export type ScholarshipInput = {
  scholarshipName: string;
  countryId?: string;
  countryName?: string;
  universityId?: string;
  universityName?: string;
  programId?: string;
  fundingType?: string;
  amount?: string;
  coverage?: string;
  eligibility?: string;
  deadline?: string;
  officialUrl?: string;
  applicationUrl?: string;
  requiredDocuments?: string;
  status?: string;
  notes?: string;
};

export type MailSyncSettings = {
  provider: "gmail_api" | "imap" | string;
  emailAddress: string;
  gmailClientId: string;
  gmailClientSecretSet: boolean;
  imapHost: string;
  imapPort: number;
  imapUsername: string;
  imapPasswordSet: boolean;
  syncEnabled: boolean;
  syncIntervalMinutes: number;
  professorMatchMode: string;
  lastSyncAt: string;
  statusMessage: string;
};

export type MailSyncSettingsInput = {
  provider: "gmail_api" | "imap" | string;
  emailAddress?: string;
  gmailClientId?: string;
  gmailClientSecret?: string;
  imapHost?: string;
  imapPort?: number;
  imapUsername?: string;
  imapPassword?: string;
  syncEnabled?: boolean;
  syncIntervalMinutes?: number;
  professorMatchMode?: string;
};

export type MailSyncResult = {
  status: string;
  message: string;
  matchedProfessors: number;
  matchedUniversities: number;
  matchedFolders: number;
  lastSyncAt: string;
};

export type DocumentVersionInput = {
  documentType: string;
  baseTitle: string;
  versionName?: string;
  filePath?: string;
  fileType?: string;
  countryId?: string;
  universityId?: string;
  programId?: string;
  professorId?: string;
  folderId?: string;
  applicationId?: string;
  topic?: string;
  status?: string;
  notes?: string;
};

export type PublicationInput = {
  title: string;
  abstract?: string;
  year?: number;
  journal?: string;
  conference?: string;
  publisher?: string;
  doi?: string;
  url?: string;
  citationCount?: number;
  authors?: string;
  keywords?: string;
  source?: string;
  pdfFilePath?: string;
  relevanceScore?: number;
  readStatus?: string;
  useInEmail?: boolean;
  userNotes?: string;
  mainIdea?: string;
  whyRelevant?: string;
  methodsData?: string;
  emailMention?: string;
  researchGap?: string;
  folderId?: string;
  applicationId?: string;
  professorId?: string;
  professorIds?: string[];
};

export type BuildPaperAIPromptInput = {
  publicationId: string;
  folderId?: string;
  applicationId?: string;
  extraInstructions?: string;
};

export type SourceEvidenceInput = {
  sourceUrl?: string;
  sourceName?: string;
  field?: string;
  quoteOrSummary?: string;
  confidence?: number;
  notes?: string;
};

export type ValidatedPaperAIResult = {
  paper: PublicationInput;
  sources: SourceEvidenceInput[];
};

export type EmailInput = {
  folderId?: string;
  applicationId?: string;
  professorId?: string;
  universityId?: string;
  universityContactId?: string;
  subject?: string;
  body?: string;
  emailType?: string;
  direction?: string;
  status?: string;
  senderEmail?: string;
  recipientEmails?: string;
  ccEmails?: string;
  sentAt?: string;
  receivedAt?: string;
  repliedAt?: string;
  notes?: string;
};

export type PrepareEmailContextInput = {
  folderId?: string;
  applicationId?: string;
  professorId?: string;
  universityId?: string;
  universityContactId?: string;
  stage?: string;
};

export type EmailAttachmentOption = {
  id: string;
  kind: string;
  category: string;
  label: string;
  displayName: string;
  filePath: string;
  mimeType: string;
  sizeBytes: number;
  exists: boolean;
  defaultSelected: boolean;
};

export type EmailContextResult = {
  stage: string;
  folder: ApplicationFolder;
  professor: Professor;
  university: University;
  universityContact: UniversityContact;
  program: Program;
  scholarship: Scholarship;
  documents: DocumentVersion[];
  publications: Publication[];
  recentEmails: EmailRecord[];
  outreach: OpportunityProfessor;
  aiAnalysisAttachments: EmailAttachmentOption[];
  outgoingAttachments: EmailAttachmentOption[];
  defaultTo: string[];
  contextJson: string;
};

export type BuildAIPromptInput = PrepareEmailContextInput & {
  selectedAiAnalysisAttachmentIds?: string[];
  selectedOutgoingAttachmentIds?: string[];
  extraInstructions?: string;
};

export type PromptResult = {
  prompt: string;
  encodedLength: number;
  hasAttachments: boolean;
  attachmentSummary: string;
};

export type ChatGPTOpenResult = {
  url: string;
  copiedToClipboard: boolean;
  promptTooLarge: boolean;
  message: string;
  encodedPromptBytes: number;
};

export type AttachmentPackInput = PrepareEmailContextInput & {
  selectedAttachmentIds: string[];
};

export type AttachmentPackResult = {
  filePaths: string[];
  packPath: string;
  tempDir: string;
  copiedToClipboard: boolean;
  clipboardMode: string;
  unsupportedReason: string;
  message: string;
  selectedFileCount: number;
  selectedTotalBytes: number;
};

export type ValidatedEmailDraft = {
  subject: string;
  to: string[];
  cc: string[];
  bodyMarkdown: string;
  bodyPlainText: string;
  bodyHtml: string;
  suggestedAttachments: string[];
  missingInfo: string[];
  confidenceNotes: string[];
};

export type SaveDraftInput = {
  folderId?: string;
  applicationId?: string;
  professorId?: string;
  universityId?: string;
  universityContactId?: string;
  accountId?: string;
  stage?: string;
  fromEmail?: string;
  to?: string[];
  cc?: string[];
  bcc?: string[];
  subject?: string;
  bodyMarkdown?: string;
  bodyPlainText?: string;
  aiPrompt?: string;
  aiResponseJson?: string;
  selectedOutgoingAttachmentIds?: string[];
};

export type EmailPreviewInput = {
  subject?: string;
  bodyMarkdown?: string;
};

export type EmailPreviewResult = {
  subject: string;
  bodyPlainText: string;
  bodyHtml: string;
};

export type GmailDraftResult = {
  status: string;
  message: string;
};

export type SendEmailResult = {
  status: string;
  message: string;
};

export type TaskInput = {
  title: string;
  folderId?: string;
  applicationId?: string;
  professorId?: string;
  relatedUniversityId?: string;
  relatedPaperId?: string;
  relatedDocumentId?: string;
  emailThreadId?: string;
  dueDate?: string;
  priority?: string;
  actionType?: string;
  actionKey?: string;
  generatedByRule?: string;
  lockedUntilStage?: string;
  dueRule?: string;
  status?: string;
  notes?: string;
  completedAt?: string;
  cancelledReason?: string;
};

export type PromptTemplate = {
  id: string;
  name: string;
  entityType: string;
  description: string;
  systemInstruction: string;
  userPromptTemplate: string;
  jsonSchema: string;
  variablesJson: string;
  version: number;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};

export type SelectedFile = {
  path: string;
  name: string;
  baseTitle: string;
  extension: string;
  fileType: string;
};

export type SearchResult = {
  entityType: string;
  entityId: string;
  title: string;
  body: string;
  url: string;
};
