export namespace models {
	
	export class AppSettings {
	    vaultRoot: string;
	    dbPath: string;
	    preferredChromeProfileDir: string;
	    preferredChromeProfileName: string;
	    preferredChromeProfileEmail: string;
	
	    static createFrom(source: any = {}) {
	        return new AppSettings(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.vaultRoot = source["vaultRoot"];
	        this.dbPath = source["dbPath"];
	        this.preferredChromeProfileDir = source["preferredChromeProfileDir"];
	        this.preferredChromeProfileName = source["preferredChromeProfileName"];
	        this.preferredChromeProfileEmail = source["preferredChromeProfileEmail"];
	    }
	}
	export class AppSettingsInput {
	    vaultRoot: string;
	    preferredChromeProfileDir: string;
	    preferredChromeProfileName: string;
	    preferredChromeProfileEmail: string;
	
	    static createFrom(source: any = {}) {
	        return new AppSettingsInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.vaultRoot = source["vaultRoot"];
	        this.preferredChromeProfileDir = source["preferredChromeProfileDir"];
	        this.preferredChromeProfileName = source["preferredChromeProfileName"];
	        this.preferredChromeProfileEmail = source["preferredChromeProfileEmail"];
	    }
	}
	export class ApplicationFolder {
	    id: string;
	    title: string;
	    displayTitleOverride: string;
	    nextActionGenerated: string;
	    nextActionManual: string;
	    nextActionSource: string;
	    sourceVerificationStatus: string;
	    countryId: string;
	    countryName: string;
	    universityId: string;
	    universityName: string;
	    departmentId: string;
	    departmentName: string;
	    programId: string;
	    programName: string;
	    programmeName: string;
	    programmeDegreeLevel: string;
	    programmeUrl: string;
	    programmeApplicationUrl: string;
	    programmeFundingUrl: string;
	    programmeIntake: string;
	    programmeRequirements: string;
	    programmeIeltsRequirement: string;
	    programmeGreRequirement: string;
	    programmeSupervisorRequired: boolean;
	    labId: string;
	    labName: string;
	    primaryProfessorId: string;
	    primaryProfessorName: string;
	    scholarshipId: string;
	    scholarshipName: string;
	    hasScholarship: boolean;
	    scholarshipFundingType: string;
	    scholarshipAmount: string;
	    scholarshipCoverage: string;
	    scholarshipEligibility: string;
	    scholarshipApplicationUrl: string;
	    scholarshipRequiredDocuments: string;
	    scholarshipDeadline: string;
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
	    legacyTitle: string;
	    sourceProgramId: string;
	    sourceScholarshipId: string;
	    createdAt: string;
	    updatedAt: string;
	
	    static createFrom(source: any = {}) {
	        return new ApplicationFolder(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.title = source["title"];
	        this.displayTitleOverride = source["displayTitleOverride"];
	        this.nextActionGenerated = source["nextActionGenerated"];
	        this.nextActionManual = source["nextActionManual"];
	        this.nextActionSource = source["nextActionSource"];
	        this.sourceVerificationStatus = source["sourceVerificationStatus"];
	        this.countryId = source["countryId"];
	        this.countryName = source["countryName"];
	        this.universityId = source["universityId"];
	        this.universityName = source["universityName"];
	        this.departmentId = source["departmentId"];
	        this.departmentName = source["departmentName"];
	        this.programId = source["programId"];
	        this.programName = source["programName"];
	        this.programmeName = source["programmeName"];
	        this.programmeDegreeLevel = source["programmeDegreeLevel"];
	        this.programmeUrl = source["programmeUrl"];
	        this.programmeApplicationUrl = source["programmeApplicationUrl"];
	        this.programmeFundingUrl = source["programmeFundingUrl"];
	        this.programmeIntake = source["programmeIntake"];
	        this.programmeRequirements = source["programmeRequirements"];
	        this.programmeIeltsRequirement = source["programmeIeltsRequirement"];
	        this.programmeGreRequirement = source["programmeGreRequirement"];
	        this.programmeSupervisorRequired = source["programmeSupervisorRequired"];
	        this.labId = source["labId"];
	        this.labName = source["labName"];
	        this.primaryProfessorId = source["primaryProfessorId"];
	        this.primaryProfessorName = source["primaryProfessorName"];
	        this.scholarshipId = source["scholarshipId"];
	        this.scholarshipName = source["scholarshipName"];
	        this.hasScholarship = source["hasScholarship"];
	        this.scholarshipFundingType = source["scholarshipFundingType"];
	        this.scholarshipAmount = source["scholarshipAmount"];
	        this.scholarshipCoverage = source["scholarshipCoverage"];
	        this.scholarshipEligibility = source["scholarshipEligibility"];
	        this.scholarshipApplicationUrl = source["scholarshipApplicationUrl"];
	        this.scholarshipRequiredDocuments = source["scholarshipRequiredDocuments"];
	        this.scholarshipDeadline = source["scholarshipDeadline"];
	        this.researchTopic = source["researchTopic"];
	        this.applicationStyle = source["applicationStyle"];
	        this.fundingStatus = source["fundingStatus"];
	        this.officialUrl = source["officialUrl"];
	        this.priority = source["priority"];
	        this.fitScore = source["fitScore"];
	        this.status = source["status"];
	        this.deadline = source["deadline"];
	        this.nextAction = source["nextAction"];
	        this.vaultPath = source["vaultPath"];
	        this.notes = source["notes"];
	        this.legacyTitle = source["legacyTitle"];
	        this.sourceProgramId = source["sourceProgramId"];
	        this.sourceScholarshipId = source["sourceScholarshipId"];
	        this.createdAt = source["createdAt"];
	        this.updatedAt = source["updatedAt"];
	    }
	}
	export class ChecklistItem {
	    label: string;
	    done: boolean;
	
	    static createFrom(source: any = {}) {
	        return new ChecklistItem(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.label = source["label"];
	        this.done = source["done"];
	    }
	}
	export class WorkflowAction {
	    key: string;
	    label: string;
	    state: string;
	    reason: string;
	    targetType: string;
	    targetId: string;
	
	    static createFrom(source: any = {}) {
	        return new WorkflowAction(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.key = source["key"];
	        this.label = source["label"];
	        this.state = source["state"];
	        this.reason = source["reason"];
	        this.targetType = source["targetType"];
	        this.targetId = source["targetId"];
	    }
	}
	export class OpportunityProfessor {
	    id: string;
	    folderId: string;
	    applicationId: string;
	    folderTitle: string;
	    applicationTitle: string;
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
	
	    static createFrom(source: any = {}) {
	        return new OpportunityProfessor(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.folderId = source["folderId"];
	        this.applicationId = source["applicationId"];
	        this.folderTitle = source["folderTitle"];
	        this.applicationTitle = source["applicationTitle"];
	        this.professorId = source["professorId"];
	        this.professorName = source["professorName"];
	        this.role = source["role"];
	        this.outreachStage = source["outreachStage"];
	        this.latestOutcome = source["latestOutcome"];
	        this.firstEmailSentAt = source["firstEmailSentAt"];
	        this.followUp1DueAt = source["followUp1DueAt"];
	        this.followUp1SentAt = source["followUp1SentAt"];
	        this.followUp2DueAt = source["followUp2DueAt"];
	        this.followUp2SentAt = source["followUp2SentAt"];
	        this.nextFollowUpDueAt = source["nextFollowUpDueAt"];
	        this.replyReceivedAt = source["replyReceivedAt"];
	        this.rejectionReason = source["rejectionReason"];
	        this.positiveNotes = source["positiveNotes"];
	        this.requestedDocuments = source["requestedDocuments"];
	        this.notes = source["notes"];
	        this.emailThreadId = source["emailThreadId"];
	        this.createdAt = source["createdAt"];
	        this.updatedAt = source["updatedAt"];
	    }
	}
	export class TimelineEvent {
	    id: string;
	    entityType: string;
	    entityId: string;
	    folderId: string;
	    applicationId: string;
	    eventType: string;
	    title: string;
	    description: string;
	    occurredAt: string;
	    createdAt: string;
	
	    static createFrom(source: any = {}) {
	        return new TimelineEvent(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.entityType = source["entityType"];
	        this.entityId = source["entityId"];
	        this.folderId = source["folderId"];
	        this.applicationId = source["applicationId"];
	        this.eventType = source["eventType"];
	        this.title = source["title"];
	        this.description = source["description"];
	        this.occurredAt = source["occurredAt"];
	        this.createdAt = source["createdAt"];
	    }
	}
	export class Task {
	    id: string;
	    title: string;
	    folderId: string;
	    applicationId: string;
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
	
	    static createFrom(source: any = {}) {
	        return new Task(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.title = source["title"];
	        this.folderId = source["folderId"];
	        this.applicationId = source["applicationId"];
	        this.professorId = source["professorId"];
	        this.relatedUniversityId = source["relatedUniversityId"];
	        this.relatedPaperId = source["relatedPaperId"];
	        this.relatedDocumentId = source["relatedDocumentId"];
	        this.emailThreadId = source["emailThreadId"];
	        this.dueDate = source["dueDate"];
	        this.priority = source["priority"];
	        this.actionType = source["actionType"];
	        this.actionKey = source["actionKey"];
	        this.generatedByRule = source["generatedByRule"];
	        this.lockedUntilStage = source["lockedUntilStage"];
	        this.dueRule = source["dueRule"];
	        this.status = source["status"];
	        this.notes = source["notes"];
	        this.completedAt = source["completedAt"];
	        this.cancelledReason = source["cancelledReason"];
	        this.createdAt = source["createdAt"];
	        this.updatedAt = source["updatedAt"];
	        this.relatedName = source["relatedName"];
	        this.relatedContext = source["relatedContext"];
	    }
	}
	export class Email {
	    id: string;
	    threadId: string;
	    folderId: string;
	    applicationId: string;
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
	
	    static createFrom(source: any = {}) {
	        return new Email(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.threadId = source["threadId"];
	        this.folderId = source["folderId"];
	        this.applicationId = source["applicationId"];
	        this.professorId = source["professorId"];
	        this.universityId = source["universityId"];
	        this.universityContactId = source["universityContactId"];
	        this.subject = source["subject"];
	        this.body = source["body"];
	        this.snippet = source["snippet"];
	        this.emailType = source["emailType"];
	        this.direction = source["direction"];
	        this.status = source["status"];
	        this.senderEmail = source["senderEmail"];
	        this.recipientEmails = source["recipientEmails"];
	        this.ccEmails = source["ccEmails"];
	        this.sentAt = source["sentAt"];
	        this.receivedAt = source["receivedAt"];
	        this.repliedAt = source["repliedAt"];
	        this.externalProvider = source["externalProvider"];
	        this.providerThreadId = source["providerThreadId"];
	        this.providerMessageId = source["providerMessageId"];
	        this.inReplyTo = source["inReplyTo"];
	        this.references = source["references"];
	        this.mailbox = source["mailbox"];
	        this.labels = source["labels"];
	        this.notes = source["notes"];
	        this.createdAt = source["createdAt"];
	        this.updatedAt = source["updatedAt"];
	    }
	}
	export class PublicationProfessor {
	    id: string;
	    fullName: string;
	    universityId: string;
	    universityName: string;
	
	    static createFrom(source: any = {}) {
	        return new PublicationProfessor(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.fullName = source["fullName"];
	        this.universityId = source["universityId"];
	        this.universityName = source["universityName"];
	    }
	}
	export class Publication {
	    id: string;
	    title: string;
	    abstract: string;
	    year: number;
	    journal: string;
	    conference: string;
	    publisher: string;
	    doi: string;
	    url: string;
	    citationCount: number;
	    authors: string;
	    keywords: string;
	    source: string;
	    pdfFilePath: string;
	    createdAt: string;
	    updatedAt: string;
	    relevanceScore: number;
	    readStatus: string;
	    useInEmail: boolean;
	    userNotes: string;
	    mainIdea: string;
	    whyRelevant: string;
	    methodsData: string;
	    emailMention: string;
	    researchGap: string;
	    professors: PublicationProfessor[];
	
	    static createFrom(source: any = {}) {
	        return new Publication(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.title = source["title"];
	        this.abstract = source["abstract"];
	        this.year = source["year"];
	        this.journal = source["journal"];
	        this.conference = source["conference"];
	        this.publisher = source["publisher"];
	        this.doi = source["doi"];
	        this.url = source["url"];
	        this.citationCount = source["citationCount"];
	        this.authors = source["authors"];
	        this.keywords = source["keywords"];
	        this.source = source["source"];
	        this.pdfFilePath = source["pdfFilePath"];
	        this.createdAt = source["createdAt"];
	        this.updatedAt = source["updatedAt"];
	        this.relevanceScore = source["relevanceScore"];
	        this.readStatus = source["readStatus"];
	        this.useInEmail = source["useInEmail"];
	        this.userNotes = source["userNotes"];
	        this.mainIdea = source["mainIdea"];
	        this.whyRelevant = source["whyRelevant"];
	        this.methodsData = source["methodsData"];
	        this.emailMention = source["emailMention"];
	        this.researchGap = source["researchGap"];
	        this.professors = this.convertValues(source["professors"], PublicationProfessor);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class DocumentVersion {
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
	    applicationId: string;
	    topic: string;
	    status: string;
	    createdAt: string;
	    updatedAt: string;
	    lastSentAt: string;
	    sentCount: number;
	
	    static createFrom(source: any = {}) {
	        return new DocumentVersion(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.documentId = source["documentId"];
	        this.documentType = source["documentType"];
	        this.baseTitle = source["baseTitle"];
	        this.versionName = source["versionName"];
	        this.filePath = source["filePath"];
	        this.fileHash = source["fileHash"];
	        this.fileType = source["fileType"];
	        this.countryId = source["countryId"];
	        this.universityId = source["universityId"];
	        this.programId = source["programId"];
	        this.professorId = source["professorId"];
	        this.folderId = source["folderId"];
	        this.applicationId = source["applicationId"];
	        this.topic = source["topic"];
	        this.status = source["status"];
	        this.createdAt = source["createdAt"];
	        this.updatedAt = source["updatedAt"];
	        this.lastSentAt = source["lastSentAt"];
	        this.sentCount = source["sentCount"];
	    }
	}
	export class Professor {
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
	
	    static createFrom(source: any = {}) {
	        return new Professor(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.fullName = source["fullName"];
	        this.title = source["title"];
	        this.universityId = source["universityId"];
	        this.universityName = source["universityName"];
	        this.departmentId = source["departmentId"];
	        this.departmentName = source["departmentName"];
	        this.email = source["email"];
	        this.phone = source["phone"];
	        this.officeLocation = source["officeLocation"];
	        this.profilePhotoUrl = source["profilePhotoUrl"];
	        this.profilePhotoPath = source["profilePhotoPath"];
	        this.officialProfileUrl = source["officialProfileUrl"];
	        this.biography = source["biography"];
	        this.researchInterests = source["researchInterests"];
	        this.supervisionStatus = source["supervisionStatus"];
	        this.fundingStatus = source["fundingStatus"];
	        this.fitScore = source["fitScore"];
	        this.outreachStatus = source["outreachStatus"];
	        this.vaultPath = source["vaultPath"];
	        this.personalNotes = source["personalNotes"];
	        this.lastCheckedAt = source["lastCheckedAt"];
	        this.createdAt = source["createdAt"];
	        this.updatedAt = source["updatedAt"];
	    }
	}
	export class ApplicationFolderDetail {
	    folder: ApplicationFolder;
	    professors: Professor[];
	    documents: DocumentVersion[];
	    publications: Publication[];
	    emails: Email[];
	    tasks: Task[];
	    timeline: TimelineEvent[];
	    professorOutreach: OpportunityProfessor[];
	    actionRoadmap: WorkflowAction[];
	    completenessChecks: ChecklistItem[];
	    sourceEvidenceCount: number;
	
	    static createFrom(source: any = {}) {
	        return new ApplicationFolderDetail(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.folder = this.convertValues(source["folder"], ApplicationFolder);
	        this.professors = this.convertValues(source["professors"], Professor);
	        this.documents = this.convertValues(source["documents"], DocumentVersion);
	        this.publications = this.convertValues(source["publications"], Publication);
	        this.emails = this.convertValues(source["emails"], Email);
	        this.tasks = this.convertValues(source["tasks"], Task);
	        this.timeline = this.convertValues(source["timeline"], TimelineEvent);
	        this.professorOutreach = this.convertValues(source["professorOutreach"], OpportunityProfessor);
	        this.actionRoadmap = this.convertValues(source["actionRoadmap"], WorkflowAction);
	        this.completenessChecks = this.convertValues(source["completenessChecks"], ChecklistItem);
	        this.sourceEvidenceCount = source["sourceEvidenceCount"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class ApplicationFolderInput {
	    title: string;
	    displayTitleOverride: string;
	    nextActionManual: string;
	    nextActionSource: string;
	    countryId: string;
	    countryName: string;
	    universityId: string;
	    universityName: string;
	    departmentId: string;
	    programId: string;
	    programName: string;
	    programmeName: string;
	    programmeDegreeLevel: string;
	    programmeUrl: string;
	    programmeApplicationUrl: string;
	    programmeFundingUrl: string;
	    programmeIntake: string;
	    programmeRequirements: string;
	    programmeIeltsRequirement: string;
	    programmeGreRequirement: string;
	    programmeSupervisorRequired: boolean;
	    labId: string;
	    primaryProfessorId: string;
	    professorName: string;
	    scholarshipId: string;
	    scholarshipName: string;
	    hasScholarship: boolean;
	    scholarshipFundingType: string;
	    scholarshipAmount: string;
	    scholarshipCoverage: string;
	    scholarshipEligibility: string;
	    scholarshipApplicationUrl: string;
	    scholarshipRequiredDocuments: string;
	    scholarshipDeadline: string;
	    researchTopic: string;
	    applicationStyle: string;
	    fundingStatus: string;
	    officialUrl: string;
	    priority: string;
	    fitScore: number;
	    status: string;
	    deadline: string;
	    nextAction: string;
	    notes: string;
	    legacyTitle: string;
	    sourceProgramId: string;
	    sourceScholarshipId: string;
	
	    static createFrom(source: any = {}) {
	        return new ApplicationFolderInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.title = source["title"];
	        this.displayTitleOverride = source["displayTitleOverride"];
	        this.nextActionManual = source["nextActionManual"];
	        this.nextActionSource = source["nextActionSource"];
	        this.countryId = source["countryId"];
	        this.countryName = source["countryName"];
	        this.universityId = source["universityId"];
	        this.universityName = source["universityName"];
	        this.departmentId = source["departmentId"];
	        this.programId = source["programId"];
	        this.programName = source["programName"];
	        this.programmeName = source["programmeName"];
	        this.programmeDegreeLevel = source["programmeDegreeLevel"];
	        this.programmeUrl = source["programmeUrl"];
	        this.programmeApplicationUrl = source["programmeApplicationUrl"];
	        this.programmeFundingUrl = source["programmeFundingUrl"];
	        this.programmeIntake = source["programmeIntake"];
	        this.programmeRequirements = source["programmeRequirements"];
	        this.programmeIeltsRequirement = source["programmeIeltsRequirement"];
	        this.programmeGreRequirement = source["programmeGreRequirement"];
	        this.programmeSupervisorRequired = source["programmeSupervisorRequired"];
	        this.labId = source["labId"];
	        this.primaryProfessorId = source["primaryProfessorId"];
	        this.professorName = source["professorName"];
	        this.scholarshipId = source["scholarshipId"];
	        this.scholarshipName = source["scholarshipName"];
	        this.hasScholarship = source["hasScholarship"];
	        this.scholarshipFundingType = source["scholarshipFundingType"];
	        this.scholarshipAmount = source["scholarshipAmount"];
	        this.scholarshipCoverage = source["scholarshipCoverage"];
	        this.scholarshipEligibility = source["scholarshipEligibility"];
	        this.scholarshipApplicationUrl = source["scholarshipApplicationUrl"];
	        this.scholarshipRequiredDocuments = source["scholarshipRequiredDocuments"];
	        this.scholarshipDeadline = source["scholarshipDeadline"];
	        this.researchTopic = source["researchTopic"];
	        this.applicationStyle = source["applicationStyle"];
	        this.fundingStatus = source["fundingStatus"];
	        this.officialUrl = source["officialUrl"];
	        this.priority = source["priority"];
	        this.fitScore = source["fitScore"];
	        this.status = source["status"];
	        this.deadline = source["deadline"];
	        this.nextAction = source["nextAction"];
	        this.notes = source["notes"];
	        this.legacyTitle = source["legacyTitle"];
	        this.sourceProgramId = source["sourceProgramId"];
	        this.sourceScholarshipId = source["sourceScholarshipId"];
	    }
	}
	export class AttachmentPackInput {
	    folderId: string;
	    applicationId: string;
	    professorId: string;
	    universityId: string;
	    universityContactId: string;
	    stage: string;
	    selectedAttachmentIds: string[];
	
	    static createFrom(source: any = {}) {
	        return new AttachmentPackInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.folderId = source["folderId"];
	        this.applicationId = source["applicationId"];
	        this.professorId = source["professorId"];
	        this.universityId = source["universityId"];
	        this.universityContactId = source["universityContactId"];
	        this.stage = source["stage"];
	        this.selectedAttachmentIds = source["selectedAttachmentIds"];
	    }
	}
	export class AttachmentPackResult {
	    filePaths: string[];
	    packPath: string;
	    tempDir: string;
	    copiedToClipboard: boolean;
	    clipboardMode: string;
	    unsupportedReason: string;
	    message: string;
	    selectedFileCount: number;
	    selectedTotalBytes: number;
	
	    static createFrom(source: any = {}) {
	        return new AttachmentPackResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.filePaths = source["filePaths"];
	        this.packPath = source["packPath"];
	        this.tempDir = source["tempDir"];
	        this.copiedToClipboard = source["copiedToClipboard"];
	        this.clipboardMode = source["clipboardMode"];
	        this.unsupportedReason = source["unsupportedReason"];
	        this.message = source["message"];
	        this.selectedFileCount = source["selectedFileCount"];
	        this.selectedTotalBytes = source["selectedTotalBytes"];
	    }
	}
	export class BackupResult {
	    path: string;
	    createdAt: string;
	
	    static createFrom(source: any = {}) {
	        return new BackupResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.path = source["path"];
	        this.createdAt = source["createdAt"];
	    }
	}
	export class BuildAIPromptInput {
	    folderId: string;
	    applicationId: string;
	    professorId: string;
	    universityId: string;
	    universityContactId: string;
	    stage: string;
	    selectedAiAnalysisAttachmentIds: string[];
	    selectedOutgoingAttachmentIds: string[];
	    extraInstructions: string;
	
	    static createFrom(source: any = {}) {
	        return new BuildAIPromptInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.folderId = source["folderId"];
	        this.applicationId = source["applicationId"];
	        this.professorId = source["professorId"];
	        this.universityId = source["universityId"];
	        this.universityContactId = source["universityContactId"];
	        this.stage = source["stage"];
	        this.selectedAiAnalysisAttachmentIds = source["selectedAiAnalysisAttachmentIds"];
	        this.selectedOutgoingAttachmentIds = source["selectedOutgoingAttachmentIds"];
	        this.extraInstructions = source["extraInstructions"];
	    }
	}
	export class BuildPaperAIPromptInput {
	    publicationId: string;
	    folderId: string;
	    applicationId: string;
	    extraInstructions: string;
	
	    static createFrom(source: any = {}) {
	        return new BuildPaperAIPromptInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.publicationId = source["publicationId"];
	        this.folderId = source["folderId"];
	        this.applicationId = source["applicationId"];
	        this.extraInstructions = source["extraInstructions"];
	    }
	}
	export class ChatGPTOpenResult {
	    url: string;
	    copiedToClipboard: boolean;
	    promptTooLarge: boolean;
	    message: string;
	    encodedPromptBytes: number;
	
	    static createFrom(source: any = {}) {
	        return new ChatGPTOpenResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.url = source["url"];
	        this.copiedToClipboard = source["copiedToClipboard"];
	        this.promptTooLarge = source["promptTooLarge"];
	        this.message = source["message"];
	        this.encodedPromptBytes = source["encodedPromptBytes"];
	    }
	}
	
	export class ChromeProfile {
	    profileDir: string;
	    name: string;
	    email: string;
	    userDataDir: string;
	
	    static createFrom(source: any = {}) {
	        return new ChromeProfile(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.profileDir = source["profileDir"];
	        this.name = source["name"];
	        this.email = source["email"];
	        this.userDataDir = source["userDataDir"];
	    }
	}
	export class VaultHealth {
	    vaultLocation: string;
	    lastSync: string;
	    unsyncedCount: number;
	    databaseBackup: string;
	    folderMirror: string;
	    brokenLinks: number;
	
	    static createFrom(source: any = {}) {
	        return new VaultHealth(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.vaultLocation = source["vaultLocation"];
	        this.lastSync = source["lastSync"];
	        this.unsyncedCount = source["unsyncedCount"];
	        this.databaseBackup = source["databaseBackup"];
	        this.folderMirror = source["folderMirror"];
	        this.brokenLinks = source["brokenLinks"];
	    }
	}
	export class DocumentAlert {
	    title: string;
	    context: string;
	    severity: string;
	    folderId: string;
	
	    static createFrom(source: any = {}) {
	        return new DocumentAlert(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.title = source["title"];
	        this.context = source["context"];
	        this.severity = source["severity"];
	        this.folderId = source["folderId"];
	    }
	}
	export class ResearchMapItem {
	    country: string;
	    folderCount: number;
	    professorCount: number;
	    positiveReplies: number;
	    appliedCount: number;
	
	    static createFrom(source: any = {}) {
	        return new ResearchMapItem(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.country = source["country"];
	        this.folderCount = source["folderCount"];
	        this.professorCount = source["professorCount"];
	        this.positiveReplies = source["positiveReplies"];
	        this.appliedCount = source["appliedCount"];
	    }
	}
	export class EmailUpdate {
	    title: string;
	    context: string;
	    status: string;
	    occurredAt: string;
	    professorId: string;
	    folderId: string;
	    threadId: string;
	
	    static createFrom(source: any = {}) {
	        return new EmailUpdate(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.title = source["title"];
	        this.context = source["context"];
	        this.status = source["status"];
	        this.occurredAt = source["occurredAt"];
	        this.professorId = source["professorId"];
	        this.folderId = source["folderId"];
	        this.threadId = source["threadId"];
	    }
	}
	export class PipelineItem {
	    status: string;
	    count: number;
	    tone: string;
	
	    static createFrom(source: any = {}) {
	        return new PipelineItem(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.status = source["status"];
	        this.count = source["count"];
	        this.tone = source["tone"];
	    }
	}
	export class DashboardStat {
	    label: string;
	    value: number;
	    tone: string;
	    filter: string;
	
	    static createFrom(source: any = {}) {
	        return new DashboardStat(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.label = source["label"];
	        this.value = source["value"];
	        this.tone = source["tone"];
	        this.filter = source["filter"];
	    }
	}
	export class DashboardData {
	    stats: DashboardStat[];
	    pipeline: PipelineItem[];
	    todayActions: Task[];
	    emailUpdates: EmailUpdate[];
	    activeFolders: ApplicationFolder[];
	    researchMap: ResearchMapItem[];
	    documentAlerts: DocumentAlert[];
	    recentActivity: TimelineEvent[];
	    vaultHealth: VaultHealth;
	
	    static createFrom(source: any = {}) {
	        return new DashboardData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.stats = this.convertValues(source["stats"], DashboardStat);
	        this.pipeline = this.convertValues(source["pipeline"], PipelineItem);
	        this.todayActions = this.convertValues(source["todayActions"], Task);
	        this.emailUpdates = this.convertValues(source["emailUpdates"], EmailUpdate);
	        this.activeFolders = this.convertValues(source["activeFolders"], ApplicationFolder);
	        this.researchMap = this.convertValues(source["researchMap"], ResearchMapItem);
	        this.documentAlerts = this.convertValues(source["documentAlerts"], DocumentAlert);
	        this.recentActivity = this.convertValues(source["recentActivity"], TimelineEvent);
	        this.vaultHealth = this.convertValues(source["vaultHealth"], VaultHealth);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	
	
	export class DocumentVersionInput {
	    documentType: string;
	    baseTitle: string;
	    versionName: string;
	    filePath: string;
	    fileType: string;
	    countryId: string;
	    universityId: string;
	    programId: string;
	    professorId: string;
	    folderId: string;
	    applicationId: string;
	    topic: string;
	    status: string;
	    notes: string;
	
	    static createFrom(source: any = {}) {
	        return new DocumentVersionInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.documentType = source["documentType"];
	        this.baseTitle = source["baseTitle"];
	        this.versionName = source["versionName"];
	        this.filePath = source["filePath"];
	        this.fileType = source["fileType"];
	        this.countryId = source["countryId"];
	        this.universityId = source["universityId"];
	        this.programId = source["programId"];
	        this.professorId = source["professorId"];
	        this.folderId = source["folderId"];
	        this.applicationId = source["applicationId"];
	        this.topic = source["topic"];
	        this.status = source["status"];
	        this.notes = source["notes"];
	    }
	}
	
	export class EmailAttachmentOption {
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
	
	    static createFrom(source: any = {}) {
	        return new EmailAttachmentOption(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.kind = source["kind"];
	        this.category = source["category"];
	        this.label = source["label"];
	        this.displayName = source["displayName"];
	        this.filePath = source["filePath"];
	        this.mimeType = source["mimeType"];
	        this.sizeBytes = source["sizeBytes"];
	        this.exists = source["exists"];
	        this.defaultSelected = source["defaultSelected"];
	    }
	}
	export class Scholarship {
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
	
	    static createFrom(source: any = {}) {
	        return new Scholarship(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.scholarshipName = source["scholarshipName"];
	        this.countryId = source["countryId"];
	        this.countryName = source["countryName"];
	        this.universityId = source["universityId"];
	        this.universityName = source["universityName"];
	        this.programId = source["programId"];
	        this.programName = source["programName"];
	        this.fundingType = source["fundingType"];
	        this.amount = source["amount"];
	        this.coverage = source["coverage"];
	        this.eligibility = source["eligibility"];
	        this.deadline = source["deadline"];
	        this.officialUrl = source["officialUrl"];
	        this.applicationUrl = source["applicationUrl"];
	        this.requiredDocuments = source["requiredDocuments"];
	        this.status = source["status"];
	        this.notes = source["notes"];
	        this.createdAt = source["createdAt"];
	        this.updatedAt = source["updatedAt"];
	    }
	}
	export class Program {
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
	
	    static createFrom(source: any = {}) {
	        return new Program(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.programName = source["programName"];
	        this.degreeLevel = source["degreeLevel"];
	        this.universityId = source["universityId"];
	        this.universityName = source["universityName"];
	        this.departmentId = source["departmentId"];
	        this.departmentName = source["departmentName"];
	        this.officialUrl = source["officialUrl"];
	        this.applicationUrl = source["applicationUrl"];
	        this.fundingUrl = source["fundingUrl"];
	        this.deadline = source["deadline"];
	        this.intake = source["intake"];
	        this.requirements = source["requirements"];
	        this.ieltsRequirement = source["ieltsRequirement"];
	        this.greRequirement = source["greRequirement"];
	        this.supervisorRequired = source["supervisorRequired"];
	        this.applicationStyle = source["applicationStyle"];
	        this.notes = source["notes"];
	        this.status = source["status"];
	        this.createdAt = source["createdAt"];
	        this.updatedAt = source["updatedAt"];
	    }
	}
	export class UniversityContact {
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
	
	    static createFrom(source: any = {}) {
	        return new UniversityContact(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.universityId = source["universityId"];
	        this.universityName = source["universityName"];
	        this.label = source["label"];
	        this.email = source["email"];
	        this.contactType = source["contactType"];
	        this.notes = source["notes"];
	        this.linkedEmailThreadId = source["linkedEmailThreadId"];
	        this.createdAt = source["createdAt"];
	        this.updatedAt = source["updatedAt"];
	    }
	}
	export class University {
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
	
	    static createFrom(source: any = {}) {
	        return new University(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.name = source["name"];
	        this.countryId = source["countryId"];
	        this.countryName = source["countryName"];
	        this.city = source["city"];
	        this.state = source["state"];
	        this.logoImagePath = source["logoImagePath"];
	        this.coverImagePath = source["coverImagePath"];
	        this.officialUrl = source["officialUrl"];
	        this.graduateResearchUrl = source["graduateResearchUrl"];
	        this.scholarshipUrl = source["scholarshipUrl"];
	        this.applicationPortalUrl = source["applicationPortalUrl"];
	        this.applicationStyle = source["applicationStyle"];
	        this.priority = source["priority"];
	        this.status = source["status"];
	        this.vaultPath = source["vaultPath"];
	        this.notes = source["notes"];
	        this.createdAt = source["createdAt"];
	        this.updatedAt = source["updatedAt"];
	    }
	}
	export class EmailContextResult {
	    stage: string;
	    folder: ApplicationFolder;
	    professor: Professor;
	    university: University;
	    universityContact: UniversityContact;
	    program: Program;
	    scholarship: Scholarship;
	    documents: DocumentVersion[];
	    publications: Publication[];
	    recentEmails: Email[];
	    outreach: OpportunityProfessor;
	    aiAnalysisAttachments: EmailAttachmentOption[];
	    outgoingAttachments: EmailAttachmentOption[];
	    defaultTo: string[];
	    contextJson: string;
	
	    static createFrom(source: any = {}) {
	        return new EmailContextResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.stage = source["stage"];
	        this.folder = this.convertValues(source["folder"], ApplicationFolder);
	        this.professor = this.convertValues(source["professor"], Professor);
	        this.university = this.convertValues(source["university"], University);
	        this.universityContact = this.convertValues(source["universityContact"], UniversityContact);
	        this.program = this.convertValues(source["program"], Program);
	        this.scholarship = this.convertValues(source["scholarship"], Scholarship);
	        this.documents = this.convertValues(source["documents"], DocumentVersion);
	        this.publications = this.convertValues(source["publications"], Publication);
	        this.recentEmails = this.convertValues(source["recentEmails"], Email);
	        this.outreach = this.convertValues(source["outreach"], OpportunityProfessor);
	        this.aiAnalysisAttachments = this.convertValues(source["aiAnalysisAttachments"], EmailAttachmentOption);
	        this.outgoingAttachments = this.convertValues(source["outgoingAttachments"], EmailAttachmentOption);
	        this.defaultTo = source["defaultTo"];
	        this.contextJson = source["contextJson"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class EmailInput {
	    folderId: string;
	    applicationId: string;
	    professorId: string;
	    universityId: string;
	    universityContactId: string;
	    subject: string;
	    body: string;
	    emailType: string;
	    direction: string;
	    status: string;
	    senderEmail: string;
	    recipientEmails: string;
	    ccEmails: string;
	    sentAt: string;
	    receivedAt: string;
	    repliedAt: string;
	    notes: string;
	
	    static createFrom(source: any = {}) {
	        return new EmailInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.folderId = source["folderId"];
	        this.applicationId = source["applicationId"];
	        this.professorId = source["professorId"];
	        this.universityId = source["universityId"];
	        this.universityContactId = source["universityContactId"];
	        this.subject = source["subject"];
	        this.body = source["body"];
	        this.emailType = source["emailType"];
	        this.direction = source["direction"];
	        this.status = source["status"];
	        this.senderEmail = source["senderEmail"];
	        this.recipientEmails = source["recipientEmails"];
	        this.ccEmails = source["ccEmails"];
	        this.sentAt = source["sentAt"];
	        this.receivedAt = source["receivedAt"];
	        this.repliedAt = source["repliedAt"];
	        this.notes = source["notes"];
	    }
	}
	export class EmailPreviewInput {
	    subject: string;
	    bodyMarkdown: string;
	
	    static createFrom(source: any = {}) {
	        return new EmailPreviewInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.subject = source["subject"];
	        this.bodyMarkdown = source["bodyMarkdown"];
	    }
	}
	export class EmailPreviewResult {
	    subject: string;
	    bodyPlainText: string;
	    bodyHtml: string;
	
	    static createFrom(source: any = {}) {
	        return new EmailPreviewResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.subject = source["subject"];
	        this.bodyPlainText = source["bodyPlainText"];
	        this.bodyHtml = source["bodyHtml"];
	    }
	}
	
	export class GmailDraftResult {
	    status: string;
	    message: string;
	
	    static createFrom(source: any = {}) {
	        return new GmailDraftResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.status = source["status"];
	        this.message = source["message"];
	    }
	}
	export class Lab {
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
	
	    static createFrom(source: any = {}) {
	        return new Lab(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.labName = source["labName"];
	        this.universityId = source["universityId"];
	        this.universityName = source["universityName"];
	        this.departmentId = source["departmentId"];
	        this.departmentName = source["departmentName"];
	        this.officialUrl = source["officialUrl"];
	        this.researchAreas = source["researchAreas"];
	        this.directorProfessorId = source["directorProfessorId"];
	        this.directorName = source["directorName"];
	        this.members = source["members"];
	        this.currentProjects = source["currentProjects"];
	        this.fundingNotes = source["fundingNotes"];
	        this.status = source["status"];
	        this.notes = source["notes"];
	        this.createdAt = source["createdAt"];
	        this.updatedAt = source["updatedAt"];
	    }
	}
	export class LabInput {
	    labName: string;
	    universityId: string;
	    universityName: string;
	    departmentId: string;
	    officialUrl: string;
	    researchAreas: string;
	    directorProfessorId: string;
	    members: string;
	    currentProjects: string;
	    fundingNotes: string;
	    status: string;
	    notes: string;
	
	    static createFrom(source: any = {}) {
	        return new LabInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.labName = source["labName"];
	        this.universityId = source["universityId"];
	        this.universityName = source["universityName"];
	        this.departmentId = source["departmentId"];
	        this.officialUrl = source["officialUrl"];
	        this.researchAreas = source["researchAreas"];
	        this.directorProfessorId = source["directorProfessorId"];
	        this.members = source["members"];
	        this.currentProjects = source["currentProjects"];
	        this.fundingNotes = source["fundingNotes"];
	        this.status = source["status"];
	        this.notes = source["notes"];
	    }
	}
	export class MailSyncResult {
	    status: string;
	    message: string;
	    matchedProfessors: number;
	    matchedUniversities: number;
	    matchedFolders: number;
	    lastSyncAt: string;
	
	    static createFrom(source: any = {}) {
	        return new MailSyncResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.status = source["status"];
	        this.message = source["message"];
	        this.matchedProfessors = source["matchedProfessors"];
	        this.matchedUniversities = source["matchedUniversities"];
	        this.matchedFolders = source["matchedFolders"];
	        this.lastSyncAt = source["lastSyncAt"];
	    }
	}
	export class MailSyncSettings {
	    provider: string;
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
	
	    static createFrom(source: any = {}) {
	        return new MailSyncSettings(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.provider = source["provider"];
	        this.emailAddress = source["emailAddress"];
	        this.gmailClientId = source["gmailClientId"];
	        this.gmailClientSecretSet = source["gmailClientSecretSet"];
	        this.imapHost = source["imapHost"];
	        this.imapPort = source["imapPort"];
	        this.imapUsername = source["imapUsername"];
	        this.imapPasswordSet = source["imapPasswordSet"];
	        this.syncEnabled = source["syncEnabled"];
	        this.syncIntervalMinutes = source["syncIntervalMinutes"];
	        this.professorMatchMode = source["professorMatchMode"];
	        this.lastSyncAt = source["lastSyncAt"];
	        this.statusMessage = source["statusMessage"];
	    }
	}
	export class MailSyncSettingsInput {
	    provider: string;
	    emailAddress: string;
	    gmailClientId: string;
	    gmailClientSecret: string;
	    imapHost: string;
	    imapPort: number;
	    imapUsername: string;
	    imapPassword: string;
	    syncEnabled: boolean;
	    syncIntervalMinutes: number;
	    professorMatchMode: string;
	
	    static createFrom(source: any = {}) {
	        return new MailSyncSettingsInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.provider = source["provider"];
	        this.emailAddress = source["emailAddress"];
	        this.gmailClientId = source["gmailClientId"];
	        this.gmailClientSecret = source["gmailClientSecret"];
	        this.imapHost = source["imapHost"];
	        this.imapPort = source["imapPort"];
	        this.imapUsername = source["imapUsername"];
	        this.imapPassword = source["imapPassword"];
	        this.syncEnabled = source["syncEnabled"];
	        this.syncIntervalMinutes = source["syncIntervalMinutes"];
	        this.professorMatchMode = source["professorMatchMode"];
	    }
	}
	
	export class OpportunityProfessorInput {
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
	
	    static createFrom(source: any = {}) {
	        return new OpportunityProfessorInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.role = source["role"];
	        this.outreachStage = source["outreachStage"];
	        this.latestOutcome = source["latestOutcome"];
	        this.firstEmailSentAt = source["firstEmailSentAt"];
	        this.followUp1DueAt = source["followUp1DueAt"];
	        this.followUp1SentAt = source["followUp1SentAt"];
	        this.followUp2DueAt = source["followUp2DueAt"];
	        this.followUp2SentAt = source["followUp2SentAt"];
	        this.nextFollowUpDueAt = source["nextFollowUpDueAt"];
	        this.replyReceivedAt = source["replyReceivedAt"];
	        this.rejectionReason = source["rejectionReason"];
	        this.positiveNotes = source["positiveNotes"];
	        this.requestedDocuments = source["requestedDocuments"];
	        this.notes = source["notes"];
	        this.emailThreadId = source["emailThreadId"];
	    }
	}
	
	export class PrepareEmailContextInput {
	    folderId: string;
	    applicationId: string;
	    professorId: string;
	    universityId: string;
	    universityContactId: string;
	    stage: string;
	
	    static createFrom(source: any = {}) {
	        return new PrepareEmailContextInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.folderId = source["folderId"];
	        this.applicationId = source["applicationId"];
	        this.professorId = source["professorId"];
	        this.universityId = source["universityId"];
	        this.universityContactId = source["universityContactId"];
	        this.stage = source["stage"];
	    }
	}
	
	export class ProfessorLink {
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
	
	    static createFrom(source: any = {}) {
	        return new ProfessorLink(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.professorId = source["professorId"];
	        this.category = source["category"];
	        this.linkType = source["linkType"];
	        this.url = source["url"];
	        this.label = source["label"];
	        this.sourceUrl = source["sourceUrl"];
	        this.verificationStatus = source["verificationStatus"];
	        this.isPrimary = source["isPrimary"];
	        this.lastCheckedAt = source["lastCheckedAt"];
	        this.createdAt = source["createdAt"];
	        this.updatedAt = source["updatedAt"];
	    }
	}
	export class ProfessorDetail {
	    professor: Professor;
	    links: ProfessorLink[];
	    folders: ApplicationFolder[];
	    opportunityOutreach: OpportunityProfessor[];
	    papers: Publication[];
	    emails: Email[];
	    documents: DocumentVersion[];
	    timeline: TimelineEvent[];
	
	    static createFrom(source: any = {}) {
	        return new ProfessorDetail(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.professor = this.convertValues(source["professor"], Professor);
	        this.links = this.convertValues(source["links"], ProfessorLink);
	        this.folders = this.convertValues(source["folders"], ApplicationFolder);
	        this.opportunityOutreach = this.convertValues(source["opportunityOutreach"], OpportunityProfessor);
	        this.papers = this.convertValues(source["papers"], Publication);
	        this.emails = this.convertValues(source["emails"], Email);
	        this.documents = this.convertValues(source["documents"], DocumentVersion);
	        this.timeline = this.convertValues(source["timeline"], TimelineEvent);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class PublicationInput {
	    title: string;
	    abstract: string;
	    year: number;
	    journal: string;
	    conference: string;
	    publisher: string;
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
	    folderId: string;
	    professorId: string;
	    professorIds?: string[];
	
	    static createFrom(source: any = {}) {
	        return new PublicationInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.title = source["title"];
	        this.abstract = source["abstract"];
	        this.year = source["year"];
	        this.journal = source["journal"];
	        this.conference = source["conference"];
	        this.publisher = source["publisher"];
	        this.doi = source["doi"];
	        this.url = source["url"];
	        this.citationCount = source["citationCount"];
	        this.authors = source["authors"];
	        this.keywords = source["keywords"];
	        this.source = source["source"];
	        this.pdfFilePath = source["pdfFilePath"];
	        this.relevanceScore = source["relevanceScore"];
	        this.readStatus = source["readStatus"];
	        this.useInEmail = source["useInEmail"];
	        this.userNotes = source["userNotes"];
	        this.mainIdea = source["mainIdea"];
	        this.whyRelevant = source["whyRelevant"];
	        this.methodsData = source["methodsData"];
	        this.emailMention = source["emailMention"];
	        this.researchGap = source["researchGap"];
	        this.folderId = source["folderId"];
	        this.professorId = source["professorId"];
	        this.professorIds = source["professorIds"];
	    }
	}
	export class ProfessorLinkInput {
	    category: string;
	    linkType: string;
	    url: string;
	    label: string;
	    sourceUrl: string;
	    verificationStatus: string;
	    isPrimary: boolean;
	
	    static createFrom(source: any = {}) {
	        return new ProfessorLinkInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.category = source["category"];
	        this.linkType = source["linkType"];
	        this.url = source["url"];
	        this.label = source["label"];
	        this.sourceUrl = source["sourceUrl"];
	        this.verificationStatus = source["verificationStatus"];
	        this.isPrimary = source["isPrimary"];
	    }
	}
	export class ProfessorInput {
	    existingProfessorId: string;
	    fullName: string;
	    title: string;
	    universityId: string;
	    universityName: string;
	    departmentId: string;
	    email: string;
	    phone: string;
	    officeLocation: string;
	    profilePhotoUrl: string;
	    officialProfileUrl: string;
	    biography: string;
	    researchInterests: string;
	    supervisionStatus: string;
	    fundingStatus: string;
	    fitScore: number;
	    outreachStatus: string;
	    personalNotes: string;
	    links?: ProfessorLinkInput[];
	    publications?: PublicationInput[];
	
	    static createFrom(source: any = {}) {
	        return new ProfessorInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.existingProfessorId = source["existingProfessorId"];
	        this.fullName = source["fullName"];
	        this.title = source["title"];
	        this.universityId = source["universityId"];
	        this.universityName = source["universityName"];
	        this.departmentId = source["departmentId"];
	        this.email = source["email"];
	        this.phone = source["phone"];
	        this.officeLocation = source["officeLocation"];
	        this.profilePhotoUrl = source["profilePhotoUrl"];
	        this.officialProfileUrl = source["officialProfileUrl"];
	        this.biography = source["biography"];
	        this.researchInterests = source["researchInterests"];
	        this.supervisionStatus = source["supervisionStatus"];
	        this.fundingStatus = source["fundingStatus"];
	        this.fitScore = source["fitScore"];
	        this.outreachStatus = source["outreachStatus"];
	        this.personalNotes = source["personalNotes"];
	        this.links = this.convertValues(source["links"], ProfessorLinkInput);
	        this.publications = this.convertValues(source["publications"], PublicationInput);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	
	
	export class ProgramInput {
	    programName: string;
	    degreeLevel: string;
	    universityId: string;
	    universityName: string;
	    departmentId: string;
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
	
	    static createFrom(source: any = {}) {
	        return new ProgramInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.programName = source["programName"];
	        this.degreeLevel = source["degreeLevel"];
	        this.universityId = source["universityId"];
	        this.universityName = source["universityName"];
	        this.departmentId = source["departmentId"];
	        this.officialUrl = source["officialUrl"];
	        this.applicationUrl = source["applicationUrl"];
	        this.fundingUrl = source["fundingUrl"];
	        this.deadline = source["deadline"];
	        this.intake = source["intake"];
	        this.requirements = source["requirements"];
	        this.ieltsRequirement = source["ieltsRequirement"];
	        this.greRequirement = source["greRequirement"];
	        this.supervisorRequired = source["supervisorRequired"];
	        this.applicationStyle = source["applicationStyle"];
	        this.notes = source["notes"];
	        this.status = source["status"];
	    }
	}
	export class PromptResult {
	    prompt: string;
	    encodedLength: number;
	    hasAttachments: boolean;
	    attachmentSummary: string;
	
	    static createFrom(source: any = {}) {
	        return new PromptResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.prompt = source["prompt"];
	        this.encodedLength = source["encodedLength"];
	        this.hasAttachments = source["hasAttachments"];
	        this.attachmentSummary = source["attachmentSummary"];
	    }
	}
	export class PromptTemplate {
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
	
	    static createFrom(source: any = {}) {
	        return new PromptTemplate(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.name = source["name"];
	        this.entityType = source["entityType"];
	        this.description = source["description"];
	        this.systemInstruction = source["systemInstruction"];
	        this.userPromptTemplate = source["userPromptTemplate"];
	        this.jsonSchema = source["jsonSchema"];
	        this.variablesJson = source["variablesJson"];
	        this.version = source["version"];
	        this.isDefault = source["isDefault"];
	        this.createdAt = source["createdAt"];
	        this.updatedAt = source["updatedAt"];
	    }
	}
	
	
	
	
	export class SaveDraftInput {
	    folderId: string;
	    applicationId: string;
	    professorId: string;
	    universityId: string;
	    universityContactId: string;
	    accountId: string;
	    stage: string;
	    fromEmail: string;
	    to: string[];
	    cc: string[];
	    bcc: string[];
	    subject: string;
	    bodyMarkdown: string;
	    bodyPlainText: string;
	    aiPrompt: string;
	    aiResponseJson: string;
	    selectedOutgoingAttachmentIds: string[];
	
	    static createFrom(source: any = {}) {
	        return new SaveDraftInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.folderId = source["folderId"];
	        this.applicationId = source["applicationId"];
	        this.professorId = source["professorId"];
	        this.universityId = source["universityId"];
	        this.universityContactId = source["universityContactId"];
	        this.accountId = source["accountId"];
	        this.stage = source["stage"];
	        this.fromEmail = source["fromEmail"];
	        this.to = source["to"];
	        this.cc = source["cc"];
	        this.bcc = source["bcc"];
	        this.subject = source["subject"];
	        this.bodyMarkdown = source["bodyMarkdown"];
	        this.bodyPlainText = source["bodyPlainText"];
	        this.aiPrompt = source["aiPrompt"];
	        this.aiResponseJson = source["aiResponseJson"];
	        this.selectedOutgoingAttachmentIds = source["selectedOutgoingAttachmentIds"];
	    }
	}
	export class SaveGmailDraftInput {
	    folderId: string;
	    applicationId: string;
	    professorId: string;
	    universityId: string;
	    universityContactId: string;
	    accountId: string;
	    stage: string;
	    fromEmail: string;
	    to: string[];
	    cc: string[];
	    bcc: string[];
	    subject: string;
	    bodyMarkdown: string;
	    bodyPlainText: string;
	    aiPrompt: string;
	    aiResponseJson: string;
	    selectedOutgoingAttachmentIds: string[];
	
	    static createFrom(source: any = {}) {
	        return new SaveGmailDraftInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.folderId = source["folderId"];
	        this.applicationId = source["applicationId"];
	        this.professorId = source["professorId"];
	        this.universityId = source["universityId"];
	        this.universityContactId = source["universityContactId"];
	        this.accountId = source["accountId"];
	        this.stage = source["stage"];
	        this.fromEmail = source["fromEmail"];
	        this.to = source["to"];
	        this.cc = source["cc"];
	        this.bcc = source["bcc"];
	        this.subject = source["subject"];
	        this.bodyMarkdown = source["bodyMarkdown"];
	        this.bodyPlainText = source["bodyPlainText"];
	        this.aiPrompt = source["aiPrompt"];
	        this.aiResponseJson = source["aiResponseJson"];
	        this.selectedOutgoingAttachmentIds = source["selectedOutgoingAttachmentIds"];
	    }
	}
	
	export class ScholarshipInput {
	    scholarshipName: string;
	    countryId: string;
	    countryName: string;
	    universityId: string;
	    universityName: string;
	    programId: string;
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
	
	    static createFrom(source: any = {}) {
	        return new ScholarshipInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.scholarshipName = source["scholarshipName"];
	        this.countryId = source["countryId"];
	        this.countryName = source["countryName"];
	        this.universityId = source["universityId"];
	        this.universityName = source["universityName"];
	        this.programId = source["programId"];
	        this.fundingType = source["fundingType"];
	        this.amount = source["amount"];
	        this.coverage = source["coverage"];
	        this.eligibility = source["eligibility"];
	        this.deadline = source["deadline"];
	        this.officialUrl = source["officialUrl"];
	        this.applicationUrl = source["applicationUrl"];
	        this.requiredDocuments = source["requiredDocuments"];
	        this.status = source["status"];
	        this.notes = source["notes"];
	    }
	}
	export class SearchResult {
	    entityType: string;
	    entityId: string;
	    title: string;
	    body: string;
	    url: string;
	
	    static createFrom(source: any = {}) {
	        return new SearchResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.entityType = source["entityType"];
	        this.entityId = source["entityId"];
	        this.title = source["title"];
	        this.body = source["body"];
	        this.url = source["url"];
	    }
	}
	export class SelectedFile {
	    path: string;
	    name: string;
	    baseTitle: string;
	    extension: string;
	    fileType: string;
	
	    static createFrom(source: any = {}) {
	        return new SelectedFile(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.path = source["path"];
	        this.name = source["name"];
	        this.baseTitle = source["baseTitle"];
	        this.extension = source["extension"];
	        this.fileType = source["fileType"];
	    }
	}
	export class SendEmailInput {
	    folderId: string;
	    applicationId: string;
	    professorId: string;
	    universityId: string;
	    universityContactId: string;
	    accountId: string;
	    stage: string;
	    fromEmail: string;
	    to: string[];
	    cc: string[];
	    bcc: string[];
	    subject: string;
	    bodyMarkdown: string;
	    bodyPlainText: string;
	    aiPrompt: string;
	    aiResponseJson: string;
	    selectedOutgoingAttachmentIds: string[];
	
	    static createFrom(source: any = {}) {
	        return new SendEmailInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.folderId = source["folderId"];
	        this.applicationId = source["applicationId"];
	        this.professorId = source["professorId"];
	        this.universityId = source["universityId"];
	        this.universityContactId = source["universityContactId"];
	        this.accountId = source["accountId"];
	        this.stage = source["stage"];
	        this.fromEmail = source["fromEmail"];
	        this.to = source["to"];
	        this.cc = source["cc"];
	        this.bcc = source["bcc"];
	        this.subject = source["subject"];
	        this.bodyMarkdown = source["bodyMarkdown"];
	        this.bodyPlainText = source["bodyPlainText"];
	        this.aiPrompt = source["aiPrompt"];
	        this.aiResponseJson = source["aiResponseJson"];
	        this.selectedOutgoingAttachmentIds = source["selectedOutgoingAttachmentIds"];
	    }
	}
	export class SendEmailResult {
	    status: string;
	    message: string;
	
	    static createFrom(source: any = {}) {
	        return new SendEmailResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.status = source["status"];
	        this.message = source["message"];
	    }
	}
	export class SourceEvidenceInput {
	    sourceUrl: string;
	    sourceName: string;
	    field: string;
	    quoteOrSummary: string;
	    confidence: number;
	    notes: string;
	
	    static createFrom(source: any = {}) {
	        return new SourceEvidenceInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.sourceUrl = source["sourceUrl"];
	        this.sourceName = source["sourceName"];
	        this.field = source["field"];
	        this.quoteOrSummary = source["quoteOrSummary"];
	        this.confidence = source["confidence"];
	        this.notes = source["notes"];
	    }
	}
	
	export class TaskInput {
	    title: string;
	    folderId: string;
	    applicationId: string;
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
	
	    static createFrom(source: any = {}) {
	        return new TaskInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.title = source["title"];
	        this.folderId = source["folderId"];
	        this.applicationId = source["applicationId"];
	        this.professorId = source["professorId"];
	        this.relatedUniversityId = source["relatedUniversityId"];
	        this.relatedPaperId = source["relatedPaperId"];
	        this.relatedDocumentId = source["relatedDocumentId"];
	        this.emailThreadId = source["emailThreadId"];
	        this.dueDate = source["dueDate"];
	        this.priority = source["priority"];
	        this.actionType = source["actionType"];
	        this.actionKey = source["actionKey"];
	        this.generatedByRule = source["generatedByRule"];
	        this.lockedUntilStage = source["lockedUntilStage"];
	        this.dueRule = source["dueRule"];
	        this.status = source["status"];
	        this.notes = source["notes"];
	        this.completedAt = source["completedAt"];
	        this.cancelledReason = source["cancelledReason"];
	    }
	}
	
	
	
	export class UniversityContactInput {
	    universityId: string;
	    label: string;
	    email: string;
	    contactType: string;
	    notes: string;
	    linkedEmailThreadId: string;
	
	    static createFrom(source: any = {}) {
	        return new UniversityContactInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.universityId = source["universityId"];
	        this.label = source["label"];
	        this.email = source["email"];
	        this.contactType = source["contactType"];
	        this.notes = source["notes"];
	        this.linkedEmailThreadId = source["linkedEmailThreadId"];
	    }
	}
	export class UniversityInput {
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
	    notes: string;
	
	    static createFrom(source: any = {}) {
	        return new UniversityInput(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.name = source["name"];
	        this.countryId = source["countryId"];
	        this.countryName = source["countryName"];
	        this.city = source["city"];
	        this.state = source["state"];
	        this.logoImagePath = source["logoImagePath"];
	        this.coverImagePath = source["coverImagePath"];
	        this.officialUrl = source["officialUrl"];
	        this.graduateResearchUrl = source["graduateResearchUrl"];
	        this.scholarshipUrl = source["scholarshipUrl"];
	        this.applicationPortalUrl = source["applicationPortalUrl"];
	        this.applicationStyle = source["applicationStyle"];
	        this.priority = source["priority"];
	        this.status = source["status"];
	        this.notes = source["notes"];
	    }
	}
	export class ValidatedEmailDraft {
	    subject: string;
	    to: string[];
	    cc: string[];
	    bodyMarkdown: string;
	    bodyPlainText: string;
	    bodyHtml: string;
	    suggestedAttachments: string[];
	    missingInfo: string[];
	    confidenceNotes: string[];
	
	    static createFrom(source: any = {}) {
	        return new ValidatedEmailDraft(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.subject = source["subject"];
	        this.to = source["to"];
	        this.cc = source["cc"];
	        this.bodyMarkdown = source["bodyMarkdown"];
	        this.bodyPlainText = source["bodyPlainText"];
	        this.bodyHtml = source["bodyHtml"];
	        this.suggestedAttachments = source["suggestedAttachments"];
	        this.missingInfo = source["missingInfo"];
	        this.confidenceNotes = source["confidenceNotes"];
	    }
	}
	export class ValidatedPaperAIResult {
	    paper: PublicationInput;
	    sources: SourceEvidenceInput[];
	
	    static createFrom(source: any = {}) {
	        return new ValidatedPaperAIResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.paper = this.convertValues(source["paper"], PublicationInput);
	        this.sources = this.convertValues(source["sources"], SourceEvidenceInput);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	

}

