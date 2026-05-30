import * as React from "react";
import { Check, Clock3, Edit3, ExternalLink, Plus, Search, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Field, SelectField, TextBlock } from "@/components/shared/FormFields";
import { PriorityBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { JsonSmartFill } from "@/components/shared/JsonSmartFill";
import { api } from "@/lib/api";
import { taskActionTypeOptions, taskPriorityOptions, taskStatusOptions } from "@/lib/options";
import { formatDate } from "@/lib/utils";
import type { Task, TaskInput } from "@/lib/types";

const initialTaskForm: TaskInput = {
  title: "",
  dueDate: "",
  priority: "Medium",
  actionType: "General",
  status: "open",
  notes: "",
};

const taskJsonExample = {
  title: "",
  dueDate: "YYYY-MM-DD or null",
  priority: "Medium",
  actionType: "Follow-up",
  status: "open",
  notes: "",
};

type SortKey = "priority" | "dueDate" | "relatedName" | "relatedContext" | "status" | "actionType";

export function TasksPage() {
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState<TaskInput>(initialTaskForm);
  const [sortKey, setSortKey] = React.useState<SortKey>("dueDate");

  const refresh = React.useCallback(() => {
    void api.listTasks().then(setTasks);
  }, []);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  const filtered = tasks
    .filter((task) =>
      [task.title, task.priority, task.actionType, task.status, task.relatedName, task.relatedContext, task.notes]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
    )
    .sort((first, second) => compareTasks(first, second, sortKey));

  const groups = groupTasks(filtered);
  const summary = {
    overdue: groups.find((group) => group.label === "Overdue")?.tasks.length ?? 0,
    today: groups.find((group) => group.label === "Today")?.tasks.length ?? 0,
    week: groups.find((group) => group.label === "This Week")?.tasks.length ?? 0,
    waiting: groups.find((group) => group.label === "Waiting")?.tasks.length ?? 0,
    done: groups.find((group) => group.label === "Done")?.tasks.length ?? 0,
  };

  function openCreate() {
    setEditingId(null);
    setForm(initialTaskForm);
    setOpen(true);
  }

  function openEdit(task: Task) {
    setEditingId(task.id);
    setForm(taskToInput(task));
    setOpen(true);
  }

  async function saveTask() {
    if (editingId) {
      await api.updateTask(editingId, form);
    } else {
      await api.createTask(form);
    }
    setForm(initialTaskForm);
    setEditingId(null);
    setOpen(false);
    refresh();
  }

  async function completeTask(task: Task) {
    await api.completeTask(task.id);
    refresh();
  }

  async function deleteTask(task: Task) {
    if (!window.confirm(`Delete task: ${task.title}?`)) {
      return;
    }
    await api.deleteTask(task.id);
    refresh();
  }

  return (
    <div className="space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Tasks</h1>
          <p className="text-sm text-text-secondary">Compact action list across applications, professors, emails, papers, and documents.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Task
        </Button>
      </div>

      <div className="grid gap-3 md:grid-cols-5">
        <SummaryTile label="Overdue" value={summary.overdue} />
        <SummaryTile label="Today" value={summary.today} />
        <SummaryTile label="This Week" value={summary.week} />
        <SummaryTile label="Waiting" value={summary.waiting} />
        <SummaryTile label="Done" value={summary.done} />
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <CardTitle>All Tasks</CardTitle>
          <div className="flex w-full max-w-2xl gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <Input className="pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter tasks" />
            </div>
            <select value={sortKey} onChange={(event) => setSortKey(event.target.value as SortKey)} className="h-9 rounded-md border border-border bg-surface px-3 text-sm text-text-primary">
              <option value="priority">Priority</option>
              <option value="dueDate">Due date</option>
              <option value="relatedName">Application</option>
              <option value="relatedContext">Professor / university</option>
              <option value="status">Status</option>
              <option value="actionType">Type</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Due</TableHead>
                <TableHead>Application</TableHead>
                <TableHead>Professor / University</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((task) => (
                <TableRow key={task.id}>
                  <TableCell className="max-w-xs">
                    <div className="truncate font-medium text-text-primary">{task.title}</div>
                    {task.generatedByRule ? <div className="mt-1 text-[10px] uppercase tracking-wider text-text-secondary">Rule: {task.generatedByRule}</div> : null}
                  </TableCell>
                  <TableCell><PriorityBadge value={task.priority} /></TableCell>
                  <TableCell className="font-mono text-xs">{formatDate(task.dueDate)}</TableCell>
                  <TableCell>{task.folderId ? <Link to={`/applications/${task.folderId}`} className="text-accent-blue hover:underline">{task.relatedName || "Open application"}</Link> : "Not linked"}</TableCell>
                  <TableCell className="max-w-[12rem] truncate text-xs text-text-secondary">{task.relatedContext || "Not linked"}</TableCell>
                  <TableCell>{task.actionType || "General"}</TableCell>
                  <TableCell><StatusBadge value={task.status} /></TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {!["done", "cancelled"].includes((task.status || "").toLowerCase()) ? <Button variant="ghost" size="sm" onClick={() => void completeTask(task)}><Check className="h-4 w-4" />Done</Button> : null}
                      <Button variant="ghost" size="sm" onClick={() => openEdit(task)}><Edit3 className="h-4 w-4" />Edit</Button>
                      {task.emailThreadId ? <Link to={`/emails/threads/${task.emailThreadId}`} className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs text-accent-blue hover:bg-slate-800"><ExternalLink className="h-3 w-3" />Email</Link> : null}
                      <Button variant="ghost" size="sm" onClick={() => void deleteTask(task)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-accent-blue" />Compact Board</CardTitle></CardHeader>
        <CardContent className="grid gap-3 lg:grid-cols-3">
          {groups.filter((group) => group.tasks.length > 0).slice(0, 6).map((group) => (
            <button key={group.label} type="button" onClick={() => setQuery(group.label === "Done" ? "done" : "")} className="rounded-md border border-border bg-slate-950/30 p-3 text-left transition hover:border-sky-400/50">
              <div className="flex items-center justify-between text-sm font-medium text-text-primary"><span>{group.label}</span><span>{group.tasks.length}</span></div>
              <div className="mt-2 space-y-1">
                {group.tasks.slice(0, 3).map((task) => <div key={task.id} className="truncate text-xs text-text-secondary">{task.title}</div>)}
              </div>
            </button>
          ))}
        </CardContent>
      </Card>

      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) setEditingId(null);
        }}
        title={editingId ? "Edit Task" : "Add Task"}
        maxWidthClassName="max-w-5xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button disabled={!form.title.trim()} onClick={() => void saveTask()}>{editingId ? "Save Changes" : "Save Task"}</Button>
          </>
        }
      >
        <TaskForm form={form} setForm={setForm} />
      </Dialog>
    </div>
  );
}

function SummaryTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-border bg-slate-950/30 p-3">
      <div className="text-xs font-medium uppercase tracking-wide text-text-secondary">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-text-primary">{value}</div>
    </div>
  );
}

function taskToInput(task: Task): TaskInput {
  return {
    title: task.title,
    folderId: task.folderId,
    professorId: task.professorId,
    relatedUniversityId: task.relatedUniversityId,
    relatedPaperId: task.relatedPaperId,
    relatedDocumentId: task.relatedDocumentId,
    emailThreadId: task.emailThreadId,
    dueDate: task.dueDate,
    priority: task.priority,
    actionType: task.actionType,
    actionKey: task.actionKey,
    generatedByRule: task.generatedByRule,
    lockedUntilStage: task.lockedUntilStage,
    dueRule: task.dueRule,
    status: task.status,
    notes: task.notes,
    completedAt: task.completedAt,
    cancelledReason: task.cancelledReason,
  };
}

function compareTasks(first: Task, second: Task, key: SortKey) {
  if (key === "priority") {
    const ranks: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };
    return (ranks[first.priority] ?? 9) - (ranks[second.priority] ?? 9);
  }
  return String(first[key] || "").localeCompare(String(second[key] || ""));
}

function groupTasks(tasks: Task[]) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weekEnd = new Date(today);
  weekEnd.setDate(today.getDate() + 7);

  const isDone = (task: Task) => ["done", "completed", "cancelled"].includes(task.status?.toLowerCase());
  const dateFor = (task: Task) => (task.dueDate ? new Date(`${task.dueDate}T00:00:00`) : null);

  return [
    { label: "Overdue", tasks: tasks.filter((task) => !isDone(task) && dateFor(task) && dateFor(task)! < today) },
    { label: "Today", tasks: tasks.filter((task) => !isDone(task) && dateFor(task)?.getTime() === today.getTime()) },
    { label: "This Week", tasks: tasks.filter((task) => !isDone(task) && dateFor(task) && dateFor(task)! > today && dateFor(task)! <= weekEnd) },
    { label: "Waiting", tasks: tasks.filter((task) => task.status?.toLowerCase() === "waiting") },
    { label: "Open / Unscheduled", tasks: tasks.filter((task) => !isDone(task) && !dateFor(task) && task.status?.toLowerCase() !== "waiting") },
    { label: "Done", tasks: tasks.filter(isDone) },
  ];
}

function TaskForm({ form, setForm }: { form: TaskInput; setForm: React.Dispatch<React.SetStateAction<TaskInput>> }) {
  const update = <K extends keyof TaskInput>(key: K, value: TaskInput[K]) => setForm((current) => ({ ...current, [key]: value }));
  return (
    <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Title" value={form.title} onChange={(value) => update("title", value)} />
        <Field label="Due Date" type="date" value={form.dueDate ?? ""} onChange={(value) => update("dueDate", value)} />
        <SelectField label="Priority" value={form.priority ?? "Medium"} options={taskPriorityOptions} onChange={(value) => update("priority", value)} />
        <SelectField label="Action Type" value={form.actionType ?? "General"} options={taskActionTypeOptions} onChange={(value) => update("actionType", value)} />
        <SelectField label="Status" value={form.status ?? "open"} options={taskStatusOptions} onChange={(value) => update("status", value)} />
        <Field label="Action Key" value={form.actionKey ?? ""} onChange={(value) => update("actionKey", value)} />
        <TextBlock label="Notes" value={form.notes ?? ""} onChange={(value) => update("notes", value)} />
      </div>
      <JsonSmartFill<TaskInput> entityType="Task" form={form} requiredFields={["title"]} example={taskJsonExample} onApply={(payload) => setForm((current) => ({ ...current, ...payload }))} />
    </div>
  );
}
