import * as React from "react";
import { Link, useParams } from "react-router-dom";
import { CalendarClock, Camera, ClipboardList, Edit3, ExternalLink, FileText, FlaskConical, GraduationCap, Link as LinkIcon, Mail, MapPin, Plus, Trash2, UserPlus, Users, WalletCards } from "lucide-react";
import { AutocompleteCombobox, type AutocompleteOption } from "@/components/shared/AutocompleteCombobox";
import { JsonSmartFill } from "@/components/shared/JsonSmartFill";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { FitScoreBadge, PriorityBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { Field, SelectField } from "@/components/shared/FormFields";
import { api } from "@/lib/api";
import { ProfessorLinksEditor, ProfessorPublicationsEditor } from "@/pages/ProfessorsPage";
import { applicationStyleOptions, fundingStatusOptions, priorityOptions, supervisionStatusOptions } from "@/lib/options";
import { formatDate } from "@/lib/utils";
import type { ApplicationFolder, DocumentVersion, EmailRecord, Lab, LabInput, Professor, ProfessorInput, Task, University, UniversityContact, UniversityContactInput, UniversityInput } from "@/lib/types";
import { imageSrc, initials } from "./university-detail/helpers";
import { Empty, FolderRow, ImageField, InfoCard, LabCard, LinksCard, LocationCard, Metric, ProfessorCard, Section } from "./university-detail/UniversityDetailSections";

const blankProfessor = (university?: University): ProfessorInput => ({
  fullName: "",
  title: "",
  universityId: university?.id ?? "",
  universityName: university?.name ?? "",
  departmentId: "",
  email: "",
  phone: "",
  officeLocation: "",
  profilePhotoUrl: "",
  officialProfileUrl: "",
  biography: "",
  researchInterests: "",
  supervisionStatus: "Unknown",
  fundingStatus: "Unknown",
  fitScore: 0,
  personalNotes: "",
  links: [],
  publications: [],
});

const blankLab = (university?: University): LabInput => ({
  labName: "",
  universityId: university?.id ?? "",
  universityName: university?.name ?? "",
  officialUrl: "",
  researchAreas: "",
  directorProfessorId: "",
  members: "",
  currentProjects: "",
  fundingNotes: "",
  status: "active",
  notes: "",
});

const universityContactTypeOptions = [
  "Graduate admissions",
  "Graduate school",
  "Department",
  "Scholarship office",
  "Programme coordinator",
  "International office",
  "General contact",
] as const;

const blankContact = (university?: University): UniversityContactInput => ({
  universityId: university?.id ?? "",
  label: "",
  email: "",
  contactType: "Graduate admissions",
  notes: "",
  linkedEmailThreadId: "",
});

const professorJsonExample = {
  fullName: "",
  title: "",
  email: "",
  phone: "",
  officeLocation: "",
  profilePhotoUrl: "",
  officialProfileUrl: "",
  biography: "",
  researchInterests: "",
  supervisionStatus: "Unknown",
  fundingStatus: "Unknown",
  fitScore: 0,
  personalNotes: "",
  links: [
    { linkType: "university_profile", label: "Official profile", url: "" },
    { linkType: "google_scholar", label: "Google Scholar", url: "" }
  ],
  publications: [
    { doi: "10.xxxx/xxxxx", title: "", authors: "", year: null, journal: "", relevanceScore: 0, readStatus: "To read" }
  ],
  sources: [],
};

const universityJsonExample = {
  name: "",
  countryName: "",
  city: "",
  state: "",
  logoImagePath: "",
  coverImagePath: "",
  officialUrl: "",
  graduateResearchUrl: "",
  scholarshipUrl: "",
  applicationPortalUrl: "",
  applicationStyle: "Unknown",
  priority: "Medium",
  status: "active",
  notes: "",
  sources: [],
};

const labJsonExample = {
  labName: "",
  officialUrl: "",
  researchAreas: "",
  members: "",
  currentProjects: "",
  fundingNotes: "",
  status: "active",
  notes: "",
  sources: [],
};

function universityToInput(university: University): UniversityInput {
  return {
    name: university.name,
    countryId: university.countryId,
    countryName: university.countryName,
    city: university.city,
    state: university.state,
    logoImagePath: university.logoImagePath,
    coverImagePath: university.coverImagePath,
    officialUrl: university.officialUrl,
    graduateResearchUrl: university.graduateResearchUrl,
    scholarshipUrl: university.scholarshipUrl,
    applicationPortalUrl: university.applicationPortalUrl,
    applicationStyle: university.applicationStyle,
    priority: university.priority,
    status: university.status,
    notes: university.notes,
  };
}

function professorToInput(professor: Professor, university: University): ProfessorInput {
  return {
    fullName: professor.fullName,
    title: professor.title,
    universityId: university.id,
    universityName: university.name,
    departmentId: professor.departmentId,
    email: professor.email,
    phone: professor.phone,
    officeLocation: professor.officeLocation,
    profilePhotoUrl: professor.profilePhotoUrl,
    officialProfileUrl: professor.officialProfileUrl,
    biography: professor.biography,
    researchInterests: professor.researchInterests,
    supervisionStatus: professor.supervisionStatus,
    fundingStatus: professor.fundingStatus,
    fitScore: professor.fitScore,
    personalNotes: professor.personalNotes,
    links: [],
    publications: [],
  };
}

function contactToInput(contact: UniversityContact): UniversityContactInput {
  return {
    universityId: contact.universityId,
    label: contact.label,
    email: contact.email,
    contactType: contact.contactType,
    notes: contact.notes,
    linkedEmailThreadId: contact.linkedEmailThreadId,
  };
}

function normalizeEmailSubject(subject: string) {
  return (subject || "No subject").replace(/^(re|fw|fwd):\s*/i, "").trim().toLowerCase();
}

function emailConversationId(email: EmailRecord) {
  return [email.threadId, email.universityContactId, email.professorId, email.folderId, normalizeEmailSubject(email.subject)].filter(Boolean).join(":") || email.id;
}

function latestEmailDate(email: EmailRecord) {
  return email.receivedAt || email.sentAt || email.createdAt;
}

function emailAddressText(email: EmailRecord) {
  return [email.senderEmail, email.recipientEmails, email.ccEmails].join(" ").toLowerCase();
}

function emailMatchesContact(email: EmailRecord, contact: UniversityContact) {
  return email.universityContactId === contact.id || (contact.email ? emailAddressText(email).includes(contact.email.toLowerCase()) : false);
}

export function UniversityDetailPage() {
  const { id = "" } = useParams();
  const [university, setUniversity] = React.useState<University | null>(null);
  const [folders, setFolders] = React.useState<ApplicationFolder[]>([]);
  const [labs, setLabs] = React.useState<Lab[]>([]);
  const [professors, setProfessors] = React.useState<Professor[]>([]);
  const [allProfessors, setAllProfessors] = React.useState<Professor[]>([]);
  const [documents, setDocuments] = React.useState<DocumentVersion[]>([]);
  const [emails, setEmails] = React.useState<EmailRecord[]>([]);
  const [contacts, setContacts] = React.useState<UniversityContact[]>([]);
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [editOpen, setEditOpen] = React.useState(false);
  const [professorOpen, setProfessorOpen] = React.useState(false);
  const [labOpen, setLabOpen] = React.useState(false);
  const [contactOpen, setContactOpen] = React.useState(false);
  const [detailOpen, setDetailOpen] = React.useState(false);
  const [universityForm, setUniversityForm] = React.useState<UniversityInput | null>(null);
  const [professorForm, setProfessorForm] = React.useState<ProfessorInput>(blankProfessor());
  const [labForm, setLabForm] = React.useState<LabInput>(blankLab());
  const [contactForm, setContactForm] = React.useState<UniversityContactInput>(blankContact());
  const [editingContactId, setEditingContactId] = React.useState("");
  const [selectedProfessorId, setSelectedProfessorId] = React.useState("");
  const [detailType, setDetailType] = React.useState("General detail");
  const [detailText, setDetailText] = React.useState("");

  const load = React.useCallback(async () => {
    const [universities, allFolders, allLabs, allProfessorRows, allDocuments, allEmails, allContacts, allTasks] = await Promise.all([
      api.listUniversities(),
      api.listApplicationFolders(),
      api.listLabs(),
      api.listProfessors(),
      api.listDocuments(),
      api.listEmails(),
      api.listUniversityContacts(),
      api.listTasks(),
    ]);
    const current = universities.find((item) => item.id === id) ?? null;
    const universityFolders = allFolders.filter((item) => item.universityId === id);
    const universityProfessors = allProfessorRows.filter((item) => item.universityId === id);
    const folderIds = new Set(universityFolders.map((item) => item.id));
    const professorIds = new Set(universityProfessors.map((item) => item.id));
    setUniversity(current);
    setFolders(universityFolders);
    setLabs(allLabs.filter((item) => item.universityId === id));
    setProfessors(universityProfessors);
    setAllProfessors(allProfessorRows);
    setDocuments(allDocuments.filter((item) => item.universityId === id));
    setEmails(allEmails.filter((item) => item.universityId === id));
    setContacts(allContacts.filter((item) => item.universityId === id));
    setTasks(allTasks.filter((item) => item.relatedUniversityId === id || folderIds.has(item.folderId) || professorIds.has(item.professorId)));
  }, [id]);

  React.useEffect(() => {
    void load();
  }, [load]);

  if (!university) {
    return <div className="p-6 text-sm text-text-secondary">Loading university...</div>;
  }

  const currentUniversity = university;

  const professorOptions: AutocompleteOption[] = allProfessors.map((item) => ({
    value: item.id,
    label: item.fullName,
    description: [item.title, item.universityName, item.researchInterests].filter(Boolean).join(" · ") || "Saved professor",
    keywords: [item.email, item.researchInterests, item.biography, item.universityName].join(" "),
  }));

  const cover = imageSrc(currentUniversity.coverImagePath);
  const logo = imageSrc(currentUniversity.logoImagePath);
  const openTasks = tasks.filter((task) => !["done", "completed", "cancelled"].includes((task.status || "").toLowerCase()));
  const recentEmails = [...emails].sort((first, second) => latestEmailDate(second).localeCompare(latestEmailDate(first))).slice(0, 6);
  const contactCoverage = universityContactTypeOptions.filter((type) => contacts.some((contact) => contact.contactType === type));
  const deadlineRows = [
    ...folders.map((folder) => ({ id: `application-${folder.id}`, title: folder.title || folder.programmeName || folder.programName || folder.universityName, type: "Application", date: folder.deadline, href: `/applications/${folder.id}` })),
    ...folders.filter((folder) => folder.hasScholarship && folder.scholarshipDeadline).map((folder) => ({ id: `scholarship-${folder.id}`, title: folder.scholarshipName || folder.title || folder.universityName, type: "Scholarship / funding", date: folder.scholarshipDeadline, href: `/applications/${folder.id}` })),
  ].filter((item) => item.date).sort((first, second) => (first.date || "").localeCompare(second.date || "")).slice(0, 8);
  const fundingNotes = [
    ...folders.filter((folder) => folder.fundingStatus || folder.hasScholarship || folder.scholarshipName).map((folder) => ({ id: `application-${folder.id}`, title: folder.scholarshipName || folder.title || folder.programmeName || folder.universityName, meta: [folder.fundingStatus, folder.scholarshipFundingType, folder.scholarshipAmount, folder.scholarshipCoverage].filter(Boolean).join(" · ") || "Funding route", href: `/applications/${folder.id}` })),
    ...labs.filter((lab) => lab.fundingNotes).map((lab) => ({ id: `lab-${lab.id}`, title: lab.labName, meta: lab.fundingNotes, href: `/labs/${lab.id}` })),
  ].slice(0, 8);

  function openEdit() {
    setUniversityForm(universityToInput(currentUniversity));
    setEditOpen(true);
  }

  function openProfessorDialog() {
    setSelectedProfessorId("");
    setProfessorForm(blankProfessor(currentUniversity));
    setProfessorOpen(true);
  }

  function openLabDialog() {
    setLabForm(blankLab(currentUniversity));
    setLabOpen(true);
  }

  function openContactDialog(contact?: UniversityContact) {
    setEditingContactId(contact?.id ?? "");
    setContactForm(contact ? contactToInput(contact) : blankContact(currentUniversity));
    setContactOpen(true);
  }

  async function saveUniversity() {
    if (!universityForm) {
      return;
    }
    const updated = await api.updateUniversity(currentUniversity.id, universityForm);
    setUniversity(updated);
    setEditOpen(false);
    await load();
  }

  async function pickImage(field: "logoImagePath" | "coverImagePath") {
    const selected = await api.selectImageFile();
    if (!selected?.path) {
      return;
    }
    setUniversityForm((current) => current ? { ...current, [field]: selected.path } : current);
  }

  async function saveProfessor() {
    const payload: ProfessorInput = {
      ...professorForm,
      universityId: currentUniversity.id,
      universityName: currentUniversity.name,
    };
    if (selectedProfessorId) {
      await api.updateProfessor(selectedProfessorId, payload);
    } else {
      await api.createProfessor(payload);
    }
    setProfessorOpen(false);
    setSelectedProfessorId("");
    setProfessorForm(blankProfessor(currentUniversity));
    await load();
  }

  async function saveLab() {
    await api.createLab({
      ...labForm,
      universityId: currentUniversity.id,
      universityName: currentUniversity.name,
    });
    setLabOpen(false);
    setLabForm(blankLab(currentUniversity));
    await load();
  }

  async function saveContact() {
    const payload = {
      ...contactForm,
      universityId: currentUniversity.id,
    };
    if (editingContactId) {
      await api.updateUniversityContact(editingContactId, payload);
    } else {
      await api.createUniversityContact(payload);
    }
    setContactOpen(false);
    setEditingContactId("");
    setContactForm(blankContact(currentUniversity));
    await load();
  }

  async function deleteContact(contact: UniversityContact) {
    if (!window.confirm(`Delete contact ${contact.label || contact.email}?`)) {
      return;
    }
    await api.deleteUniversityContact(contact.id);
    await load();
  }

  async function saveDetail() {
    const stamp = new Date().toLocaleString();
    const block = `\n\n### ${detailType} — ${stamp}\n${detailText.trim()}`;
    const updated = await api.updateUniversity(currentUniversity.id, {
      ...universityToInput(currentUniversity),
      notes: `${currentUniversity.notes || ""}${block}`.trim(),
    });
    setUniversity(updated);
    setDetailText("");
    setDetailOpen(false);
    await load();
  }

  return (
    <div className="space-y-5 p-5">
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="relative min-h-40 bg-slate-950">
          {cover ? <img src={cover} alt="University cover" className="absolute inset-0 h-full w-full object-cover opacity-45" /> : null}
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/50 to-transparent" />
          <div className="relative p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <Link to="/universities" className="inline-flex text-xs text-text-secondary hover:text-accent-blue">Universities</Link>
              <Button size="sm" onClick={openEdit}><Edit3 className="h-4 w-4" /> Edit</Button>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex min-w-0 items-end gap-4">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-slate-950/70 shadow-xl">
                  {logo ? <img src={logo} alt={`${currentUniversity.name} logo`} className="h-full w-full object-cover" /> : <span className="text-2xl font-semibold text-accent-blue">{initials(currentUniversity.name)}</span>}
                </div>
                <div className="min-w-0 pb-1">
                  <h1 className="truncate text-2xl font-semibold text-text-primary">{currentUniversity.name}</h1>
                  <div className="mt-2 flex items-center gap-1.5 text-sm text-text-secondary">
                    <MapPin className="h-4 w-4 text-accent-cyan" />
                    {[currentUniversity.city || "City unknown", currentUniversity.state, currentUniversity.countryName || "Country unknown"].filter(Boolean).join(" · ")}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <PriorityBadge value={currentUniversity.priority} />
                    <Badge tone="blue">{currentUniversity.applicationStyle || "Unknown style"}</Badge>
                    <StatusBadge value={currentUniversity.status || "active"} />
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="secondary" size="sm" onClick={() => openContactDialog()}><Mail className="h-4 w-4" /> Contact</Button>
                <Button variant="secondary" size="sm" onClick={openProfessorDialog}><UserPlus className="h-4 w-4" /> Professor</Button>
                <Button variant="secondary" size="sm" onClick={() => setDetailOpen(true)}><Plus className="h-4 w-4" /> Detail</Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-5">
        <Metric icon={FileText} label="Applications" value={folders.length} />
        <Metric icon={Users} label="Professors" value={professors.length} />
        <Metric icon={Mail} label="Contacts" value={contacts.length} />
        <Metric icon={ClipboardList} label="Open Tasks" value={openTasks.length} />
        <Metric icon={CalendarClock} label="Deadlines" value={deadlineRows.length} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <Section title="Applications at this university">
            {folders.length ? (
              <div className="space-y-3">
                {folders.map((folder) => <FolderRow key={folder.id} folder={folder} />)}
              </div>
            ) : <Empty text="No applications for this university yet." />}
          </Section>

          <Section title="Professors" action={<Button size="sm" onClick={openProfessorDialog}><Plus className="h-4 w-4" /> Professor</Button>}>
            {professors.length ? (
              <div className="grid gap-3 lg:grid-cols-2">
                {professors.map((professor) => <ProfessorCard key={professor.id} professor={professor} />)}
              </div>
            ) : <Empty text="No professor is linked to this university yet. Add a new one or select an existing saved professor." />}
          </Section>

          <Section title="University contacts" action={<Button size="sm" onClick={() => openContactDialog()}><Plus className="h-4 w-4" /> Contact</Button>}>
            {contacts.length ? (
              <div className="grid gap-3 lg:grid-cols-2">
                {contacts.map((contact) => {
                  const matchedEmails = emails.filter((email) => emailMatchesContact(email, contact));
                  return (
                    <div key={contact.id} className="rounded-lg border border-border bg-slate-950/30 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-text-primary">{contact.label || contact.contactType}</div>
                          <div className="mt-1 text-xs text-text-secondary">{contact.contactType || "Contact"}</div>
                          <a href={`mailto:${contact.email}`} className="mt-2 block truncate font-mono text-xs text-accent-blue hover:underline">{contact.email}</a>
                        </div>
                        <div className="flex shrink-0 gap-1">
                          <Button variant="ghost" size="sm" onClick={() => openContactDialog(contact)}><Edit3 className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="sm" onClick={() => void deleteContact(contact)}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </div>
                      {contact.notes ? <p className="mt-3 line-clamp-2 text-xs text-text-secondary">{contact.notes}</p> : null}
                      <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        <span className="rounded-full border border-border bg-slate-950/50 px-2 py-0.5 text-text-secondary">{matchedEmails.length} email{matchedEmails.length === 1 ? "" : "s"}</span>
                        {matchedEmails[0] ? <Link to={`/emails/threads/${matchedEmails[0].threadId || matchedEmails[0].id}`} className="rounded-full border border-sky-400/30 bg-sky-400/10 px-2 py-0.5 text-sky-200 hover:border-sky-300">Open latest thread</Link> : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <Empty text="No admissions, graduate school, department, scholarship office, or coordinator contacts saved yet." />
            )}
            {contactCoverage.length ? <div className="mt-3 text-xs text-text-secondary">Covered: {contactCoverage.join(", ")}</div> : null}
          </Section>

          <Section title="Recent emails">
            {recentEmails.length ? (
              <div className="space-y-3">
                {recentEmails.map((email) => (
                  <Link key={emailConversationId(email)} to={`/emails/threads/${email.threadId || email.id}`} className="block rounded-lg border border-border bg-slate-950/30 p-3 transition hover:border-accent-blue">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium text-text-primary">{email.subject || "No subject"}</div>
                        <div className="mt-1 truncate text-xs text-text-secondary">{[email.senderEmail, email.recipientEmails].filter(Boolean).join(" -> ") || email.snippet || "Synced email"}</div>
                        {email.body || email.snippet ? <p className="mt-2 line-clamp-2 text-xs text-text-secondary">{email.body || email.snippet}</p> : null}
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="font-mono text-[10px] text-text-secondary">{formatDate(latestEmailDate(email))}</div>
                        <div className="mt-1 text-xs text-text-secondary">{email.direction || "email"} · {email.status || "saved"}</div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : <Empty text="No university emails matched yet." />}
          </Section>

          <Section title="Labs and groups" action={<Button size="sm" onClick={openLabDialog}><Plus className="h-4 w-4" /> Lab</Button>}>
            <div className="grid gap-3 lg:grid-cols-2">
              {labs.length ? labs.map((lab) => <LabCard key={lab.id} lab={lab} />) : <Empty text="No labs linked yet." />}
            </div>
          </Section>
        </div>

        <div className="space-y-5">
          <Section title="Open tasks">
            {openTasks.length ? openTasks.slice(0, 8).map((task) => (
              <Link key={task.id} to={task.folderId ? `/applications/${task.folderId}` : "/tasks"} className="mb-2 block rounded-md border border-border bg-slate-950/30 p-3 transition hover:border-accent-blue">
                <div className="text-sm font-medium text-text-primary">{task.title}</div>
                <div className="mt-1 text-xs text-text-secondary">{task.priority || "Medium"} · {task.status || "open"} · {formatDate(task.dueDate)}</div>
              </Link>
            )) : <Empty text="No open tasks for this university." />}
          </Section>
          <Section title="Deadlines">
            {deadlineRows.length ? deadlineRows.map((item) => (
              <Link key={item.id} to={item.href} className="mb-2 flex items-center justify-between gap-3 rounded-md border border-border bg-slate-950/30 p-3 transition hover:border-accent-blue">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-text-primary">{item.title}</span>
                  <span className="mt-1 block text-xs text-text-secondary">{item.type}</span>
                </span>
                <span className="shrink-0 font-mono text-xs text-amber-200">{formatDate(item.date)}</span>
              </Link>
            )) : <Empty text="No deadlines saved yet." />}
          </Section>
          <LocationCard university={currentUniversity} />
          <LinksCard university={currentUniversity} />
          <Section title="Funding notes">
            {fundingNotes.length ? fundingNotes.map((item) => (
              <Link key={item.id} to={item.href} className="mb-2 block rounded-md border border-border bg-slate-950/30 p-3 transition hover:border-accent-blue">
                <div className="text-sm font-medium text-text-primary">{item.title}</div>
                <div className="mt-1 line-clamp-2 text-xs text-text-secondary">{item.meta || "Funding note"}</div>
              </Link>
            )) : <Empty text="No funding notes saved." />}
          </Section>
          <InfoCard title="Documents" rows={documents.map((item) => ({ title: `${item.baseTitle} ${item.versionName}`, meta: `${item.documentType} · ${item.status}` }))} empty="No documents linked." />
          <Card>
            <CardHeader className="flex-row items-center justify-between"><CardTitle>Notes</CardTitle><Button variant="ghost" size="sm" onClick={() => setDetailOpen(true)}><Plus className="h-4 w-4" /> Add</Button></CardHeader>
            <CardContent className="max-h-96 overflow-y-auto whitespace-pre-wrap text-sm text-text-secondary">{currentUniversity.notes || "No notes yet."}</CardContent>
          </Card>
        </div>
      </div>

      <Dialog
        open={editOpen}
        onOpenChange={setEditOpen}
        title="Edit University Profile"
        maxWidthClassName="max-w-5xl"
        footer={<><Button variant="secondary" onClick={() => setEditOpen(false)}>Cancel</Button><Button disabled={!universityForm?.name?.trim()} onClick={() => void saveUniversity()}>Save Profile</Button></>}
      >
        {universityForm ? (
          <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="University Name" value={universityForm.name} onChange={(value) => setUniversityForm({ ...universityForm, name: value })} />
              <Field label="Country" value={universityForm.countryName ?? ""} onChange={(value) => setUniversityForm({ ...universityForm, countryName: value })} />
              <Field label="City" value={universityForm.city ?? ""} onChange={(value) => setUniversityForm({ ...universityForm, city: value })} />
              <Field label="State / Province" value={universityForm.state ?? ""} onChange={(value) => setUniversityForm({ ...universityForm, state: value })} />
              <ImageField label="Logo / profile image" value={universityForm.logoImagePath ?? ""} onPick={() => void pickImage("logoImagePath")} onChange={(value) => setUniversityForm({ ...universityForm, logoImagePath: value })} />
              <ImageField label="Cover image" value={universityForm.coverImagePath ?? ""} onPick={() => void pickImage("coverImagePath")} onChange={(value) => setUniversityForm({ ...universityForm, coverImagePath: value })} />
              <SelectField label="Application Style" value={universityForm.applicationStyle ?? "Unknown"} options={applicationStyleOptions} onChange={(value) => setUniversityForm({ ...universityForm, applicationStyle: value })} />
              <SelectField label="Priority" value={universityForm.priority ?? "Medium"} options={priorityOptions} onChange={(value) => setUniversityForm({ ...universityForm, priority: value })} />
              <Field label="Official URL" value={universityForm.officialUrl ?? ""} onChange={(value) => setUniversityForm({ ...universityForm, officialUrl: value })} />
              <Field label="Graduate Research URL" value={universityForm.graduateResearchUrl ?? ""} onChange={(value) => setUniversityForm({ ...universityForm, graduateResearchUrl: value })} />
              <Field label="Scholarship URL" value={universityForm.scholarshipUrl ?? ""} onChange={(value) => setUniversityForm({ ...universityForm, scholarshipUrl: value })} />
              <Field label="Application Portal URL" value={universityForm.applicationPortalUrl ?? ""} onChange={(value) => setUniversityForm({ ...universityForm, applicationPortalUrl: value })} />
              <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Notes</span><Textarea value={universityForm.notes ?? ""} onChange={(event) => setUniversityForm({ ...universityForm, notes: event.target.value })} /></label>
            </div>
            <JsonSmartFill<UniversityInput> entityType="University" form={universityForm} requiredFields={["name"]} example={universityJsonExample} onApply={(payload) => setUniversityForm((current) => current ? { ...current, ...payload } : current)} />
          </div>
        ) : null}
      </Dialog>

      <Dialog
        open={professorOpen}
        onOpenChange={setProfessorOpen}
        title="Add Professor to University"
        maxWidthClassName="max-w-6xl"
        footer={<><Button variant="secondary" onClick={() => setProfessorOpen(false)}>Cancel</Button><Button disabled={!professorForm.fullName.trim()} onClick={() => void saveProfessor()}>{selectedProfessorId ? "Link / Update Professor" : "Create Professor"}</Button></>}
      >
        <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-4">
            <AutocompleteCombobox
              label="Search saved professors"
              value={professorForm.fullName}
              selectedValue={selectedProfessorId}
              options={professorOptions}
              placeholder="Type any part of a professor name, university, email, or research area"
              helperText="Clicking an existing professor loads the profile, then saves it under this university."
              onTextChange={(value) => {
                setSelectedProfessorId("");
                setProfessorForm((current) => ({ ...current, fullName: value, universityId: currentUniversity.id, universityName: currentUniversity.name }));
              }}
              onSelect={(option) => {
                const professor = allProfessors.find((item) => item.id === option.value);
                if (professor) {
                  setSelectedProfessorId(professor.id);
                  setProfessorForm(professorToInput(professor, currentUniversity));
                }
              }}
            />
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Title" value={professorForm.title ?? ""} onChange={(value) => setProfessorForm({ ...professorForm, title: value })} />
              <Field label="University" value={currentUniversity.name} onChange={() => undefined} disabled />
              <Field label="Email" value={professorForm.email ?? ""} onChange={(value) => setProfessorForm({ ...professorForm, email: value })} />
              <Field label="Phone" value={professorForm.phone ?? ""} onChange={(value) => setProfessorForm({ ...professorForm, phone: value })} />
              <Field label="Office Location" value={professorForm.officeLocation ?? ""} onChange={(value) => setProfessorForm({ ...professorForm, officeLocation: value })} />
              <Field label="Profile Photo URL / Path" value={professorForm.profilePhotoUrl ?? ""} onChange={(value) => setProfessorForm({ ...professorForm, profilePhotoUrl: value })} />
              <Field label="Official Profile URL" value={professorForm.officialProfileUrl ?? ""} onChange={(value) => setProfessorForm({ ...professorForm, officialProfileUrl: value })} />
              <Field label="Fit Score" type="number" value={String(professorForm.fitScore ?? 0)} onChange={(value) => setProfessorForm({ ...professorForm, fitScore: Number(value) })} />
              <SelectField label="Funding Status" value={professorForm.fundingStatus ?? "Unknown"} options={fundingStatusOptions} onChange={(value) => setProfessorForm({ ...professorForm, fundingStatus: value })} />
              <SelectField label="Supervision Status" value={professorForm.supervisionStatus ?? "Unknown"} options={supervisionStatusOptions} onChange={(value) => setProfessorForm({ ...professorForm, supervisionStatus: value })} />
              <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Research Interests</span><Textarea value={professorForm.researchInterests ?? ""} onChange={(event) => setProfessorForm({ ...professorForm, researchInterests: event.target.value })} /></label>
              <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Biography</span><Textarea value={professorForm.biography ?? ""} onChange={(event) => setProfessorForm({ ...professorForm, biography: event.target.value })} /></label>
              <ProfessorLinksEditor links={professorForm.links ?? []} onChange={(links) => setProfessorForm({ ...professorForm, links })} />
              <ProfessorPublicationsEditor publications={professorForm.publications ?? []} onChange={(publications) => setProfessorForm({ ...professorForm, publications })} />
              <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Personal Notes</span><Textarea value={professorForm.personalNotes ?? ""} onChange={(event) => setProfessorForm({ ...professorForm, personalNotes: event.target.value })} /></label>
            </div>
          </div>
          <JsonSmartFill<ProfessorInput> entityType="Professor" form={professorForm} requiredFields={["fullName"]} example={professorJsonExample} onApply={(payload) => setProfessorForm((current) => ({ ...current, ...payload, universityId: currentUniversity.id, universityName: currentUniversity.name }))} />
        </div>
      </Dialog>

      <Dialog
        open={labOpen}
        onOpenChange={setLabOpen}
        title="Add Lab or Research Group"
        maxWidthClassName="max-w-6xl"
        footer={<><Button variant="secondary" onClick={() => setLabOpen(false)}>Cancel</Button><Button disabled={!labForm.labName.trim()} onClick={() => void saveLab()}>Create Lab</Button></>}
      >
        <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Lab Name" value={labForm.labName} onChange={(value) => setLabForm({ ...labForm, labName: value })} />
            <Field label="University" value={currentUniversity.name} onChange={() => undefined} disabled />
            <Field label="Official URL" value={labForm.officialUrl ?? ""} onChange={(value) => setLabForm({ ...labForm, officialUrl: value })} />
            <Field label="Members" value={labForm.members ?? ""} onChange={(value) => setLabForm({ ...labForm, members: value })} />
            <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Research Areas</span><Textarea value={labForm.researchAreas ?? ""} onChange={(event) => setLabForm({ ...labForm, researchAreas: event.target.value })} /></label>
            <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Current Projects</span><Textarea value={labForm.currentProjects ?? ""} onChange={(event) => setLabForm({ ...labForm, currentProjects: event.target.value })} /></label>
            <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Funding Notes</span><Textarea value={labForm.fundingNotes ?? ""} onChange={(event) => setLabForm({ ...labForm, fundingNotes: event.target.value })} /></label>
            <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Notes</span><Textarea value={labForm.notes ?? ""} onChange={(event) => setLabForm({ ...labForm, notes: event.target.value })} /></label>
          </div>
          <JsonSmartFill<LabInput> entityType="Lab" form={labForm} requiredFields={["labName"]} example={labJsonExample} onApply={(payload) => setLabForm((current) => ({ ...current, ...payload, universityId: currentUniversity.id, universityName: currentUniversity.name }))} />
        </div>
      </Dialog>

      <Dialog
        open={contactOpen}
        onOpenChange={(open) => {
          setContactOpen(open);
          if (!open) setEditingContactId("");
        }}
        title={editingContactId ? "Edit University Contact" : "Add University Contact"}
        maxWidthClassName="max-w-3xl"
        footer={<><Button variant="secondary" onClick={() => setContactOpen(false)}>Cancel</Button><Button disabled={!contactForm.email?.trim()} onClick={() => void saveContact()}>{editingContactId ? "Save Contact" : "Create Contact"}</Button></>}
      >
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Label" value={contactForm.label ?? ""} onChange={(value) => setContactForm({ ...contactForm, label: value })} />
          <SelectField label="Contact Type" value={contactForm.contactType ?? "Graduate admissions"} options={universityContactTypeOptions} onChange={(value) => setContactForm({ ...contactForm, contactType: value })} />
          <Field label="Email" value={contactForm.email ?? ""} onChange={(value) => setContactForm({ ...contactForm, email: value })} />
          <Field label="Linked Email Thread ID" value={contactForm.linkedEmailThreadId ?? ""} onChange={(value) => setContactForm({ ...contactForm, linkedEmailThreadId: value })} />
          <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Notes</span><Textarea value={contactForm.notes ?? ""} onChange={(event) => setContactForm({ ...contactForm, notes: event.target.value })} /></label>
        </div>
      </Dialog>

      <Dialog
        open={detailOpen}
        onOpenChange={setDetailOpen}
        title="Add University Detail"
        footer={<><Button variant="secondary" onClick={() => setDetailOpen(false)}>Cancel</Button><Button disabled={!detailText.trim()} onClick={() => void saveDetail()}>Add Detail</Button></>}
      >
        <div className="space-y-3">
          <SelectField label="Detail Type" value={detailType} options={["General detail", "Programme requirement", "Lab note", "Scholarship / funding note", "Ranking note", "Contact note", "Document note"]} onChange={setDetailType} />
          <label><span className="mb-1 block text-xs font-medium text-text-secondary">Detail</span><Textarea value={detailText} onChange={(event) => setDetailText(event.target.value)} placeholder="Paste or write the detail here. It will be timestamped in university notes." /></label>
        </div>
      </Dialog>
    </div>
  );
}
