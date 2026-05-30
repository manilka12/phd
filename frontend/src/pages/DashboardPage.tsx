import * as React from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, CalendarClock, DatabaseBackup, FolderKanban, ListChecks, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FitScoreBadge, PriorityBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { ApplicationFolder, DashboardData, DashboardStat, EmailUpdate, PipelineItem, Task } from "@/lib/types";

const toneClass: Record<string, string> = {
  blue: "text-sky-200 border-sky-400/20 bg-sky-400/10",
  green: "text-emerald-200 border-emerald-400/20 bg-emerald-400/10",
  purple: "text-purple-200 border-purple-400/20 bg-purple-400/10",
  orange: "text-amber-200 border-amber-400/20 bg-amber-400/10",
  red: "text-red-200 border-red-400/20 bg-red-400/10",
  cyan: "text-cyan-200 border-cyan-400/20 bg-cyan-400/10",
  pink: "text-pink-200 border-pink-400/20 bg-pink-400/10",
};

const attentionStatuses = new Set(["Idea", "Researching university", "Researching professors", "Follow-up needed", "Waiting reply", "Preparing documents"]);

export function DashboardPage() {
  const [dashboard, setDashboard] = React.useState<DashboardData | null>(null);
  const [backupMessage, setBackupMessage] = React.useState("");

  const refresh = React.useCallback(() => {
    void api.getDashboard().then(setDashboard);
  }, []);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  async function runBackup() {
    const backup = await api.backupDatabase();
    setBackupMessage(`Backup created: ${backup.path}`);
    refresh();
  }

  if (!dashboard) {
    return <div className="p-6 text-sm text-text-secondary">Loading dashboard...</div>;
  }

  const foldersNeedingAttention = dashboard.activeFolders
    .filter((folder) => attentionStatuses.has(folder.status) || folder.nextAction)
    .slice(0, 6);
  const upcomingDeadlines = dashboard.activeFolders
    .filter((folder) => folder.deadline)
    .sort((first, second) => first.deadline.localeCompare(second.deadline))
    .slice(0, 6);

  return (
    <div className="space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal text-text-primary">Dashboard</h1>
          <p className="text-sm text-text-secondary">Daily command view: actions, applications, deadlines, and pipeline.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => void runBackup()}>
            <DatabaseBackup className="h-4 w-4" />
            Backup
          </Button>
          <Link to="/applications" className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-accent-blue px-3 text-sm font-medium text-slate-950 transition hover:bg-sky-300">
            <FolderKanban className="h-4 w-4" />
            New Application
          </Link>
        </div>
      </div>

      {backupMessage ? <div className="rounded-md border border-emerald-400/30 bg-emerald-400/10 p-3 text-sm text-emerald-200">{backupMessage}</div> : null}

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {dashboard.stats.slice(0, 4).map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <TodayActions tasks={dashboard.todayActions} />
        <FoldersNeedingAttention folders={foldersNeedingAttention} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
        <UpcomingDeadlines folders={upcomingDeadlines} />
        <PipelineSummary pipeline={dashboard.pipeline} />
      </div>

      <EmailUpdatesSection updates={dashboard.emailUpdates ?? []} />
    </div>
  );
}

function StatCard({ stat }: { stat: DashboardStat }) {
  return (
    <div className={`rounded-lg border p-4 ${toneClass[stat.tone] ?? toneClass.blue}`}>
      <div className="text-xs font-medium uppercase tracking-[0.18em] opacity-80">{stat.label}</div>
      <div className="mt-2 text-3xl font-semibold">{stat.value}</div>
    </div>
  );
}

function TodayActions({ tasks }: { tasks: Task[] }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Today’s Actions</CardTitle>
        <ListChecks className="h-4 w-4 text-accent-blue" />
      </CardHeader>
      <CardContent className="space-y-3">
        {tasks.length ? (
          tasks.map((task) => (
            <TaskRow key={task.id} task={task} />
          ))
        ) : (
          <EmptyPanel message="No open actions for today." />
        )}
      </CardContent>
    </Card>
  );
}

function TaskRow({ task }: { task: Task }) {
  const content = (
    <div className="flex items-center justify-between gap-4 rounded-md border border-border bg-slate-950/30 p-3">
      <div className="min-w-0">
        <div className="truncate text-sm font-medium text-text-primary">{task.title}</div>
        <div className="mt-1 flex flex-wrap gap-2 text-xs text-text-secondary">
          <span>{task.relatedName}</span>
          <span>{task.relatedContext}</span>
          <span>{formatDate(task.dueDate)}</span>
        </div>
      </div>
      <PriorityBadge value={task.priority} />
    </div>
  );

  return task.folderId ? <Link to={`/applications/${task.folderId}`}>{content}</Link> : content;
}

function FoldersNeedingAttention({ folders }: { folders: ApplicationFolder[] }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Applications Needing Attention</CardTitle>
        <AlertTriangle className="h-4 w-4 text-accent-orange" />
      </CardHeader>
      <CardContent className="space-y-3">
        {folders.length ? folders.map((folder) => <FolderAttentionCard key={folder.id} folder={folder} />) : <EmptyPanel message="No active application needs attention." />}
      </CardContent>
    </Card>
  );
}

function FolderAttentionCard({ folder }: { folder: ApplicationFolder }) {
  return (
    <Link to={`/applications/${folder.id}`} className="block rounded-md border border-border bg-slate-950/30 p-3 transition hover:border-accent-blue">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-text-primary">{folder.title || folder.programmeName || folder.programName || folder.universityName}</div>
          <div className="mt-1 truncate text-xs text-text-secondary">{folder.programmeName || folder.programName || folder.researchTopic || folder.countryName}</div>
        </div>
        <FitScoreBadge value={folder.fitScore} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <StatusBadge value={folder.status} />
        <PriorityBadge value={folder.priority} />
      </div>
      <div className="mt-3 text-xs text-text-secondary">{folder.nextAction}</div>
    </Link>
  );
}

function UpcomingDeadlines({ folders }: { folders: ApplicationFolder[] }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Upcoming Deadlines</CardTitle>
        <CalendarClock className="h-4 w-4 text-accent-cyan" />
      </CardHeader>
      <CardContent className="space-y-3">
        {folders.length ? (
          folders.map((folder) => (
            <Link key={folder.id} to={`/applications/${folder.id}`} className="flex items-center justify-between gap-4 rounded-md border border-border bg-slate-950/30 p-3 transition hover:border-accent-blue">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-text-primary">{folder.title || folder.programmeName || folder.programName || folder.universityName}</div>
                <div className="mt-1 truncate text-xs text-text-secondary">{folder.programmeName || folder.programName || folder.researchTopic || "Application"}</div>
              </div>
              <div className="text-right text-xs text-text-secondary">{formatDate(folder.deadline)}</div>
            </Link>
          ))
        ) : (
          <EmptyPanel message="No deadlines recorded yet." />
        )}
      </CardContent>
    </Card>
  );
}

function PipelineSummary({ pipeline }: { pipeline: PipelineItem[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Application Pipeline</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-4">
          {pipeline.map((item) => (
            <div key={item.status} className="rounded-md border border-border bg-slate-950/30 p-3">
              <div className="truncate text-xs font-medium text-text-secondary">{item.status}</div>
              <div className="mt-2 text-2xl font-semibold text-text-primary">{item.count}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyPanel({ message }: { message: string }) {
  return <div className="rounded-md border border-border bg-slate-950/30 p-4 text-sm text-text-secondary">{message}</div>;
}

function EmailUpdatesSection({ updates }: { updates: EmailUpdate[] }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Email Updates</CardTitle>
        <Mail className="h-4 w-4 text-accent-cyan" />
      </CardHeader>
      <CardContent className="space-y-3">
        {updates.length ? (
          updates.map((update, index) => (
            <EmailUpdateCard key={`${update.title}-${index}`} update={update} />
          ))
        ) : (
          <EmptyPanel message="No email updates yet. Sync your mail to see activity here." />
        )}
      </CardContent>
    </Card>
  );
}

function EmailUpdateCard({ update }: { update: EmailUpdate }) {
  const statusColors: Record<string, string> = {
    positive: "text-emerald-300 bg-emerald-400/10 border-emerald-400/20",
    replied: "text-sky-300 bg-sky-400/10 border-sky-400/20",
    "follow-up": "text-amber-300 bg-amber-400/10 border-amber-400/20",
    sent: "text-blue-300 bg-blue-400/10 border-blue-400/20",
    received: "text-cyan-300 bg-cyan-400/10 border-cyan-400/20",
  };
  const statusClass = statusColors[update.status] ?? "text-slate-300 bg-slate-400/10 border-slate-400/20";

  const target = update.folderId
    ? `/applications/${update.folderId}`
    : update.professorId
      ? `/professors/${update.professorId}`
      : null;

  const content = (
    <div className="flex items-center justify-between gap-4 rounded-md border border-border bg-slate-950/30 p-3 transition hover:border-accent-blue">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 shrink-0 text-accent-cyan" />
          <span className="truncate text-sm font-medium text-text-primary">{update.title}</span>
        </div>
        <div className="mt-1 flex flex-wrap gap-2 text-xs text-text-secondary">
          {update.context ? <span>{update.context}</span> : null}
          {update.occurredAt ? <span>{formatDate(update.occurredAt)}</span> : null}
        </div>
      </div>
      {update.status ? (
        <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase ${statusClass}`}>
          {update.status}
        </span>
      ) : null}
    </div>
  );

  return target ? <Link to={target}>{content}</Link> : content;
}
