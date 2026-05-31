import {
  buildMockFolderDetail,
  buildMockProfessorDetail,
  mockDashboard,
  mockFolders,
  mockProfessors,
  mockUniversities,
} from "../mockData";
import type {
  AppSettings,
  ApplicationFolder,
  ApplicationFolderDetail,
  ApplicationFolderInput,
  AttachmentPackInput,
  AttachmentPackResult,
  BackupResult,
  BuildAIPromptInput,
  BuildPaperAIPromptInput,
  ChatGPTOpenResult,
  ChromeProfile,
  DashboardData,
  DocumentVersion,
  DocumentVersionInput,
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
  OpportunityProfessor,
  OpportunityProfessorInput,
  Professor,
  ProfessorDetail,
  ProfessorInput,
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
  VaultHealth,
  SelectedFile,
  SourceEvidenceInput,
  PrepareEmailContextInput,
  ValidatedEmailDraft,
  ValidatedPaperAIResult,
} from "../types";
import { isUnreadInboundEmail } from "../email";
import { bridge, type WailsApp } from "./bridge";
import { devPromptTemplates } from "./promptTemplates";

let devFolders = [...mockFolders];
let devUniversities = [...mockUniversities];
let devProfessors = [...mockProfessors];
let devPrograms: Program[] = [];
let devLabs: Lab[] = [];
let devScholarships: Scholarship[] = [];
let devDocuments: DocumentVersion[] = [...buildMockFolderDetail("demo-sydney-ai").documents];
let devPublications: Publication[] = [...buildMockFolderDetail("demo-sydney-ai").publications];
let devEmails: EmailRecord[] = [];
let devTasks: Task[] = [...mockDashboard.todayActions];
let devUniversityContacts: UniversityContact[] = [];

function isoNow() {
  return new Date().toISOString();
}

function cleanList(values?: string[]) {
  return (values ?? []).flatMap((value) => value.split(",")).map((value) => value.trim()).filter(Boolean);
}

function markdownToPlainText(markdown = "") {
  return markdown.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1").replace(/`([^`]+)`/g, "$1").trim();
}

function markdownToHtml(markdown = "") {
  const escape = (value: string) =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  return markdown
    .split(/\n{2,}/)
    .map((paragraph) =>
      escape(paragraph.trim())
        .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
        .replace(/\*([^*]+)\*/g, "<i>$1</i>")
        .replace(/\n/g, "<br>"),
    )
    .filter(Boolean)
    .join("<br><br>");
}

async function callBridge<TResult>(method: keyof WailsApp, ...args: unknown[]): Promise<TResult | undefined> {
  const fn = bridge()?.[method];
  return typeof fn === "function" ? (fn as (...args: unknown[]) => Promise<TResult>)(...args) : undefined;
}

function replaceById<T extends { id: string }>(items: T[], id: string, updated: T) {
  return items.map((item) => (item.id === id ? updated : item));
}

function removeById<T extends { id: string }>(items: T[], id: string) {
  return items.filter((item) => item.id !== id);
}

export const api = {
  async getDashboard() {
    return (await callBridge<DashboardData>("GetDashboard")) ?? {
      ...mockDashboard,
      activeFolders: devFolders,
    };
  },

  async listApplications() {
    return (await callBridge<ApplicationFolder[]>("ListApplications")) ?? (await callBridge<ApplicationFolder[]>("ListApplicationFolders")) ?? devFolders;
  },

  async listApplicationFolders() {
    return api.listApplications();
  },

  async getApplication(id: string) {
    const bridged = (await callBridge<ApplicationFolderDetail>("GetApplication", id)) ?? (await callBridge<ApplicationFolderDetail>("GetApplicationFolder", id));
    if (bridged) {
      return bridged;
    }
    const fallback = buildMockFolderDetail(id);
    const folder = devFolders.find((item) => item.id === id) ?? fallback.folder;
    return {
      ...fallback,
      folder,
      professors: devProfessors.filter((professor) => professor.id === folder.primaryProfessorId || professor.universityName === folder.universityName),
      documents: [...devDocuments.filter((document) => document.folderId === id), ...fallback.documents],
      publications: [...devPublications, ...fallback.publications],
      emails: devEmails.filter((email) => email.folderId === id),
      tasks: [...devTasks.filter((task) => task.folderId === id), ...fallback.tasks],
      professorOutreach: [],
      actionRoadmap: [],
    };
  },

  async getApplicationFolder(id: string) {
    return api.getApplication(id);
  },

  async createApplication(input: ApplicationFolderInput) {
    const created =
      (await callBridge<ApplicationFolder>("CreateApplication", input)) ??
      (await callBridge<ApplicationFolder>("CreateApplicationFolder", input)) ??
      ({
        id: crypto.randomUUID(),
        title: input.title || input.universityName || "Unknown University",
        displayTitleOverride: input.displayTitleOverride ?? "",
        nextActionGenerated: input.nextActionSource === "manual" ? input.nextAction ?? "" : input.nextAction ?? "",
        nextActionManual: input.nextActionManual ?? "",
        nextActionSource: input.nextActionSource ?? (input.nextActionManual ? "manual" : "generated"),
        sourceVerificationStatus: "unverified",
        countryId: "",
        countryName: input.countryName ?? "",
        universityId: input.universityId ?? "",
        universityName: input.universityName ?? "Unknown University",
        departmentId: "",
        departmentName: "",
        programId: "",
        programName: input.programName ?? "",
        labId: "",
        labName: "",
        primaryProfessorId: input.primaryProfessorId ?? "",
        primaryProfessorName: input.professorName ?? "",
        scholarshipId: "",
        scholarshipName: "",
        researchTopic: input.researchTopic ?? "",
        applicationStyle: input.applicationStyle ?? "Unknown",
        fundingStatus: input.fundingStatus ?? "Unknown",
        officialUrl: input.officialUrl ?? "",
        priority: input.priority ?? "Medium",
        fitScore: input.fitScore ?? 0,
        status: input.status ?? "Idea",
        deadline: input.deadline ?? "",
        nextAction: input.nextActionManual || input.nextAction || "",
        vaultPath: "",
        notes: input.notes ?? "",
        createdAt: isoNow(),
        updatedAt: isoNow(),
      } satisfies ApplicationFolder);
    devFolders = [created, ...devFolders];
    return created;
  },

  async createApplicationFolder(input: ApplicationFolderInput) {
    return api.createApplication(input);
  },

  async updateApplication(id: string, input: ApplicationFolderInput) {
    const updated =
      (await callBridge<ApplicationFolder>("UpdateApplication", id, input)) ??
      (await callBridge<ApplicationFolder>("UpdateApplicationFolder", id, input)) ??
      ({
        ...(devFolders.find((folder) => folder.id === id) ?? devFolders[0]),
        ...input,
        id,
        title: input.title || input.universityName || "Unknown University",
        displayTitleOverride: input.displayTitleOverride ?? "",
        nextActionGenerated: input.nextActionSource === "manual" ? input.nextAction ?? "" : input.nextAction ?? "",
        nextActionManual: input.nextActionManual ?? "",
        nextActionSource: input.nextActionSource ?? (input.nextActionManual ? "manual" : "generated"),
        countryId: input.countryId ?? "",
        countryName: input.countryName ?? "",
        universityId: input.universityId ?? "",
        universityName: input.universityName ?? "Unknown University",
        programId: input.programId ?? "",
        programName: input.programName ?? "",
        primaryProfessorId: input.primaryProfessorId ?? "",
        primaryProfessorName: input.professorName ?? "",
        fitScore: input.fitScore ?? 0,
        fundingStatus: input.fundingStatus ?? "",
        officialUrl: input.officialUrl ?? "",
        nextAction: input.nextActionManual || input.nextAction || "",
        updatedAt: isoNow(),
      } as ApplicationFolder);
    devFolders = devFolders.map((folder) => (folder.id === id ? updated : folder));
    return updated;
  },

  async updateApplicationFolder(id: string, input: ApplicationFolderInput) {
    return api.updateApplication(id, input);
  },

  async deleteApplication(id: string) {
    if (bridge()?.DeleteApplication) {
      await callBridge<void>("DeleteApplication", id);
    } else {
      await callBridge<void>("DeleteApplicationFolder", id);
    }
    devFolders = devFolders.filter((folder) => folder.id !== id);
    devDocuments = devDocuments.map((document) => (document.folderId === id ? { ...document, folderId: "" } : document));
    devTasks = devTasks.filter((task) => task.folderId !== id);
    devEmails = devEmails.filter((email) => email.folderId !== id);
  },

  async deleteApplicationFolder(id: string) {
    return api.deleteApplication(id);
  },


  async listUniversities() {
    return (await callBridge<University[]>("ListUniversities")) ?? devUniversities;
  },

  async listUniversityContacts() {
    return (await callBridge<UniversityContact[]>("ListUniversityContacts")) ?? devUniversityContacts;
  },

  async createUniversity(input: UniversityInput) {
    const created =
      (await callBridge<University>("CreateUniversity", input)) ??
      ({
        id: crypto.randomUUID(),
        name: input.name,
        countryId: "",
        countryName: input.countryName ?? "",
        city: input.city ?? "",
        state: input.state ?? "",
        logoImagePath: input.logoImagePath ?? "",
        coverImagePath: input.coverImagePath ?? "",
        officialUrl: input.officialUrl ?? "",
        graduateResearchUrl: input.graduateResearchUrl ?? "",
        scholarshipUrl: input.scholarshipUrl ?? "",
        applicationPortalUrl: input.applicationPortalUrl ?? "",
        applicationStyle: input.applicationStyle ?? "Unknown",
        priority: input.priority ?? "Medium",
        status: input.status ?? "active",
        vaultPath: "",
        notes: input.notes ?? "",
        createdAt: isoNow(),
        updatedAt: isoNow(),
      } satisfies University);
    devUniversities = [created, ...devUniversities];
    return created;
  },

  async updateUniversity(id: string, input: UniversityInput) {
    const updated =
      (await callBridge<University>("UpdateUniversity", id, input)) ??
      ({
        ...(devUniversities.find((university) => university.id === id) ?? devUniversities[0]),
        ...input,
        id,
        countryId: input.countryId ?? "",
        countryName: input.countryName ?? "",
        updatedAt: isoNow(),
      } as University);
    devUniversities = devUniversities.map((university) => (university.id === id ? updated : university));
    return updated;
  },

  async createUniversityContact(input: UniversityContactInput) {
    const university = devUniversities.find((item) => item.id === input.universityId);
    const created =
      (await callBridge<UniversityContact>("CreateUniversityContact", input)) ??
      ({
        id: crypto.randomUUID(),
        universityId: input.universityId,
        universityName: university?.name ?? "",
        label: input.label || input.contactType || input.email,
        email: input.email,
        contactType: input.contactType ?? "General contact",
        notes: input.notes ?? "",
        linkedEmailThreadId: input.linkedEmailThreadId ?? "",
        createdAt: isoNow(),
        updatedAt: isoNow(),
      } satisfies UniversityContact);
    devUniversityContacts = [created, ...devUniversityContacts];
    return created;
  },

  async updateUniversityContact(id: string, input: UniversityContactInput) {
    const existing = devUniversityContacts.find((contact) => contact.id === id);
    const university = devUniversities.find((item) => item.id === input.universityId);
    const updated =
      (await callBridge<UniversityContact>("UpdateUniversityContact", id, input)) ??
      ({
        ...(existing ?? {
          id,
          universityId: input.universityId,
          universityName: university?.name ?? "",
          label: "",
          email: "",
          contactType: "",
          notes: "",
          linkedEmailThreadId: "",
          createdAt: isoNow(),
          updatedAt: isoNow(),
        }),
        ...input,
        id,
        universityName: university?.name ?? existing?.universityName ?? "",
        label: input.label || input.contactType || input.email,
        updatedAt: isoNow(),
      } as UniversityContact);
    devUniversityContacts = replaceById(devUniversityContacts, id, updated);
    return updated;
  },

  async deleteUniversityContact(id: string) {
    await callBridge<void>("DeleteUniversityContact", id);
    devUniversityContacts = removeById(devUniversityContacts, id);
    devEmails = devEmails.map((email) => (email.universityContactId === id ? { ...email, universityContactId: "" } : email));
  },

  async deleteUniversity(id: string) {
    await callBridge<void>("DeleteUniversity", id);
    devUniversities = devUniversities.filter((university) => university.id !== id);
    devFolders = devFolders.filter((folder) => folder.universityId !== id);
    devPrograms = devPrograms.filter((program) => program.universityId !== id);
    devLabs = devLabs.filter((lab) => lab.universityId !== id);
    devScholarships = devScholarships.filter((scholarship) => scholarship.universityId !== id);
    devUniversityContacts = devUniversityContacts.filter((contact) => contact.universityId !== id);
  },


  async listProfessors() {
    return (await callBridge<Professor[]>("ListProfessors")) ?? devProfessors;
  },

  async createProfessor(input: ProfessorInput) {
    const created =
      (await callBridge<Professor>("CreateProfessor", input)) ??
      ({
        id: crypto.randomUUID(),
        fullName: input.fullName,
        title: input.title ?? "",
        universityId: input.universityId ?? "",
        universityName: input.universityName ?? "",
        departmentId: input.departmentId ?? "",
        departmentName: "",
        email: input.email ?? "",
        phone: input.phone ?? "",
        officeLocation: input.officeLocation ?? "",
        profilePhotoUrl: input.profilePhotoUrl ?? "",
        profilePhotoPath: "",
        officialProfileUrl: input.officialProfileUrl ?? "",
        biography: input.biography ?? "",
        researchInterests: input.researchInterests ?? "",
        supervisionStatus: input.supervisionStatus ?? "Unknown",
        fundingStatus: input.fundingStatus ?? "Unknown",
        fitScore: input.fitScore ?? 0,
        outreachStatus: input.outreachStatus ?? "Not contacted",
        vaultPath: "",
        personalNotes: input.personalNotes ?? "",
        lastCheckedAt: isoNow(),
        createdAt: isoNow(),
        updatedAt: isoNow(),
      } satisfies Professor);
    devProfessors = [created, ...devProfessors];
    return created;
  },

  async updateProfessor(id: string, input: ProfessorInput) {
    const updated =
      (await callBridge<Professor>("UpdateProfessor", id, input)) ??
      ({
        ...(devProfessors.find((professor) => professor.id === id) ?? devProfessors[0]),
        ...input,
        id,
        fullName: input.fullName,
        universityId: input.universityId ?? "",
        universityName: input.universityName ?? "",
        fitScore: input.fitScore ?? 0,
        updatedAt: isoNow(),
      } as Professor);
    devProfessors = devProfessors.map((professor) => (professor.id === id ? updated : professor));
    return updated;
  },

  async deleteProfessor(id: string) {
    await callBridge<void>("DeleteProfessor", id);
    devProfessors = devProfessors.filter((professor) => professor.id !== id);
    devFolders = devFolders.map((folder) =>
      folder.primaryProfessorId === id ? { ...folder, primaryProfessorId: "", primaryProfessorName: "" } : folder,
    );
  },

  async addProfessorToApplication(applicationId: string, input: ProfessorInput) {
    const created =
      (await callBridge<Professor>("AddProfessorToApplication", applicationId, input)) ??
      (await callBridge<Professor>("AddProfessorToFolder", applicationId, input)) ??
      (await api.createProfessor(input));
    devFolders = devFolders.map((folder) =>
      folder.id === applicationId && !folder.primaryProfessorId
        ? { ...folder, primaryProfessorId: created.id, primaryProfessorName: created.fullName }
        : folder,
    );
    return created;
  },

  async addProfessorToFolder(folderId: string, input: ProfessorInput) {
    return api.addProfessorToApplication(folderId, input);
  },

  async linkProfessorToApplication(applicationId: string, professorId: string) {
    const linked =
      (await callBridge<Professor>("LinkProfessorToApplication", applicationId, professorId)) ??
      (await callBridge<Professor>("LinkProfessorToFolder", applicationId, professorId));
    const professor = linked ?? devProfessors.find((item) => item.id === professorId);
    if (!professor) {
      throw new Error("Professor not found");
    }
    devFolders = devFolders.map((folder) =>
      folder.id === applicationId && !folder.primaryProfessorId
        ? { ...folder, primaryProfessorId: professor.id, primaryProfessorName: professor.fullName }
        : folder,
    );
    return professor;
  },

  async linkProfessorToFolder(folderId: string, professorId: string) {
    return api.linkProfessorToApplication(folderId, professorId);
  },


  async getProfessor(id: string) {
    return (await callBridge<ProfessorDetail>("GetProfessor", id)) ?? buildMockProfessorDetail(id);
  },

  async listPrograms() {
    return (await callBridge<Program[]>("ListPrograms")) ?? devPrograms;
  },

  async createProgram(input: ProgramInput) {
    const university = devUniversities.find((item) => item.id === input.universityId);
    const created =
      (await callBridge<Program>("CreateProgram", input)) ??
      ({
        id: crypto.randomUUID(),
        programName: input.programName,
        degreeLevel: input.degreeLevel ?? "PhD",
        universityId: input.universityId ?? "",
        universityName: input.universityName || university?.name || "",
        departmentId: input.departmentId ?? "",
        departmentName: "",
        officialUrl: input.officialUrl ?? "",
        applicationUrl: input.applicationUrl ?? "",
        fundingUrl: input.fundingUrl ?? "",
        deadline: input.deadline ?? "",
        intake: input.intake ?? "",
        requirements: input.requirements ?? "",
        ieltsRequirement: input.ieltsRequirement ?? "",
        greRequirement: input.greRequirement ?? "",
        supervisorRequired: input.supervisorRequired ?? false,
        applicationStyle: input.applicationStyle ?? "Unknown",
        notes: input.notes ?? "",
        status: input.status ?? "active",
        createdAt: isoNow(),
        updatedAt: isoNow(),
      } satisfies Program);
    devPrograms = [created, ...devPrograms];
    return created;
  },

  async updateProgram(id: string, input: ProgramInput) {
    const updated = (await callBridge<Program>("UpdateProgram", id, input)) ?? ({ ...(devPrograms.find((item) => item.id === id) ?? devPrograms[0]), ...input, id, updatedAt: isoNow() } as Program);
    devPrograms = replaceById(devPrograms, id, updated);
    return updated;
  },

  async deleteProgram(id: string) {
    await callBridge<void>("DeleteProgram", id);
    devPrograms = removeById(devPrograms, id);
    devFolders = devFolders.map((folder) => (folder.programId === id ? { ...folder, programId: "", programName: "" } : folder));
  },

  async listLabs() {
    return (await callBridge<Lab[]>("ListLabs")) ?? devLabs;
  },

  async createLab(input: LabInput) {
    const university = devUniversities.find((item) => item.id === input.universityId);
    const created =
      (await callBridge<Lab>("CreateLab", input)) ??
      ({
        id: crypto.randomUUID(),
        labName: input.labName,
        universityId: input.universityId ?? "",
        universityName: input.universityName || university?.name || "",
        departmentId: input.departmentId ?? "",
        departmentName: "",
        officialUrl: input.officialUrl ?? "",
        researchAreas: input.researchAreas ?? "",
        directorProfessorId: input.directorProfessorId ?? "",
        directorName: "",
        members: input.members ?? "",
        currentProjects: input.currentProjects ?? "",
        fundingNotes: input.fundingNotes ?? "",
        status: input.status ?? "active",
        notes: input.notes ?? "",
        createdAt: isoNow(),
        updatedAt: isoNow(),
      } satisfies Lab);
    devLabs = [created, ...devLabs];
    return created;
  },

  async updateLab(id: string, input: LabInput) {
    const updated = (await callBridge<Lab>("UpdateLab", id, input)) ?? ({ ...(devLabs.find((item) => item.id === id) ?? devLabs[0]), ...input, id, updatedAt: isoNow() } as Lab);
    devLabs = replaceById(devLabs, id, updated);
    return updated;
  },

  async deleteLab(id: string) {
    await callBridge<void>("DeleteLab", id);
    devLabs = removeById(devLabs, id);
    devFolders = devFolders.map((folder) => (folder.labId === id ? { ...folder, labId: "", labName: "" } : folder));
  },

  async listScholarships() {
    return (await callBridge<Scholarship[]>("ListScholarships")) ?? devScholarships;
  },

  async createScholarship(input: ScholarshipInput) {
    const university = devUniversities.find((item) => item.id === input.universityId);
    const program = devPrograms.find((item) => item.id === input.programId);
    const created =
      (await callBridge<Scholarship>("CreateScholarship", input)) ??
      ({
        id: crypto.randomUUID(),
        scholarshipName: input.scholarshipName,
        countryId: input.countryId ?? "",
        countryName: input.countryName ?? "",
        universityId: input.universityId ?? "",
        universityName: input.universityName || university?.name || "",
        programId: input.programId ?? "",
        programName: program?.programName ?? "",
        fundingType: input.fundingType ?? "",
        amount: input.amount ?? "",
        coverage: input.coverage ?? "",
        eligibility: input.eligibility ?? "",
        deadline: input.deadline ?? "",
        officialUrl: input.officialUrl ?? "",
        applicationUrl: input.applicationUrl ?? "",
        requiredDocuments: input.requiredDocuments ?? "",
        status: input.status ?? "active",
        notes: input.notes ?? "",
        createdAt: isoNow(),
        updatedAt: isoNow(),
      } satisfies Scholarship);
    devScholarships = [created, ...devScholarships];
    return created;
  },

  async updateScholarship(id: string, input: ScholarshipInput) {
    const updated = (await callBridge<Scholarship>("UpdateScholarship", id, input)) ?? ({ ...(devScholarships.find((item) => item.id === id) ?? devScholarships[0]), ...input, id, updatedAt: isoNow() } as Scholarship);
    devScholarships = replaceById(devScholarships, id, updated);
    return updated;
  },

  async deleteScholarship(id: string) {
    await callBridge<void>("DeleteScholarship", id);
    devScholarships = removeById(devScholarships, id);
    devFolders = devFolders.map((folder) => (folder.scholarshipId === id ? { ...folder, scholarshipId: "", scholarshipName: "" } : folder));
  },

  async listDocuments() {
    return (await callBridge<DocumentVersion[]>("ListDocuments")) ?? devDocuments;
  },

  async listPublications() {
    return (await callBridge<Publication[]>("ListPublications")) ?? devPublications;
  },

  async getPublication(id: string) {
    return (await callBridge<Publication>("GetPublication", id)) ?? devPublications.find((publication) => publication.id === id) ?? null;
  },

  async listEmails() {
    return (await callBridge<EmailRecord[]>("ListEmails")) ?? devEmails;
  },

  async listTasks() {
    return (await callBridge<Task[]>("ListTasks")) ?? devTasks;
  },

  async selectDocumentFile(): Promise<SelectedFile | null> {
    const picked = await callBridge<SelectedFile>("SelectDocumentFile");
    return picked ?? null;
  },

  async selectPaperPDFFile(): Promise<SelectedFile | null> {
    const picked = await callBridge<SelectedFile>("SelectPaperPDFFile");
    return picked ?? null;
  },

  async selectImageFile(): Promise<SelectedFile | null> {
    const picked = await callBridge<SelectedFile>("SelectImageFile");
    return picked ?? null;
  },

  async createDocumentVersion(input: DocumentVersionInput) {
    const created =
      (await callBridge<DocumentVersion>("CreateDocumentVersion", input)) ??
      (() => {
        const matching = devDocuments.filter(
          (document) =>
            document.documentType === input.documentType &&
            document.baseTitle.toLowerCase() === input.baseTitle.toLowerCase() &&
            (input.folderId ? document.folderId === input.folderId : true),
        );
        const nextVersion = matching.length + 1;
        const documentId = matching[0]?.documentId ?? crypto.randomUUID();
        const ext = input.fileType || input.filePath?.split(".").pop() || "";
        return {
          id: crypto.randomUUID(),
          documentId,
          documentType: input.documentType,
          baseTitle: input.baseTitle,
          versionName: input.versionName || `v${nextVersion}`,
          filePath: input.filePath ?? "",
          fileHash: "",
          fileType: ext,
          countryId: input.countryId ?? "",
          universityId: input.universityId ?? "",
          programId: input.programId ?? "",
          professorId: input.professorId ?? "",
          folderId: input.folderId ?? "",
          topic: input.topic ?? "",
          status: input.status ?? "Draft",
          createdAt: isoNow(),
          updatedAt: isoNow(),
          lastSentAt: "",
          sentCount: 0,
        } satisfies DocumentVersion;
      })();
    devDocuments = [created, ...devDocuments];
    return created;
  },

  async deleteDocumentVersion(id: string) {
    await callBridge<void>("DeleteDocumentVersion", id);
    devDocuments = removeById(devDocuments, id);
  },

  async createPublication(input: PublicationInput) {
    const created =
      (await callBridge<Publication>("CreatePublication", input)) ??
      ({
        id: crypto.randomUUID(),
        title: input.title,
        abstract: input.abstract ?? "",
        year: input.year ?? 0,
        journal: input.journal ?? "",
        doi: input.doi ?? "",
        url: input.url ?? "",
        citationCount: input.citationCount ?? 0,
        authors: input.authors ?? "",
        keywords: input.keywords ?? "",
        source: input.source ?? "",
        pdfFilePath: input.pdfFilePath ?? "",
        relevanceScore: input.relevanceScore ?? 0,
        readStatus: input.readStatus ?? "To read",
        useInEmail: input.useInEmail ?? false,
        userNotes: input.userNotes ?? "",
        mainIdea: input.mainIdea ?? "",
        whyRelevant: input.whyRelevant ?? "",
        methodsData: input.methodsData ?? "",
        emailMention: input.emailMention ?? "",
        researchGap: input.researchGap ?? "",
        professors: devProfessors
          .filter((professor) => [...(input.professorIds ?? []), input.professorId].filter(Boolean).includes(professor.id))
          .map((professor) => ({
            id: professor.id,
            fullName: professor.fullName,
            universityId: professor.universityId,
            universityName: professor.universityName,
          })),
      } satisfies Publication);
    devPublications = [created, ...devPublications];
    return created;
  },

  async updatePublication(id: string, input: PublicationInput) {
    const updated =
      (await callBridge<Publication>("UpdatePublication", id, input)) ??
      ({
        ...(devPublications.find((publication) => publication.id === id) ?? devPublications[0]),
        ...input,
        id,
        professors: devProfessors
          .filter((professor) => [...(input.professorIds ?? []), input.professorId].filter(Boolean).includes(professor.id))
          .map((professor) => ({
            id: professor.id,
            fullName: professor.fullName,
            universityId: professor.universityId,
            universityName: professor.universityName,
          })),
      } as Publication);
    devPublications = devPublications.map((publication) => (publication.id === id ? updated : publication));
    return updated;
  },

  async fetchPublicationMetadata(identifier: string) {
    const bridged = await callBridge<PublicationInput>("FetchPublicationMetadata", identifier);
    if (bridged) {
      return bridged;
    }
    return {
      title: "",
      doi: identifier,
      source: "DOI content negotiation",
      readStatus: "To read",
    } satisfies PublicationInput;
  },

  async buildPaperAIPrompt(input: BuildPaperAIPromptInput) {
    const bridged = await callBridge<PromptResult>("BuildPaperAIPrompt", input);
    if (bridged) {
      return bridged;
    }
    const paper = devPublications.find((publication) => publication.id === input.publicationId);
    const prompt = `You are helping me fill structured Paper data for my private PhD application command center.

Purpose: I am reading this paper for PhD scholarship/programme fit and outreach preparation.

Known paper metadata:
- title: ${paper?.title ?? ""}
- authors: ${paper?.authors ?? ""}
- year: ${paper?.year ?? 0}
- journal: ${paper?.journal ?? ""}
- doi: ${paper?.doi ?? ""}
- url: ${paper?.url ?? ""}

Return strictly valid JSON only with title, authors, year, journal, doi, url, abstract, keywords, relevanceScore, readStatus, mainIdea, whyRelevant, methodsData, researchGap, userNotes, and sources.`;
    return {
      prompt,
      encodedLength: encodeURIComponent(prompt).length,
      hasAttachments: Boolean(paper?.pdfFilePath),
      attachmentSummary: paper?.pdfFilePath || "No paper PDF recorded.",
    } satisfies PromptResult;
  },

  async validateAIPaperJSON(raw: string) {
    const bridged = await callBridge<ValidatedPaperAIResult>("ValidateAIPaperJSON", raw);
    if (bridged) {
      return bridged;
    }
    const parsed = JSON.parse(raw) as PublicationInput & { sources?: SourceEvidenceInput[] };
    return { paper: parsed, sources: parsed.sources ?? [] } satisfies ValidatedPaperAIResult;
  },

  async savePublicationSourceRecords(publicationId: string, sources: SourceEvidenceInput[]) {
    await callBridge<void>("SavePublicationSourceRecords", publicationId, sources);
  },

  async copyPublicationPDFToClipboard(publicationId: string) {
    const bridged = await callBridge<AttachmentPackResult>("CopyPublicationPDFToClipboard", publicationId);
    if (bridged) {
      return bridged;
    }
    const paper = devPublications.find((publication) => publication.id === publicationId);
    const path = paper?.pdfFilePath ?? "";
    if (path) {
      await navigator.clipboard?.writeText(path);
    }
    return {
      filePaths: path ? [path] : [],
      packPath: "",
      tempDir: "",
      copiedToClipboard: false,
      clipboardMode: "paths",
      unsupportedReason: "Browser preview cannot copy files directly.",
      message: path ? "Paper PDF path copied. In desktop mode the app copies the file directly." : "No paper PDF recorded.",
      selectedFileCount: path ? 1 : 0,
      selectedTotalBytes: 0,
    } satisfies AttachmentPackResult;
  },

  async deletePublication(id: string) {
    await callBridge<void>("DeletePublication", id);
    devPublications = removeById(devPublications, id);
  },

  async createEmail(input: EmailInput) {
    const created =
      (await callBridge<EmailRecord>("CreateEmail", input)) ??
      ({
        id: crypto.randomUUID(),
        threadId: crypto.randomUUID(),
        folderId: input.folderId ?? "",
        professorId: input.professorId ?? "",
        universityId: input.universityId ?? "",
        universityContactId: input.universityContactId ?? "",
        subject: input.subject ?? "Email",
        body: input.body ?? "",
        snippet: input.body?.split(/\s+/).slice(0, 32).join(" ") ?? "",
        emailType: input.emailType ?? "Initial outreach",
        direction: input.direction ?? "outbound",
        status: input.status ?? "Draft",
        senderEmail: input.senderEmail ?? "",
        recipientEmails: input.recipientEmails ?? "",
        ccEmails: input.ccEmails ?? "",
        sentAt: input.sentAt ?? "",
        receivedAt: input.receivedAt ?? "",
        repliedAt: input.repliedAt ?? "",
        externalProvider: "",
        providerThreadId: "",
        providerMessageId: "",
        inReplyTo: "",
        references: "",
        mailbox: "",
        labels: "",
        notes: input.notes ?? "",
        createdAt: isoNow(),
        updatedAt: isoNow(),
      } satisfies EmailRecord);
    devEmails = [created, ...devEmails];
    return created;
  },

  async prepareEmailContext(input: PrepareEmailContextInput) {
    const bridged = await callBridge<EmailContextResult>("PrepareEmailContext", input);
    if (bridged) {
      return bridged;
    }
    const folder = devFolders.find((item) => item.id === input.folderId) ?? devFolders[0];
    const professor = devProfessors.find((item) => item.id === (input.professorId || folder.primaryProfessorId)) ?? devProfessors[0];
    const university = devUniversities.find((item) => item.id === (input.universityId || professor.universityId || folder.universityId)) ?? devUniversities[0];
    const universityContact = devUniversityContacts.find((item) => item.id === input.universityContactId) ?? {
      id: "",
      universityId: university?.id ?? "",
      universityName: university?.name ?? "",
      label: "",
      email: "",
      contactType: "",
      notes: "",
      linkedEmailThreadId: "",
      createdAt: "",
      updatedAt: "",
    };
    const detail = buildMockFolderDetail(folder.id);
    const context: EmailContextResult = {
      stage: input.stage || "First professor contact",
      folder,
      professor,
      university,
      universityContact,
      program: devPrograms.find((item) => item.id === folder.programId) ?? ({
        id: "",
        programName: folder.programName,
        degreeLevel: "PhD",
        universityId: folder.universityId,
        universityName: folder.universityName,
        departmentId: folder.departmentId,
        departmentName: folder.departmentName,
        officialUrl: "",
        applicationUrl: "",
        fundingUrl: "",
        deadline: folder.deadline,
        intake: "",
        requirements: "",
        ieltsRequirement: "",
        greRequirement: "",
        supervisorRequired: false,
        applicationStyle: folder.applicationStyle,
        notes: "",
        status: "",
        createdAt: "",
        updatedAt: "",
      } satisfies Program),
      scholarship: devScholarships.find((item) => item.id === folder.scholarshipId) ?? ({
        id: "",
        scholarshipName: folder.scholarshipName,
        countryId: folder.countryId,
        countryName: folder.countryName,
        universityId: folder.universityId,
        universityName: folder.universityName,
        programId: folder.programId,
        programName: folder.programName,
        fundingType: "",
        amount: "",
        coverage: "",
        eligibility: "",
        deadline: "",
        officialUrl: "",
        applicationUrl: "",
        requiredDocuments: "",
        status: "",
        notes: "",
        createdAt: "",
        updatedAt: "",
      } satisfies Scholarship),
      documents: [...devDocuments.filter((document) => document.folderId === folder.id), ...detail.documents],
      publications: [...devPublications, ...detail.publications],
      recentEmails: devEmails.filter((email) => email.folderId === folder.id || email.professorId === professor.id).slice(0, 6),
      outreach: detail.professorOutreach[0] ?? ({
        id: "",
        folderId: folder.id,
        folderTitle: folder.title,
        professorId: professor.id,
        professorName: professor.fullName,
        role: "",
        outreachStage: "",
        latestOutcome: "",
        firstEmailSentAt: "",
        followUp1DueAt: "",
        followUp1SentAt: "",
        followUp2DueAt: "",
        followUp2SentAt: "",
        nextFollowUpDueAt: "",
        replyReceivedAt: "",
        rejectionReason: "",
        positiveNotes: "",
        requestedDocuments: "",
        notes: "",
        emailThreadId: "",
        createdAt: "",
        updatedAt: "",
      } satisfies OpportunityProfessor),
      aiAnalysisAttachments: [
        { id: "ai-context-json", kind: "ai_context", category: "Context files", label: "AI context JSON", displayName: "email_context.json", filePath: "", mimeType: "application/json", sizeBytes: 0, exists: true, defaultSelected: false },
        { id: "email-style-guide", kind: "ai_context", category: "Context files", label: "Gmail style guide", displayName: "email_style_guide.md", filePath: "", mimeType: "text/markdown", sizeBytes: 0, exists: true, defaultSelected: false },
      ],
      outgoingAttachments: detail.documents.map((document) => ({
        id: `document:${document.id}`,
        kind: "outgoing_document",
        category: "Your documents",
        label: `${document.documentType} - ${document.baseTitle}`,
        displayName: document.filePath.split(/[\\/]/).pop() || document.baseTitle,
        filePath: document.filePath,
        mimeType: "application/pdf",
        sizeBytes: 0,
        exists: true,
        defaultSelected: false,
      })),
      defaultTo: universityContact.email ? [universityContact.email] : professor.email ? [professor.email] : [],
      contextJson: "",
    };
    context.contextJson = JSON.stringify({
      stage: context.stage,
      opportunity: context.folder,
      university: context.university,
      professor: context.professor,
      publications: context.publications,
      recentEmails: context.recentEmails,
    }, null, 2);
    return context;
  },

  async buildAIPrompt(input: BuildAIPromptInput) {
    const bridged = await callBridge<PromptResult>("BuildAIPrompt", input);
    if (bridged) {
      return bridged;
    }
    const context = await api.prepareEmailContext(input);
    const prompt = `You are helping me write a PhD outreach email.

Return valid JSON only with subject, to, cc, bodyMarkdown, bodyPlainText, suggestedAttachments, missingInfo, and confidenceNotes.

Email stage: ${context.stage}
Additional instructions: ${input.extraInstructions || "(none)"}

Application context JSON:
${context.contextJson}`;
    return {
      prompt,
      encodedLength: encodeURIComponent(prompt).length,
      hasAttachments: Boolean(input.selectedAiAnalysisAttachmentIds?.length),
      attachmentSummary: [...(input.selectedAiAnalysisAttachmentIds ?? []), ...(input.selectedOutgoingAttachmentIds ?? [])].join(", "),
    } satisfies PromptResult;
  },

  async copyEmailPromptToClipboard(prompt: string) {
    const app = bridge();
    if (app?.CopyEmailPromptToClipboard) {
      await app.CopyEmailPromptToClipboard(prompt);
      return;
    }
    await navigator.clipboard?.writeText(prompt);
  },

  async openChatGPTWithPrompt(prompt: string) {
    const bridged = await callBridge<ChatGPTOpenResult>("OpenChatGPTWithPrompt", prompt);
    if (bridged) {
      return bridged;
    }
    const encoded = encodeURIComponent(prompt);
    if (encoded.length <= 6000) {
      const url = `https://chatgpt.com/?q=${encoded}`;
      window.open(url, "_blank", "noopener,noreferrer");
      return { url, copiedToClipboard: false, promptTooLarge: false, message: "ChatGPT will open with the prompt loaded.", encodedPromptBytes: encoded.length } satisfies ChatGPTOpenResult;
    }
    await navigator.clipboard?.writeText(prompt);
    window.open("https://chatgpt.com/", "_blank", "noopener,noreferrer");
    return { url: "https://chatgpt.com/", copiedToClipboard: true, promptTooLarge: true, message: "Prompt was too large to load through the browser URL. It has been copied instead. Paste it into ChatGPT using Ctrl+V.", encodedPromptBytes: encoded.length } satisfies ChatGPTOpenResult;
  },

  async copyAttachmentsToClipboard(input: AttachmentPackInput) {
    const bridged = await callBridge<AttachmentPackResult>("CopyAttachmentsToClipboard", input);
    if (bridged) {
      return bridged;
    }
    const context = await api.prepareEmailContext(input);
    const selected = new Set(input.selectedAttachmentIds);
    const paths = [...context.aiAnalysisAttachments, ...context.outgoingAttachments].filter((item) => selected.has(item.id) && item.filePath).map((item) => item.filePath);
    await navigator.clipboard?.writeText(paths.join("\n"));
    return {
      filePaths: paths,
      packPath: "",
      tempDir: "",
      copiedToClipboard: false,
      clipboardMode: "paths",
      unsupportedReason: "Browser preview cannot copy files directly.",
      message: paths.length ? "Attachment paths copied. In desktop mode the app copies files directly." : "No selected attachments are available to copy.",
      selectedFileCount: paths.length,
      selectedTotalBytes: 0,
    } satisfies AttachmentPackResult;
  },

  async validateAIEmailJSON(raw: string) {
    const bridged = await callBridge<ValidatedEmailDraft>("ValidateAIEmailJSON", raw);
    if (bridged) {
      return bridged;
    }
    const parsed = JSON.parse(raw) as Partial<ValidatedEmailDraft>;
    if (!parsed.subject || !(parsed.bodyMarkdown || parsed.bodyPlainText)) {
      throw new Error("subject and bodyMarkdown are required");
    }
    const bodyMarkdown = parsed.bodyMarkdown || parsed.bodyPlainText || "";
    return {
      subject: parsed.subject,
      to: cleanList(parsed.to),
      cc: cleanList(parsed.cc),
      bodyMarkdown,
      bodyPlainText: parsed.bodyPlainText || markdownToPlainText(bodyMarkdown),
      bodyHtml: markdownToHtml(bodyMarkdown),
      suggestedAttachments: cleanList(parsed.suggestedAttachments),
      missingInfo: cleanList(parsed.missingInfo),
      confidenceNotes: cleanList(parsed.confidenceNotes),
    } satisfies ValidatedEmailDraft;
  },

  async buildEmailPreview(input: EmailPreviewInput) {
    return (
      (await callBridge<EmailPreviewResult>("BuildEmailPreview", input)) ?? {
        subject: input.subject || "",
        bodyPlainText: markdownToPlainText(input.bodyMarkdown),
        bodyHtml: markdownToHtml(input.bodyMarkdown),
      }
    );
  },

  async saveLocalEmailDraft(input: SaveDraftInput) {
    const bridged = await callBridge<EmailRecord>("SaveLocalEmailDraft", input);
    if (bridged) {
      devEmails = [bridged, ...devEmails];
      return bridged;
    }
    return api.createEmail({
      folderId: input.folderId,
      professorId: input.professorId,
      universityId: input.universityId,
      universityContactId: input.universityContactId,
      subject: input.subject,
      body: input.bodyPlainText || markdownToPlainText(input.bodyMarkdown),
      emailType: input.stage || "AI outreach draft",
      direction: "outbound",
      status: "Draft",
      senderEmail: input.fromEmail,
      recipientEmails: cleanList(input.to).join(", "),
      ccEmails: cleanList(input.cc).join(", "),
      notes: "Saved from AI-assisted composer.",
    });
  },

  async saveGmailDraftIMAP(input: SaveDraftInput) {
    return (await callBridge<GmailDraftResult>("SaveGmailDraftIMAP", input)) ?? Promise.reject(new Error("Gmail draft saving is available only in desktop mode after backend transport is configured."));
  },

  async sendEmailSMTP(input: SaveDraftInput) {
    return (await callBridge<SendEmailResult>("SendEmailSMTP", input)) ?? Promise.reject(new Error("SMTP sending is available only in desktop mode after backend transport is configured."));
  },

  async markEmailThreadRead(id: string) {
    const bridged = await callBridge<EmailRecord[]>("MarkEmailThreadRead", id);
    if (bridged) {
      devEmails = devEmails.map((email) => {
        const updated = bridged.find((row) => row.id === email.id);
        return updated ?? email;
      });
      return bridged;
    }
    const thread = devEmails.filter((email) => email.threadId === id || email.id === id);
    devEmails = devEmails.map((email) =>
      thread.some((row) => row.id === email.id) && isUnreadInboundEmail(email)
        ? { ...email, status: "Read", updatedAt: isoNow() }
        : email,
    );
    return devEmails.filter((email) => email.threadId === id || email.id === id);
  },

  async createTask(input: TaskInput) {
    const created =
      (await callBridge<Task>("CreateTask", input)) ??
      ({
        id: crypto.randomUUID(),
        title: input.title,
        folderId: input.folderId ?? "",
        professorId: input.professorId ?? "",
        relatedUniversityId: input.relatedUniversityId ?? "",
        relatedPaperId: input.relatedPaperId ?? "",
        relatedDocumentId: input.relatedDocumentId ?? "",
        emailThreadId: input.emailThreadId ?? "",
        dueDate: input.dueDate ?? "",
        priority: input.priority ?? "Medium",
        actionType: input.actionType ?? "General",
        actionKey: input.actionKey ?? "",
        generatedByRule: input.generatedByRule ?? "",
        lockedUntilStage: input.lockedUntilStage ?? "",
        dueRule: input.dueRule ?? "",
        status: input.status ?? "open",
        notes: input.notes ?? "",
        completedAt: input.completedAt ?? "",
        cancelledReason: input.cancelledReason ?? "",
        createdAt: isoNow(),
        updatedAt: isoNow(),
        relatedName: "",
        relatedContext: "",
      } satisfies Task);
    devTasks = [created, ...devTasks];
    return created;
  },

  async updateTask(id: string, input: TaskInput) {
    const updated =
      (await callBridge<Task>("UpdateTask", id, input)) ??
      ({
        ...(devTasks.find((task) => task.id === id) ?? devTasks[0]),
        ...input,
        id,
        updatedAt: isoNow(),
      } as Task);
    devTasks = replaceById(devTasks, id, updated);
    return updated;
  },

  async completeTask(id: string) {
    const completed =
      (await callBridge<Task>("CompleteTask", id)) ??
      ({
        ...(devTasks.find((task) => task.id === id) ?? devTasks[0]),
        id,
        status: "done",
        completedAt: isoNow(),
        updatedAt: isoNow(),
      } as Task);
    devTasks = replaceById(devTasks, id, completed);
    return completed;
  },

  async rescheduleTask(id: string, dueDate: string) {
    const updated =
      (await callBridge<Task>("RescheduleTask", id, dueDate)) ??
      ({
        ...(devTasks.find((task) => task.id === id) ?? devTasks[0]),
        id,
        dueDate,
        updatedAt: isoNow(),
      } as Task);
    devTasks = replaceById(devTasks, id, updated);
    return updated;
  },

  async deleteTask(id: string) {
    await callBridge<void>("DeleteTask", id);
    devTasks = removeById(devTasks, id);
  },

  async updateOutreachStage(folderId: string, professorId: string, input: OpportunityProfessorInput) {
    return (
      (await callBridge<OpportunityProfessor>("UpdateOutreachStage", folderId, professorId, input)) ??
      ({
        id: `${folderId}:${professorId}`,
        folderId,
        folderTitle: devFolders.find((folder) => folder.id === folderId)?.title ?? "",
        professorId,
        professorName: devProfessors.find((professor) => professor.id === professorId)?.fullName ?? "",
        role: input.role ?? "supervisor",
        outreachStage: input.outreachStage ?? "Not contacted",
        latestOutcome: input.latestOutcome ?? "",
        firstEmailSentAt: input.firstEmailSentAt ?? "",
        followUp1DueAt: input.followUp1DueAt ?? "",
        followUp1SentAt: input.followUp1SentAt ?? "",
        followUp2DueAt: input.followUp2DueAt ?? "",
        followUp2SentAt: input.followUp2SentAt ?? "",
        nextFollowUpDueAt: input.nextFollowUpDueAt ?? "",
        replyReceivedAt: input.replyReceivedAt ?? "",
        rejectionReason: input.rejectionReason ?? "",
        positiveNotes: input.positiveNotes ?? "",
        requestedDocuments: input.requestedDocuments ?? "",
        notes: input.notes ?? "",
        emailThreadId: input.emailThreadId ?? "",
        createdAt: isoNow(),
        updatedAt: isoNow(),
      } satisfies OpportunityProfessor)
    );
  },

  async markProfessorReply(folderId: string, professorId: string, outcome: string) {
    return (await callBridge<OpportunityProfessor>("MarkProfessorReply", folderId, professorId, outcome)) ?? api.updateOutreachStage(folderId, professorId, { outreachStage: "Reply received", latestOutcome: outcome, replyReceivedAt: isoNow() });
  },

  async markOpportunityPositive(folderId: string, professorId: string, notes: string) {
    return (await callBridge<OpportunityProfessor>("MarkOpportunityPositive", folderId, professorId, notes)) ?? api.markProfessorReply(folderId, professorId, "Positive");
  },

  async markOpportunityRejected(folderId: string, professorId: string, reason: string) {
    return (await callBridge<OpportunityProfessor>("MarkOpportunityRejected", folderId, professorId, reason)) ?? api.markProfessorReply(folderId, professorId, "Rejected");
  },

  async openPath(path: string) {
    await callBridge<void>("OpenPath", path);
  },


  async listPromptTemplates() {
    return (await callBridge<PromptTemplate[]>("ListPromptTemplates")) ?? devPromptTemplates;
  },

  async searchAll(query: string) {
    return (await callBridge<SearchResult[]>("SearchAll", query)) ?? [];
  },

  async getSettings() {
    return (
      (await callBridge<AppSettings>("GetSettings")) ?? {
        vaultRoot: "D:\\PhD_Command_Center",
        dbPath: "C:\\Users\\temp\\AppData\\Roaming\\PhD Scholarship Command Center\\command-center.sqlite",
        preferredChromeProfileDir: "",
        preferredChromeProfileName: "",
        preferredChromeProfileEmail: "",
      }
    );
  },

  async updateSettings(input: {
    vaultRoot: string;
    preferredChromeProfileDir?: string;
    preferredChromeProfileName?: string;
    preferredChromeProfileEmail?: string;
  }) {
    return (
      (await callBridge<AppSettings>("UpdateSettings", input)) ?? {
        vaultRoot: input.vaultRoot,
        dbPath: "C:\\Users\\temp\\AppData\\Roaming\\PhD Scholarship Command Center\\command-center.sqlite",
        preferredChromeProfileDir: input.preferredChromeProfileDir ?? "",
        preferredChromeProfileName: input.preferredChromeProfileName ?? "",
        preferredChromeProfileEmail: input.preferredChromeProfileEmail ?? "",
      }
    );
  },

  async listChromeProfiles() {
    return (await callBridge<ChromeProfile[]>("ListChromeProfiles")) ?? [];
  },

  async verifyVaultHealth() {
    return (await callBridge<VaultHealth>("VerifyVaultHealth")) ?? mockDashboard.vaultHealth;
  },

  async backupDatabase() {
    return (
      (await callBridge<BackupResult>("BackupDatabase")) ?? {
        path: "D:\\PhD_Command_Center\\00_SYSTEM\\database_backups\\command-center_demo.sqlite",
        createdAt: isoNow(),
      }
    );
  },

  async getMailSyncSettings(): Promise<MailSyncSettings> {
    return (
      (await callBridge<MailSyncSettings>("GetMailSyncSettings")) ?? {
        provider: "imap",
        emailAddress: "",
        gmailClientId: "",
        gmailClientSecretSet: false,
        imapHost: "imap.gmail.com",
        imapPort: 993,
        imapUsername: "",
        imapPasswordSet: false,
        syncEnabled: true,
        syncIntervalMinutes: 15,
        professorMatchMode: "known_contacts",
        lastSyncAt: "",
        statusMessage: "Mail sync is not configured yet.",
      }
    );
  },

  async updateMailSyncSettings(input: MailSyncSettingsInput) {
    return (await callBridge<MailSyncSettings>("UpdateMailSyncSettings", input)) ?? { ...(await api.getMailSyncSettings()), ...input, gmailClientSecretSet: Boolean(input.gmailClientSecret), imapPasswordSet: Boolean(input.imapPassword) };
  },

  async pullMailNow() {
    return (
      (await callBridge<MailSyncResult>("PullMailNow")) ?? {
        status: "configuration_checked",
        message: "Mail settings checked in browser preview. Live Gmail/IMAP polling is available only inside the Wails desktop runtime.",
        matchedProfessors: devProfessors.filter((professor) => professor.email).length,
        matchedUniversities: devUniversities.filter((university) => university.officialUrl || university.graduateResearchUrl || university.scholarshipUrl || university.applicationPortalUrl).length,
        matchedFolders: devFolders.filter((folder) => folder.primaryProfessorId).length,
        lastSyncAt: isoNow(),
      }
    );
  },
};

