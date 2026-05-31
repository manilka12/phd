import * as React from "react";
import { Link, useParams } from "react-router-dom";
import { Mail, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EntityChip } from "@/components/shared/EntityChip";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { api } from "@/lib/api";
import { isUnreadInboundEmail } from "@/lib/email";
import { formatDate } from "@/lib/utils";
import type { ApplicationFolder, EmailRecord, Professor, University, UniversityContact } from "@/lib/types";

export function EmailThreadPage() {
  const { id = "" } = useParams();
  const [emails, setEmails] = React.useState<EmailRecord[]>([]);
  const [folders, setFolders] = React.useState<ApplicationFolder[]>([]);
  const [professors, setProfessors] = React.useState<Professor[]>([]);
  const [universities, setUniversities] = React.useState<University[]>([]);
  const [contacts, setContacts] = React.useState<UniversityContact[]>([]);

  const load = React.useCallback(async () => {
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
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  const selected = emails.find((email) => email.threadId === id || email.id === id);
  const selectedSubject = selected ? normalizeEmailSubject(selected.subject) : "";

  const thread = emails
    .filter((email) => {
      if (email.threadId === id || email.id === id) return true;
      if (!selected) return false;
      return (
        email.professorId === selected.professorId &&
        email.folderId === selected.folderId &&
        normalizeEmailSubject(email.subject) === selectedSubject
      );
    })
    .sort((first, second) => (first.receivedAt || first.sentAt || first.createdAt).localeCompare(second.receivedAt || second.sentAt || second.createdAt));
  const unreadReadTargets = thread
    .filter(isUnreadInboundEmail)
    .map((email) => email.threadId || email.id);
  const unreadReadSignature = Array.from(new Set(unreadReadTargets)).sort().join("|");

  React.useEffect(() => {
    if (!unreadReadSignature) return;
    async function markRead() {
      await Promise.all(unreadReadSignature.split("|").map((target) => api.markEmailThreadRead(target)));
      await load();
    }
    void markRead();
  }, [load, unreadReadSignature]);

  const primary = thread[0];
  const folder = folders.find((item) => item.id === primary?.folderId);
  const professor = professors.find((item) => item.id === primary?.professorId);
  const university = universities.find((item) => item.id === primary?.universityId);
  const contact = contacts.find((item) => item.id === primary?.universityContactId);

  return (
    <div className="space-y-5 p-5">
      <Link to="/emails" className="text-xs text-text-secondary hover:text-accent-blue">← Emails</Link>
      <div className="rounded-lg border border-border bg-surface p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-text-primary">{primary?.subject || "Email Thread"}</h1>
            <div className="mt-2 flex flex-wrap gap-2">
              <EntityChip type="folder" id={folder?.id} label={folder?.title || folder?.programmeName || folder?.universityName} />
              <EntityChip type="professor" id={professor?.id} label={professor?.fullName} />
              <EntityChip type="university" id={university?.id} label={university?.name} />
              {contact ? <span className="rounded-full border border-border bg-slate-950/50 px-2 py-0.5 text-xs text-text-secondary">{contact.label || contact.email}</span> : null}
            </div>
          </div>
          <Badge tone="cyan">{thread.length} message{thread.length === 1 ? "" : "s"}</Badge>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Mail className="h-5 w-5 text-accent-blue" />Conversation</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {thread.length ? (
            thread.map((email) => <ThreadMessage key={email.id} email={email} professorName={professor?.fullName || "Professor"} />)
          ) : (
            <div className="rounded-md border border-border bg-slate-950/30 p-4 text-sm text-text-secondary">
              No message was found for thread or email ID: <span className="font-mono text-text-primary">{id}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ThreadMessage({ email, professorName }: { email: EmailRecord; professorName: string }) {
  const inbound = email.direction === "inbound";
  const date = email.receivedAt || email.sentAt || email.createdAt;
  const sender = email.senderEmail || (inbound ? professorName : "You");
  const recipient = email.recipientEmails || (inbound ? "You" : professorName);
  const body = email.body || email.snippet || "";
  const bodyParts = splitQuotedBody(body);

  return (
    <div className={`rounded-lg border p-4 ${inbound ? "border-cyan-400/30 bg-cyan-400/5" : "border-border bg-slate-950/30"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          {inbound ? <Mail className="h-4 w-4 text-accent-cyan" /> : <Send className="h-4 w-4 text-accent-blue" />}
          <div>
            <div className="text-sm font-medium text-text-primary">{sender} <span className="text-text-secondary">→</span> {recipient}</div>
            <div className="font-mono text-[10px] text-text-secondary">{formatDate(date)}</div>
          </div>
        </div>
        <StatusBadge value={email.status} />
      </div>
      <div className="mt-3 text-sm font-semibold text-text-primary">{email.subject || "No subject"}</div>
      {body ? (
        <div className="mt-3 rounded-md border border-border/70 bg-slate-950/40 p-3 text-sm text-text-secondary">
          {bodyParts.main ? <div className="whitespace-pre-wrap leading-relaxed">{bodyParts.main}</div> : null}
          {bodyParts.quoted ? (
            <details className="mt-3 rounded-md border border-slate-700/70 bg-slate-950/60">
              <summary className="cursor-pointer px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Show quoted previous message
              </summary>
              <div className="max-h-80 overflow-auto whitespace-pre-wrap border-t border-slate-800 px-3 py-2 text-xs leading-relaxed text-slate-400">
                {bodyParts.quoted}
              </div>
            </details>
          ) : null}
        </div>
      ) : <div className="mt-3 rounded-md border border-border/70 bg-slate-950/40 p-3 text-sm text-text-secondary">No message body saved.</div>}
      {email.mailbox || email.providerMessageId ? <div className="mt-2 text-[11px] text-text-secondary">{[email.mailbox, email.providerMessageId].filter(Boolean).join(" · ")}</div> : null}
      {email.externalProvider === "imap" ? (
        <div className="mt-2 rounded-md border border-slate-700/70 bg-slate-950/35 p-2 text-[11px] text-text-secondary">
          IMAP sync currently imports message bodies and headers only. Attachment download is not enabled for this synced message.
        </div>
      ) : null}
      {email.notes && !email.notes.toLowerCase().startsWith("imported from imap by ") ? <div className="mt-3 rounded-md border border-amber-400/20 bg-amber-400/5 p-3 text-xs text-amber-100">{email.notes}</div> : null}
    </div>
  );
}

function normalizeEmailSubject(subject: string) {
  return (subject || "No subject").replace(/^(re|fw|fwd):\s*/i, "").trim().toLowerCase();
}

function splitQuotedBody(body: string) {
  const normalized = body.replace(/\r\n/g, "\n");
  const lineMarker = normalized.search(/(^|\n)\s*(On .{8,240}?wrote:|>)/i);
  const inlineMarker = normalized.search(/\sOn .{8,240}?wrote:\s*/i);
  const marker = lineMarker >= 0 ? lineMarker : inlineMarker;
  if (marker < 0) {
    return { main: normalized.trim(), quoted: "" };
  }
  return {
    main: normalized.slice(0, marker).trim(),
    quoted: normalized.slice(marker).trim(),
  };
}
