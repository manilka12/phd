import * as React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock3, ExternalLink, Lock, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Panel } from "@/components/shared/Panel";
import { FitScoreBadge, PriorityBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { ApplicationFolderDetail, WorkflowAction } from "@/lib/types";

export function Metric({ label, value }: { label: string; value: React.ReactNode }) {
  return <Panel className="min-w-0"><div className="text-xs text-text-secondary">{label}</div><div className="mt-1 truncate text-sm font-medium text-text-primary">{value}</div></Panel>;
}

export function InfoLine({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between gap-4 border-b border-border pb-2 text-sm"><span className="text-text-secondary">{label}</span><span className="truncate text-text-primary">{value}</span></div>;
}

export function ProfessorsTable({ detail, onAdd }: { detail: ApplicationFolderDetail; onAdd: () => void }) {
  const outreachByProfessor = new Map(detail.professorOutreach.map((item) => [item.professorId, item]));
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between"><CardTitle>Professors</CardTitle><Button variant="secondary" size="sm" onClick={onAdd}><Plus className="h-4 w-4" />Add</Button></CardHeader>
      <CardContent className="pt-0">
        <Table><TableHeader><TableRow><TableHead>Name</TableHead><TableHead>University</TableHead><TableHead>Outreach</TableHead><TableHead>Fit</TableHead><TableHead>Email</TableHead></TableRow></TableHeader>
          <TableBody>{detail.professors.map((professor) => {
            const outreach = outreachByProfessor.get(professor.id);
            return <TableRow key={professor.id}><TableCell><Link to={`/professors/${professor.id}`} className="font-medium text-text-primary hover:text-accent-blue">{professor.fullName}</Link></TableCell><TableCell>{professor.universityName}</TableCell><TableCell><StatusBadge value={outreach?.outreachStage || "Not contacted"} /></TableCell><TableCell><FitScoreBadge value={professor.fitScore} /></TableCell><TableCell>{professor.email || "Missing"}</TableCell></TableRow>;
          })}</TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function ActionRoadmapPanel({ actions, onOpen, className }: { actions: WorkflowAction[]; onOpen: (key: string) => void; className?: string }) {
  const groups = [
    { label: "Available now", state: "available", icon: CheckCircle2 },
    { label: "Waiting", state: "waiting", icon: Clock3 },
    { label: "Locked for later", state: "locked", icon: Lock },
  ];
  return (
    <div className={className}>
      <div className="grid gap-3 lg:grid-cols-3">
        {groups.map((group) => {
          const Icon = group.icon;
          const rows = actions.filter((action) => action.state === group.state);
          return (
            <div key={group.state} className="rounded-md border border-border bg-slate-950/30 p-3">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-text-primary"><Icon className="h-4 w-4 text-accent-cyan" />{group.label}</div>
              <div className="space-y-2">
                {rows.length ? rows.map((action) => (
                  <button key={action.key} type="button" disabled={action.state === "locked"} onClick={() => onOpen(action.key)} className="w-full rounded-md border border-border/70 bg-slate-950/40 p-2 text-left text-xs transition enabled:hover:border-sky-400/50 disabled:cursor-not-allowed disabled:opacity-55">
                    <span className="block font-medium text-text-primary">{action.label}</span>
                    {action.reason ? <span className="mt-1 block text-text-secondary">{action.reason}</span> : null}
                  </button>
                )) : <div className="rounded-md border border-border/70 bg-slate-950/40 p-2 text-xs text-text-secondary">No actions in this lane.</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ProfessorOutreachPanel({
  detail,
  onAdd,
  onReply,
  onPositive,
  onRejected,
}: {
  detail: ApplicationFolderDetail;
  onAdd: () => void;
  onReply: (professorId: string) => void;
  onPositive: (professorId: string) => void;
  onRejected: (professorId: string) => void;
}) {
  const outreachByProfessor = new Map(detail.professorOutreach.map((item) => [item.professorId, item]));
  return (
    <Card className="group">
      <CardHeader className="flex-row items-center justify-between"><CardTitle>Professor Outreach</CardTitle><Button variant="secondary" size="sm" onClick={onAdd}><Plus className="h-4 w-4" />Add</Button></CardHeader>
      <CardContent className="space-y-3">
        {detail.professors.length ? detail.professors.map((professor) => {
          const outreach = outreachByProfessor.get(professor.id);
          return (
            <div key={professor.id} className="rounded-lg border border-border bg-slate-950/30 p-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link to={`/professors/${professor.id}`} className="font-medium text-text-primary hover:text-accent-blue">{professor.fullName}</Link>
                  <div className="mt-1 text-xs text-text-secondary">Email: {professor.email || "missing"}</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <StatusBadge value={outreach?.outreachStage || "Not contacted"} />
                    {outreach?.latestOutcome ? <StatusBadge value={outreach.latestOutcome} /> : null}
                    {outreach?.nextFollowUpDueAt ? <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-xs text-amber-200">Next follow-up: {formatDate(outreach.nextFollowUpDueAt)}</span> : null}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="ghost" size="sm" onClick={() => onReply(professor.id)}>Reply received</Button>
                  <Button variant="ghost" size="sm" onClick={() => onPositive(professor.id)}>Positive</Button>
                  <Button variant="ghost" size="sm" onClick={() => onRejected(professor.id)}>Rejected</Button>
                </div>
              </div>
            </div>
          );
        }) : <div className="rounded-md border border-border bg-slate-950/30 p-4 text-sm text-text-secondary">No professors linked yet.</div>}
      </CardContent>
    </Card>
  );
}

export function DocumentsTable({ detail, onAdd }: { detail: ApplicationFolderDetail; onAdd: () => void }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between"><CardTitle>Documents</CardTitle><Button variant="secondary" size="sm" onClick={onAdd}><Plus className="h-4 w-4" />Add</Button></CardHeader>
      <CardContent className="pt-0">
        <Table><TableHeader><TableRow><TableHead>Document</TableHead><TableHead>Version</TableHead><TableHead>Status</TableHead><TableHead>Sent</TableHead><TableHead>Path</TableHead></TableRow></TableHeader>
          <TableBody>{detail.documents.map((document) => <TableRow key={document.id} className="cursor-pointer" onClick={() => document.filePath && void api.openPath(document.filePath)}><TableCell><div className="font-medium text-text-primary">{document.baseTitle}</div><div className="mt-1 text-xs text-text-secondary">{document.documentType}</div></TableCell><TableCell>{document.versionName}</TableCell><TableCell><StatusBadge value={document.status} /></TableCell><TableCell>{document.sentCount}</TableCell><TableCell><span className="inline-flex max-w-xs items-center gap-2 truncate">{document.filePath}<ExternalLink className="h-3 w-3 shrink-0" /></span></TableCell></TableRow>)}</TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function PapersTable({
  detail,
  onAdd,
  highlightPaperId = "",
  onMarkSummarized,
}: {
  detail: ApplicationFolderDetail;
  onAdd: () => void;
  highlightPaperId?: string;
  onMarkSummarized?: (paperId: string) => void;
}) {
  const groups = groupPapersByProfessor(detail);
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between"><CardTitle>Papers</CardTitle><Button variant="secondary" size="sm" onClick={onAdd}><Plus className="h-4 w-4" />Add</Button></CardHeader>
      <CardContent className="space-y-4 pt-0">
        {groups.length ? groups.map((group) => (
          <div key={group.id} className="rounded-md border border-border bg-slate-950/20">
            <div className="flex items-center justify-between border-b border-border px-3 py-2">
              <Link to={group.id === "unassigned" ? "#" : `/professors/${group.id}`} className="text-sm font-medium text-text-primary hover:text-accent-blue">{group.name}</Link>
              <span className="text-xs text-text-secondary">{group.papers.length} paper{group.papers.length === 1 ? "" : "s"}</span>
            </div>
            <Table>
              <TableHeader><TableRow><TableHead>Paper</TableHead><TableHead>Year</TableHead><TableHead>Relevance</TableHead><TableHead>Status</TableHead><TableHead>Notes</TableHead><TableHead>DOI</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {group.papers.map((paper) => (
                  <TableRow id={`paper-row-${paper.id}`} key={`${group.id}-${paper.id}`} className={paper.id === highlightPaperId ? "bg-amber-400/10 ring-1 ring-amber-300/30" : ""}>
                    <TableCell><Link to={`/papers/${paper.id}`} className="font-medium text-text-primary hover:text-accent-blue">{paper.title}</Link></TableCell>
                    <TableCell>{paper.year || ""}</TableCell>
                    <TableCell><FitScoreBadge value={paper.relevanceScore} /></TableCell>
                    <TableCell>{paper.readStatus}</TableCell>
                    <TableCell className="max-w-xs truncate text-xs text-text-secondary">{paper.userNotes || paper.mainIdea || "No notes"}</TableCell>
                    <TableCell className="max-w-[180px] truncate">{paper.doi}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <Button variant="ghost" size="sm" onClick={() => onMarkSummarized?.(paper.id)}>Mark summarized</Button>
                        <Link to={`/papers/${paper.id}`} className="inline-flex h-8 items-center rounded-md px-2 text-xs text-accent-blue hover:bg-slate-800/60">Open paper</Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )) : <div className="rounded-md border border-border bg-slate-950/30 p-4 text-sm text-text-secondary">No papers linked yet.</div>}
      </CardContent>
    </Card>
  );
}

function groupPapersByProfessor(detail: ApplicationFolderDetail) {
  const groups = new Map<string, { id: string; name: string; papers: ApplicationFolderDetail["publications"] }>();
  for (const paper of detail.publications) {
    const professors = paper.professors?.length ? paper.professors : [{ id: "unassigned", fullName: "Unassigned papers", universityId: "", universityName: "" }];
    for (const professor of professors) {
      if (!groups.has(professor.id)) {
        groups.set(professor.id, { id: professor.id, name: professor.fullName, papers: [] });
      }
      groups.get(professor.id)?.papers.push(paper);
    }
  }
  return Array.from(groups.values());
}

export function TasksPanel({ detail, onAdd }: { detail: ApplicationFolderDetail; onAdd: () => void }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between"><CardTitle>Tasks</CardTitle><Button variant="secondary" size="sm" onClick={onAdd}><Plus className="h-4 w-4" />Add</Button></CardHeader>
      <CardContent className="space-y-3 pt-0">{detail.tasks.length ? detail.tasks.map((task) => <div key={task.id} className="flex items-center justify-between rounded-md border border-border bg-slate-950/30 p-3"><div><div className="text-sm font-medium text-text-primary">{task.title}</div><div className="mt-1 text-xs text-text-secondary">{formatDate(task.dueDate)}</div></div><PriorityBadge value={task.priority} /></div>) : <div className="rounded-md border border-border bg-slate-950/30 p-4 text-sm text-text-secondary">No tasks yet.</div>}</CardContent>
    </Card>
  );
}

export function TimelinePanel({ detail }: { detail: ApplicationFolderDetail }) {
  return (
    <Card><CardContent className="space-y-3 pt-4">{detail.timeline.map((event) => <div key={event.id} className="grid gap-3 rounded-md border border-border bg-slate-950/30 p-3 md:grid-cols-[9rem_1fr]"><div className="text-xs text-text-secondary">{formatDate(event.occurredAt)}</div><div><div className="text-sm font-medium text-text-primary">{event.title}</div><div className="mt-1 text-xs text-text-secondary">{event.description}</div></div></div>)}</CardContent></Card>
  );
}
