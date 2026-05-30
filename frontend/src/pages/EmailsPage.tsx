import * as React from "react";
import { Link } from "react-router-dom";
import { Mail, Plus, Search, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EntityChip } from "@/components/shared/EntityChip";
import { EmailBadge } from "@/components/shared/EmailBadge";
import { Field, SelectField } from "@/components/shared/FormFields";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { EmailComposerDialog } from "@/components/email/EmailComposerDialog";
import { api } from "@/lib/api";
import { emailDirectionOptions, emailStatusOptions, emailTypeOptions } from "@/lib/options";
import { formatDate } from "@/lib/utils";
import type { ApplicationFolder, EmailInput, EmailRecord, Professor, University, UniversityContact } from "@/lib/types";

const initialEmailForm: EmailInput = {
  folderId: "",
  professorId: "",
  universityId: "",
  universityContactId: "",
  subject: "",
  body: "",
  emailType: "Initial outreach",
  direction: "outbound",
  status: "Draft",
  senderEmail: "",
  recipientEmails: "",
  ccEmails: "",
  sentAt: "",
  receivedAt: "",
  notes: "",
};

function isUnread(email: EmailRecord) {
  return ["unread", "received"].includes((email.status || "").toLowerCase()) && email.direction === "inbound";
}

function visibleEmailNotes(email: EmailRecord) {
  return (email.notes || "").toLowerCase().startsWith("imported from imap by ") ? "" : email.notes;
}

export function EmailsPage() {
  const [emails, setEmails] = React.useState<EmailRecord[]>([]);
  const [folders, setFolders] = React.useState<ApplicationFolder[]>([]);
  const [professors, setProfessors] = React.useState<Professor[]>([]);
  const [universities, setUniversities] = React.useState<University[]>([]);
  const [contacts, setContacts] = React.useState<UniversityContact[]>([]);
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [composerOpen, setComposerOpen] = React.useState(false);
  const [form, setForm] = React.useState<EmailInput>(initialEmailForm);

  const refresh = React.useCallback(() => {
    async function load() {
      const [nextEmails, nextFolders, nextProfessors, nextUniversities, nextContacts] = await Promise.all([
        api.listEmails(),
        api.listApplicationFolders(),
        api.listProfessors(),
        api.listUniversities(),
        api.listUniversityContacts(),
      ]);
      setEmails(nextEmails);
      setFolders(nextFolders);
      setProfessors(nextProfessors);
      setUniversities(nextUniversities);
      setContacts(nextContacts);
    }
    void load();
  }, []);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  const folderById = React.useMemo(() => new Map(folders.map((folder) => [folder.id, folder])), [folders]);
  const professorById = React.useMemo(() => new Map(professors.map((professor) => [professor.id, professor])), [professors]);
  const universityById = React.useMemo(() => new Map(universities.map((university) => [university.id, university])), [universities]);
  const contactById = React.useMemo(() => new Map(contacts.map((contact) => [contact.id, contact])), [contacts]);

  const conversations = React.useMemo(() => groupEmailConversations(emails), [emails]);
  const filtered = conversations.filter((conversation) =>
    [
      conversation.subject,
      conversation.messages.map((email) => [email.body, email.snippet, email.emailType, email.status, email.senderEmail, email.recipientEmails, email.ccEmails, email.mailbox, email.labels, email.notes].join(" ")).join(" "),
      folderById.get(conversation.latest.folderId)?.title,
      professorById.get(conversation.latest.professorId)?.fullName,
      universityById.get(conversation.latest.universityId)?.name,
      contactById.get(conversation.latest.universityContactId)?.label,
      contactById.get(conversation.latest.universityContactId)?.email,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  const unreadCount = emails.filter(isUnread).length;

  function update<K extends keyof EmailInput>(key: K, value: EmailInput[K]) {
    setForm((current) => {
      const next = { ...current, [key]: value };
      if (key === "folderId") {
        const folder = folderById.get(String(value));
        next.professorId = folder?.primaryProfessorId || next.professorId || "";
        next.universityId = folder?.universityId || next.universityId || "";
      }
      if (key === "professorId") {
        const professor = professorById.get(String(value));
        next.universityId = professor?.universityId || next.universityId || "";
      }
      if (key === "universityId") {
        const selectedUniversityId = String(value);
        next.universityContactId = contacts.some((contact) => contact.id === next.universityContactId && contact.universityId === selectedUniversityId) ? next.universityContactId : "";
      }
      if (key === "universityContactId") {
        const contact = contactById.get(String(value));
        next.universityId = contact?.universityId || next.universityId || "";
        next.recipientEmails = next.direction === "outbound" && contact?.email ? contact.email : next.recipientEmails;
        next.senderEmail = next.direction === "inbound" && contact?.email ? contact.email : next.senderEmail;
      }
      return next;
    });
  }

  async function saveEmail() {
    await api.createEmail(form);
    setForm(initialEmailForm);
    setOpen(false);
    refresh();
  }

  return (
    <div className="space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Emails</h1>
          <p className="text-sm text-text-secondary">Manual and synced email memory. Messages are tracked only after explicit import or entry.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/mail-sync" className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-border bg-surface-soft px-3 text-sm font-medium text-text-primary hover:border-slate-600 hover:bg-slate-800">
            <Mail className="h-4 w-4" />
            Sync Settings
          </Link>
          <Button onClick={() => setComposerOpen(true)}>
            <Sparkles className="h-4 w-4" />
            New Outreach Email
          </Button>
          <Button variant="secondary" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Manual Email Log
          </Button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <Metric label="Tracked messages" value={emails.length} />
        <Metric label="Unread inbound" value={unreadCount} badge={<EmailBadge count={unreadCount} />} />
        <Metric label="Linked applications" value={new Set(emails.map((email) => email.folderId).filter(Boolean)).size} />
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <CardTitle>Email Threads</CardTitle>
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input className="pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter emails" />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {filtered.length ? (
            filtered.map((conversation) => {
              const email = conversation.latest;
              return (
              <Link
                key={conversation.id}
                to={`/emails/threads/${conversation.id}`}
                className={`block rounded-md border p-3 transition hover:border-accent-blue ${conversation.unreadCount ? "border-sky-400/40 bg-sky-400/5" : "border-border bg-slate-950/30"}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {email.direction === "outbound" ? <Send className="h-4 w-4 text-accent-blue" /> : <Mail className="h-4 w-4 text-accent-cyan" />}
                      <span className="truncate text-sm font-semibold text-text-primary">{conversation.subject || "No subject"}</span>
                      <span className="rounded-full border border-border bg-slate-950/50 px-1.5 py-0.5 text-[10px] text-text-secondary">{conversation.messages.length}</span>
                    </div>
                    <div className="mt-1 line-clamp-2 text-xs text-text-secondary">
                      {[email.senderEmail, email.recipientEmails].filter(Boolean).join(" → ") || email.body || email.snippet || visibleEmailNotes(email) || "No body saved."}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {conversation.unreadCount ? <EmailBadge count={conversation.unreadCount} /> : <StatusBadge value={email.status} />}
                    <span className="font-mono text-[10px] text-text-secondary">{formatDate(email.receivedAt || email.sentAt || email.createdAt)}</span>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <EntityChip type="folder" id={email.folderId} label={folderById.get(email.folderId)?.title || folderById.get(email.folderId)?.programmeName || folderById.get(email.folderId)?.universityName} />
                  <EntityChip type="professor" id={email.professorId} label={professorById.get(email.professorId)?.fullName} />
                  <EntityChip type="university" id={email.universityId} label={universityById.get(email.universityId)?.name} />
                  {contactById.get(email.universityContactId) ? <span className="rounded-full border border-border bg-slate-950/50 px-2 py-0.5 text-xs text-text-secondary">{contactById.get(email.universityContactId)?.label}</span> : null}
                </div>
              </Link>
              );
            })
          ) : (
            <div className="rounded-md border border-border bg-slate-950/30 p-8 text-center text-sm text-text-secondary">
              No email records yet. Track a manual message or configure mail sync.
            </div>
          )}
        </CardContent>
      </Card>

      <EmailComposerDialog
        open={composerOpen}
        onOpenChange={setComposerOpen}
        folders={folders}
        professors={professors}
        universities={universities}
        contacts={contacts}
        onSaved={refresh}
      />

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Add Manual Email Log"
        maxWidthClassName="max-w-5xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button disabled={!form.subject?.trim() && !form.body?.trim()} onClick={() => void saveEmail()}>Save Email</Button>
          </>
        }
      >
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Subject" value={form.subject ?? ""} onChange={(value) => update("subject", value)} />
          <SelectField label="Type" value={form.emailType ?? "Initial outreach"} options={emailTypeOptions} onChange={(value) => update("emailType", value)} />
          <SelectField label="Direction" value={form.direction ?? "outbound"} options={emailDirectionOptions} onChange={(value) => update("direction", value)} />
          <SelectField label="Status" value={form.status ?? "Draft"} options={emailStatusOptions} onChange={(value) => update("status", value)} />
          <Field label="Sender Email" value={form.senderEmail ?? ""} onChange={(value) => update("senderEmail", value)} />
          <Field label="Recipient Emails" value={form.recipientEmails ?? ""} onChange={(value) => update("recipientEmails", value)} />
          <Field label="CC Emails" value={form.ccEmails ?? ""} onChange={(value) => update("ccEmails", value)} />
          <label>
            <span className="mb-1 block text-xs font-medium text-text-secondary">Application</span>
            <Select value={form.folderId ?? ""} onChange={(event) => update("folderId", event.target.value)}>
              <option value="">Not linked</option>
              {folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.title || folder.programmeName || folder.universityName}</option>)}
            </Select>
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-text-secondary">Professor</span>
            <Select value={form.professorId ?? ""} onChange={(event) => update("professorId", event.target.value)}>
              <option value="">Not linked</option>
              {professors.map((professor) => <option key={professor.id} value={professor.id}>{professor.fullName}</option>)}
            </Select>
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-text-secondary">University</span>
            <Select value={form.universityId ?? ""} onChange={(event) => update("universityId", event.target.value)}>
              <option value="">Not linked</option>
              {universities.map((university) => <option key={university.id} value={university.id}>{university.name}</option>)}
            </Select>
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-text-secondary">University Contact</span>
            <Select value={form.universityContactId ?? ""} onChange={(event) => update("universityContactId", event.target.value)}>
              <option value="">Not linked</option>
              {contacts.filter((contact) => !form.universityId || contact.universityId === form.universityId).map((contact) => <option key={contact.id} value={contact.id}>{contact.label || contact.email} · {contact.email}</option>)}
            </Select>
          </label>
          <Field label={form.direction === "inbound" ? "Received At" : "Sent At"} type="date" value={(form.direction === "inbound" ? form.receivedAt : form.sentAt) ?? ""} onChange={(value) => update(form.direction === "inbound" ? "receivedAt" : "sentAt", value)} />
          <label className="md:col-span-2">
            <span className="mb-1 block text-xs font-medium text-text-secondary">Body / Snippet</span>
            <Textarea value={form.body ?? ""} onChange={(event) => update("body", event.target.value)} />
          </label>
          <label className="md:col-span-2">
            <span className="mb-1 block text-xs font-medium text-text-secondary">Notes</span>
            <Textarea value={form.notes ?? ""} onChange={(event) => update("notes", event.target.value)} />
          </label>
          <div className="md:col-span-2 rounded-md border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-100">
            This records old email history only. Use New Outreach Email for AI-assisted drafting.
          </div>
        </div>
      </Dialog>
    </div>
  );
}

function Metric({ label, value, badge }: { label: string; value: React.ReactNode; badge?: React.ReactNode }) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-3 pt-4">
        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-text-secondary">{label}</div>
          <div className="mt-1 text-2xl font-semibold text-text-primary">{value}</div>
        </div>
        {badge}
      </CardContent>
    </Card>
  );
}

type EmailConversation = {
  id: string;
  subject: string;
  messages: EmailRecord[];
  latest: EmailRecord;
  unreadCount: number;
};

function normalizeEmailSubject(subject: string) {
  return (subject || "No subject").replace(/^(re|fw|fwd):\s*/i, "").trim().toLowerCase();
}

function emailConversationKey(email: EmailRecord) {
  return [email.professorId || "", email.folderId || "", normalizeEmailSubject(email.subject)].filter(Boolean).join(":");
}

function groupEmailConversations(emails: EmailRecord[]): EmailConversation[] {
  const groups = new Map<string, EmailRecord[]>();
  for (const email of emails) {
    const key = emailConversationKey(email) || email.threadId || email.id;
    groups.set(key, [...(groups.get(key) ?? []), email]);
  }
  return Array.from(groups.entries()).map(([key, messages]) => {
    const sorted = [...messages].sort((first, second) => (first.receivedAt || first.sentAt || first.createdAt).localeCompare(second.receivedAt || second.sentAt || second.createdAt));
    const latest = sorted[sorted.length - 1];
    return {
      id: latest.threadId || key || latest.id,
      subject: latest.subject || "No subject",
      messages: sorted,
      latest,
      unreadCount: sorted.filter(isUnread).length,
    };
  }).sort((first, second) => (second.latest.receivedAt || second.latest.sentAt || second.latest.createdAt).localeCompare(first.latest.receivedAt || first.latest.sentAt || first.latest.createdAt));
}
