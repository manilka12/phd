import * as React from "react";
import { Link } from "react-router-dom";
import { ExternalLink, FolderKanban, Mail, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import type { EmailRecord, Publication, TimelineEvent } from "@/lib/types";
import { initials } from "./helpers";

export function OverviewMetric({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-md border border-border bg-slate-950/30 p-3">
      <div className="flex items-center gap-2 text-xs text-text-secondary">
        <Icon className="h-4 w-4 text-accent-cyan" />
        {label}
      </div>
      <div className="mt-2 text-2xl font-semibold text-text-primary">{value}</div>
    </div>
  );
}

export function PreviewPanel({ icon: Icon, title, items, empty }: { icon: React.ComponentType<{ className?: string }>; title: string; items: { label: string; meta: string; href: string }[]; empty: string }) {
  return (
    <div className="rounded-md border border-border bg-slate-950/30 p-3">
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-slate-500">
        <Icon className="h-3.5 w-3.5 text-accent-cyan" />
        {title}
      </div>
      {items.length ? (
        <div className="space-y-2">
          {items.map((item) => (
            <Link key={`${item.href}-${item.label}`} to={item.href} className="block rounded-md border border-border/70 bg-slate-950/40 p-2 transition hover:border-sky-400/50">
              <span className="block truncate text-sm text-text-primary">{item.label}</span>
              <span className="mt-0.5 block truncate text-xs text-text-secondary">{item.meta}</span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-md border border-border/70 bg-slate-950/40 p-2 text-xs text-text-secondary">{empty}</div>
      )}
    </div>
  );
}

export type EmailConversation = {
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
  return [
    email.professorId || "",
    email.folderId || "",
    normalizeEmailSubject(email.subject),
  ].filter(Boolean).join(":");
}

export function groupEmailConversations(emails: EmailRecord[]): EmailConversation[] {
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
      unreadCount: sorted.filter((email) => email.direction === "inbound" && ["received", "unread"].includes((email.status || "").toLowerCase())).length,
    };
  }).sort((first, second) => (second.latest.receivedAt || second.latest.sentAt || second.latest.createdAt).localeCompare(first.latest.receivedAt || first.latest.sentAt || first.latest.createdAt));
}

export function InfoRow({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border pb-2">
      <span className="flex items-center gap-2 text-text-secondary">
        <Icon className="h-3.5 w-3.5 text-slate-500" />
        {label}
      </span>
      <span className="truncate text-text-primary">{value}</span>
    </div>
  );
}

export function EmailConversationCard({ conversation, professorName }: { conversation: EmailConversation; professorName: string }) {
  const latest = conversation.latest;
  const first = conversation.messages[0];
  const isInbound = latest.direction === "inbound";
  const senderLabel = latest.senderEmail || (isInbound ? professorName : "You");
  const recipientLabel = latest.recipientEmails || (isInbound ? "You" : professorName);
  const dateLabel = latest.receivedAt || latest.sentAt || latest.createdAt;

  return (
    <Link
      to={`/emails/threads/${conversation.id}`}
      className={`block rounded-lg border p-4 transition hover:border-accent-blue ${conversation.unreadCount ? "border-sky-400/40 bg-sky-400/5" : "border-border bg-slate-950/30"}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-blue/15 text-accent-blue">
              {isInbound ? <Mail className="h-4 w-4" /> : <Send className="h-4 w-4" />}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-text-primary">{conversation.subject}</div>
              <div className="mt-0.5 truncate text-xs text-text-secondary">{senderLabel} → {recipientLabel}</div>
            </div>
          </div>
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {[first, latest].filter(Boolean).slice(0, 2).map((email) => (
              <div key={email.id} className="rounded-md border border-border/60 bg-slate-950/40 p-2 text-xs text-text-secondary">
                <span className="font-medium text-text-primary">{email.direction === "inbound" ? "Received" : "Sent"}</span>
                <span className="ml-2 font-mono text-[10px]">{formatDate(email.receivedAt || email.sentAt || email.createdAt)}</span>
                <div className="mt-1 line-clamp-2">{email.body || email.snippet || email.subject || "No body saved."}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className="font-mono text-[10px] text-text-secondary">{formatDate(dateLabel)}</span>
          <Badge tone={conversation.unreadCount ? "cyan" : "blue"}>{conversation.messages.length} message{conversation.messages.length === 1 ? "" : "s"}</Badge>
          {conversation.unreadCount ? <span className="rounded-full border border-sky-400/30 bg-sky-400/15 px-2 py-0.5 text-[10px] font-mono text-sky-300">{conversation.unreadCount} unread</span> : null}
        </div>
      </div>
    </Link>
  );
}

export function PaperCard({ paper }: { paper: Publication }) {
  return (
    <div className="rounded-md border border-border bg-slate-950/30 p-4 transition hover:border-cyan-400/30">
      <div className="text-sm font-semibold text-text-primary">{paper.title}</div>
      <div className="mt-1 text-xs text-text-secondary">
        {paper.authors || "Unknown authors"}
        {paper.journal ? ` · ${paper.journal}` : ""}
        {paper.year ? ` · ${paper.year}` : ""}
      </div>
      {paper.professors?.length ? (
        <div className="mt-2 flex flex-wrap gap-2">
          {paper.professors.map((professor) => (
            <Link key={professor.id} to={`/professors/${professor.id}`} className="rounded-md border border-cyan-400/20 bg-cyan-400/10 px-2 py-0.5 text-[10px] text-cyan-200 hover:border-cyan-300/50">
              {professor.fullName}
            </Link>
          ))}
        </div>
      ) : null}

      {/* Relevance bar */}
      {paper.relevanceScore > 0 ? (
        <div className="mt-3 flex items-center gap-3">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Relevance</span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-400 transition-all"
              style={{ width: `${Math.min(paper.relevanceScore, 100)}%` }}
            />
          </div>
          <span className="font-mono text-xs text-cyan-300">{paper.relevanceScore}</span>
        </div>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
        {paper.citationCount > 0 ? (
          <span className="text-text-secondary">Cited: {paper.citationCount}</span>
        ) : null}
        {paper.readStatus ? (
          <Badge tone={paper.readStatus === "Read" || paper.readStatus === "Reviewed" ? "green" : "orange"}>{paper.readStatus}</Badge>
        ) : null}
        {paper.doi ? (
          <a href={`https://doi.org/${paper.doi}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent-blue transition hover:underline">
            DOI <ExternalLink className="h-2.5 w-2.5" />
          </a>
        ) : null}
        {paper.url ? (
          <a href={paper.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent-blue transition hover:underline">
            URL <ExternalLink className="h-2.5 w-2.5" />
          </a>
        ) : null}
      </div>
    </div>
  );
}

export function EmailCard({ email, professorName }: { email: EmailRecord; professorName: string }) {
  const isInbound = email.direction === "inbound";
  const senderLabel = email.senderEmail || (isInbound ? professorName : "You");
  const recipientLabel = email.recipientEmails || (isInbound ? "You" : professorName);
  const dateLabel = email.sentAt || email.receivedAt || email.createdAt;
  const isUnread = email.status === "Received" || email.status === "Unread";

  return (
    <div className={`rounded-lg border p-4 transition ${isUnread ? "border-sky-400/40 bg-sky-400/5" : "border-border bg-slate-950/30"}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {isInbound ? (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500/40 to-sky-500/40 text-[10px] font-semibold text-white">
                {initials(professorName)}
              </div>
            ) : (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-blue/20 text-[10px] font-semibold text-accent-blue">
                <Send className="h-3 w-3" />
              </div>
            )}
            <div className="min-w-0">
              <span className="text-sm font-medium text-text-primary">{senderLabel}</span>
              <span className="mx-1 text-text-secondary">→</span>
              <span className="text-sm text-text-secondary">{recipientLabel}</span>
            </div>
          </div>
          <div className="mt-1 text-sm font-semibold text-text-primary">{email.subject || "No subject"}</div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className="font-mono text-[10px] text-text-secondary">{formatDate(dateLabel)}</span>
          <div className="flex gap-1.5">
            <Badge tone={isInbound ? "green" : "blue"}>
              {isInbound ? "↙ Received" : "↗ Sent"}
            </Badge>
            {isUnread ? (
              <span className="h-2 w-2 rounded-full bg-sky-400" />
            ) : null}
          </div>
        </div>
      </div>

      {/* Body */}
      {email.body ? (
        <div className="mt-3 whitespace-pre-wrap rounded-md border border-border/50 bg-slate-900/50 p-3 text-sm leading-relaxed text-text-secondary">
          {email.body}
        </div>
      ) : null}

      {/* Footer metadata */}
      <div className="mt-3 flex flex-wrap gap-3 text-[10px] text-text-secondary">
        {email.emailType ? <span className="rounded bg-slate-800 px-1.5 py-0.5">{email.emailType}</span> : null}
        {email.status ? <span className="rounded bg-slate-800 px-1.5 py-0.5">{email.status}</span> : null}
        {email.ccEmails ? <span className="rounded bg-slate-800 px-1.5 py-0.5">cc: {email.ccEmails}</span> : null}
        {email.folderId ? (
          <Link to={`/applications/${email.folderId}`} className="inline-flex items-center gap-1 text-accent-blue transition hover:underline">
            <FolderKanban className="h-2.5 w-2.5" /> Related Application
          </Link>
        ) : null}
      </div>

      {/* Notes */}
      {email.notes && !email.notes.toLowerCase().startsWith("imported from imap by ") ? (
        <div className="mt-2 rounded-md bg-amber-400/5 p-2 text-xs text-amber-200/80">
          <span className="font-medium">Notes:</span> {email.notes}
        </div>
      ) : null}
    </div>
  );
}

export function TimelineItem({ event }: { event: TimelineEvent }) {
  const colorMap: Record<string, string> = {
    email: "bg-sky-400",
    professor: "bg-purple-400",
    document: "bg-emerald-400",
    task: "bg-amber-400",
    folder: "bg-blue-400",
    synced: "bg-cyan-400",
  };
  const dotColor = colorMap[event.eventType] ?? colorMap[event.entityType] ?? "bg-slate-400";

  return (
    <div className="relative pb-6">
      <div className={`absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-background ${dotColor}`} />
      <div className="text-sm font-medium text-text-primary">{event.title}</div>
      {event.description ? <div className="mt-0.5 text-xs text-text-secondary">{event.description}</div> : null}
      <div className="mt-1 font-mono text-[10px] text-slate-500">{formatDate(event.occurredAt)}</div>
    </div>
  );
}

export function EmptyPanel({ message }: { message: string }) {
  return <div className="rounded-md border border-border bg-slate-950/30 p-4 text-sm text-text-secondary">{message}</div>;
}
