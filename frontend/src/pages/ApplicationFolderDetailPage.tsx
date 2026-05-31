import * as React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  BookOpen,
  Check,
  Circle,
  Edit3,
  FilePlus2,
  FolderOpen,
  Trash2,
  UserPlus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ApplicationFolderForm, applicationFolderFormFromFolder, buildApplicationFolderPayload, canSaveApplicationFolder, initialApplicationFolderForm } from "@/components/forms/ApplicationFolderForm";
import { FitScoreBadge, PriorityBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { EntityChip } from "@/components/shared/EntityChip";
import { ProfessorAvatarChip } from "@/components/shared/ProfessorAvatarChip";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type {
  ApplicationFolderDetail,
  ApplicationFolderInput,
  DocumentVersionInput,
  Professor,
  ProfessorInput,
  PublicationInput,
  TaskInput,
  University,
} from "@/lib/types";
import { DocumentForm, PaperForm, ProfessorForm, TaskForm } from "./application-folder-detail/ApplicationFolderForms";
import { ActionRoadmapPanel, DocumentsTable, Metric, PapersTable, ProfessorsTable, ProfessorOutreachPanel, TasksPanel, TimelinePanel } from "./application-folder-detail/ApplicationFolderSections";


const tabs = ["Overview", "Professors", "Documents", "Papers", "Tasks", "Timeline", "Notes", "Source Evidence"];

type ActionDialog = "edit-folder" | "professor" | "document" | "paper" | "task" | null;

export function ApplicationFolderDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = React.useState<ApplicationFolderDetail | null>(null);
  const [action, setAction] = React.useState<ActionDialog>(null);
  const [folderForm, setFolderForm] = React.useState<ApplicationFolderInput>(initialApplicationFolderForm);
  const [professorForm, setProfessorForm] = React.useState<ProfessorInput>({ fullName: "", fitScore: 0 });
  const [documentForm, setDocumentForm] = React.useState<DocumentVersionInput>({ documentType: "CV", baseTitle: "", versionName: "", status: "Draft" });
  const [paperForm, setPaperForm] = React.useState<PublicationInput>({ title: "", year: 0, relevanceScore: 0, readStatus: "To read" });
  const [taskForm, setTaskForm] = React.useState<TaskInput>({ title: "", priority: "Medium", actionType: "Follow-up", status: "open" });
  const [savedUniversities, setSavedUniversities] = React.useState<University[]>([]);
  const [savedProfessors, setSavedProfessors] = React.useState<Professor[]>([]);
  const [activeTab, setActiveTab] = React.useState("Overview");
  const [highlightPaperId, setHighlightPaperId] = React.useState("");

  const refresh = React.useCallback(() => {
    if (id) {
      void api.getApplicationFolder(id).then(setDetail);
    }
  }, [id]);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  React.useEffect(() => {
    void api.listUniversities().then(setSavedUniversities);
    void api.listProfessors().then(setSavedProfessors);
  }, []);

  if (!detail) {
    return <div className="p-6 text-sm text-text-secondary">Loading application...</div>;
  }

  const currentDetail = detail;
  const { folder } = currentDetail;

  function openEditFolder() {
    setFolderForm(applicationFolderFormFromFolder(folder));
    setAction("edit-folder");
  }

  function openAddProfessor() {
    setProfessorForm({ fullName: "", universityId: folder.universityId, universityName: folder.universityName, fitScore: folder.fitScore });
    setAction("professor");
  }

  function openAddDocument() {
    setDocumentForm({ documentType: "CV", baseTitle: "", versionName: "", filePath: "", folderId: folder.id, applicationId: folder.id, universityId: folder.universityId, programId: folder.programId, professorId: folder.primaryProfessorId, topic: folder.researchTopic, status: "Draft" });
    setAction("document");
  }

  function openAddPaper() {
    const linkedProfessorIds = currentDetail.professors.map((professor) => professor.id);
    setPaperForm({ title: "", folderId: folder.id, applicationId: folder.id, professorId: folder.primaryProfessorId, professorIds: linkedProfessorIds.length ? linkedProfessorIds : [folder.primaryProfessorId].filter(Boolean), year: 0, relevanceScore: folder.fitScore, readStatus: "To read" });
    setAction("paper");
  }

  function openAddTask() {
    setTaskForm({ title: "", folderId: folder.id, applicationId: folder.id, professorId: folder.primaryProfessorId, priority: "Medium", actionType: "Follow-up", status: "open" });
    setAction("task");
  }

  async function saveAction() {
    if (action === "edit-folder") {
      await api.updateApplicationFolder(folder.id, buildApplicationFolderPayload(folderForm));
    }
    if (action === "professor") {
      if (professorForm.existingProfessorId) {
        await api.linkProfessorToApplication(folder.id, professorForm.existingProfessorId);
      } else {
        await api.addProfessorToApplication(folder.id, professorForm);
      }
    }
    if (action === "document") {
      await api.createDocumentVersion({ ...documentForm, folderId: folder.id, applicationId: folder.id, universityId: folder.universityId, professorId: folder.primaryProfessorId });
    }
    if (action === "paper") {
      const created = await api.createPublication({ ...paperForm, folderId: folder.id, applicationId: folder.id, professorId: folder.primaryProfessorId, professorIds: paperForm.professorIds?.length ? paperForm.professorIds : [folder.primaryProfessorId].filter(Boolean) });
      setAction(null);
      refresh();
      navigate(`/papers/${created.id}`);
      return;
    }
    if (action === "task") {
      await api.createTask({ ...taskForm, folderId: folder.id, applicationId: folder.id, professorId: folder.primaryProfessorId });
    }
    setAction(null);
    refresh();
  }

  async function deleteFolder() {
    if (!window.confirm(`Delete ${folder.title || folder.universityName}? This will remove linked tasks and email cache entries, and unlink documents.`)) {
      return;
    }
    await api.deleteApplicationFolder(folder.id);
    navigate("/applications");
  }

  function openVault() {
    void api.openPath(folder.vaultPath).catch(() => window.alert("Vault path was not found on disk."));
  }

  const actionTitle = {
    "edit-folder": "Edit Application",
    professor: "Add Professor",
    document: "Add Document",
    paper: "Add Paper",
    task: "Add Task",
  }[action ?? "edit-folder"];

  const canSaveAction =
    (action === "edit-folder" && canSaveApplicationFolder(folderForm)) ||
    (action === "professor" && Boolean(professorForm.fullName?.trim())) ||
    (action === "document" && Boolean(documentForm.baseTitle?.trim())) ||
    (action === "paper" && Boolean(paperForm.title?.trim())) ||
    (action === "task" && Boolean(taskForm.title?.trim()));

  const doneChecks = detail.completenessChecks.filter((item) => item.done).length;
  const completionPercent = detail.completenessChecks.length ? Math.round((doneChecks / detail.completenessChecks.length) * 100) : 0;
  const primaryProfessor = detail.professors.find((item) => item.id === folder.primaryProfessorId) ?? detail.professors[0];
  const nextActionText = folder.nextAction || folder.nextActionGenerated || detail.actionRoadmap.find((item) => item.state === "available")?.label || "Review application";
  const nextWorkflowAction = currentDetail.actionRoadmap.find((item) => item.label === nextActionText) ?? currentDetail.actionRoadmap.find((item) => item.state === "available");

  function openWorkflowAction(key: string) {
    const workflowAction = currentDetail.actionRoadmap.find((item) => item.key === key);
    if (["add_programme_name", "add_funding_status", "add_deadline", "add_official_url", "add_research_topic"].includes(key)) {
      openEditFolder();
      return;
    }
    if (["add_professor", "add_professor_email"].includes(key)) {
      openAddProfessor();
      return;
    }
    if (key === "add_related_papers") {
      openAddPaper();
      return;
    }
    if (key === "read_summarize_paper") {
      if (workflowAction?.targetId) {
        setActiveTab("Papers");
        setHighlightPaperId(workflowAction.targetId);
        window.setTimeout(() => {
          document.getElementById(`paper-row-${workflowAction.targetId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 80);
      } else {
        openAddPaper();
      }
      return;
    }
    if (key === "send_first_email" || key === "waiting_reply") {
      openAddTask();
      return;
    }
    if (key === "prepare_documents" || key === "write_cv" || key === "write_sop" || key === "write_proposal") {
      openAddDocument();
      return;
    }
    openEditFolder();
  }

  async function markReply(professorId: string, outcome: string) {
    await api.markProfessorReply(folder.id, professorId, outcome);
    refresh();
  }

  async function markPositive(professorId: string) {
    await api.markOpportunityPositive(folder.id, professorId, "");
    refresh();
  }

  async function markRejected(professorId: string) {
    await api.markOpportunityRejected(folder.id, professorId, "Rejected");
    refresh();
  }

  async function markPaperSummarized(paperId: string) {
    const paper = currentDetail.publications.find((item) => item.id === paperId);
    if (!paper) {
      return;
    }
    await api.updatePublication(paperId, {
      title: paper.title,
      abstract: paper.abstract,
      year: paper.year,
      journal: paper.journal,
      doi: paper.doi,
      url: paper.url,
      citationCount: paper.citationCount,
      authors: paper.authors,
      keywords: paper.keywords,
      source: paper.source,
      pdfFilePath: paper.pdfFilePath,
      relevanceScore: paper.relevanceScore,
      readStatus: "Summarized",
      useInEmail: paper.useInEmail,
      userNotes: paper.userNotes,
      mainIdea: paper.mainIdea,
      whyRelevant: paper.whyRelevant,
      methodsData: paper.methodsData,
      emailMention: paper.emailMention,
      researchGap: paper.researchGap,
      folderId: folder.id,
      professorId: folder.primaryProfessorId,
      professorIds: paper.professors?.map((professor) => professor.id) ?? [],
    });
    setHighlightPaperId("");
    refresh();
  }

  async function skipCurrentPaperAction() {
    const nextAction = nextActionAfterPaperSkip(currentDetail);
    await api.updateApplicationFolder(folder.id, buildApplicationFolderPayload({
      ...applicationFolderFormFromFolder(folder),
      nextActionManual: nextAction,
      nextActionSource: "manual",
    }));
    refresh();
  }

  const canResolvePaperAction = nextWorkflowAction?.key === "read_summarize_paper" && Boolean(nextWorkflowAction.targetId);

  return (
    <div className="space-y-5 p-5">
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-sky-950/40 p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <Link to="/applications" className="mb-3 inline-flex text-xs text-text-secondary hover:text-accent-blue">
                ← Applications
              </Link>
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-text-secondary">
                <span>{folder.countryName || "Country not set"}</span>
                <span>·</span>
                <EntityChip type="university" id={folder.universityId} label={folder.universityName} />
              </div>
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-400/10 text-xl font-semibold text-sky-200">
                  {(folder.universityName || folder.title || "U").split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h1 className="truncate text-2xl font-semibold text-text-primary">{folder.title || folder.programmeName || folder.programName || folder.universityName}</h1>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <EntityChip type="folder" label={folder.programmeName || folder.programName || "Programme not set"} />
                    <EntityChip type="lab" id={folder.labId} label={folder.labName} />
                    {primaryProfessor ? <ProfessorAvatarChip professor={primaryProfessor} showName size="sm" /> : <EntityChip type="professor" label="No professor yet" />}
                  </div>
                  {folder.researchTopic ? <p className="mt-2 text-sm text-text-secondary">{folder.researchTopic}</p> : null}
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <StatusBadge value={folder.status} />
                <PriorityBadge value={folder.priority} />
                <Badge tone="cyan">{folder.fundingStatus || "funding unknown"}</Badge>
                <Badge tone="orange">Deadline: {formatDate(folder.deadline)}</Badge>
                <FitScoreBadge value={folder.fitScore} />
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="secondary" onClick={openEditFolder}><Edit3 className="h-4 w-4" />Edit</Button>
              <Button variant="secondary" onClick={openAddProfessor}><UserPlus className="h-4 w-4" />Professor</Button>
              <Button variant="secondary" onClick={openAddDocument}><FilePlus2 className="h-4 w-4" />Document</Button>
              <Button variant="secondary" onClick={openAddPaper}><BookOpen className="h-4 w-4" />Paper</Button>
              <Button variant="secondary" onClick={openVault}><FolderOpen className="h-4 w-4" />Vault</Button>
              <Button variant="secondary" onClick={() => void deleteFolder()}><Trash2 className="h-4 w-4" />Delete</Button>
            </div>
          </div>
        </div>
        <div className="border-t border-border bg-amber-400/10 px-5 py-3 text-sm text-amber-100">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => openWorkflowAction(nextWorkflowAction?.key ?? "edit")} className="text-left transition hover:text-amber-50">
              <span className="font-medium text-amber-200">Next action:</span> {nextActionText}
            </button>
            {canResolvePaperAction ? (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => void markPaperSummarized(nextWorkflowAction?.targetId ?? "")}>Mark summarized</Button>
                <Button size="sm" variant="ghost" onClick={() => void skipCurrentPaperAction()}>Skip for now</Button>
              </div>
            ) : null}
          </div>
        </div>
        <div className="border-t border-border p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <div className="text-sm font-medium text-text-primary">Progress: {completionPercent}% · {doneChecks} of {detail.completenessChecks.length} complete</div>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full rounded-full bg-sky-400" style={{ width: `${completionPercent}%` }} />
          </div>
          {detail.completenessChecks.length ? (
            <div className="mt-3">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-text-secondary">Readiness checks</div>
                <div className="text-[11px] text-text-secondary">{detail.completenessChecks.length - doneChecks} remaining</div>
              </div>
              <div className="grid gap-1.5 md:grid-cols-3 xl:grid-cols-4">
                {detail.completenessChecks.map((item) => (
                  <div key={item.label} className={`flex min-h-7 items-center gap-1.5 rounded border px-2 py-1 text-[11px] ${item.done ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-100" : "border-border bg-slate-950/30 text-text-secondary"}`}>
                    {item.done ? <Check className="h-3 w-3 shrink-0 text-emerald-300" /> : <Circle className="h-3 w-3 shrink-0 text-slate-500" />}
                    <span className="min-w-0 truncate leading-tight">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
          <ActionRoadmapPanel actions={detail.actionRoadmap} onOpen={openWorkflowAction} className="mt-4" />
        </div>
      </div>

      <Tabs defaultValue="Overview" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          {tabs.map((tab) => <TabsTrigger key={tab} value={tab}>{tab}</TabsTrigger>)}
        </TabsList>

        <TabsContent value="Overview">
          <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
            <Card>
              <CardHeader className="flex-row items-center justify-between"><CardTitle>Application Details</CardTitle><Button variant="ghost" size="sm" onClick={openEditFolder}><Edit3 className="h-4 w-4" />Edit</Button></CardHeader>
              <CardContent className="grid gap-3 md:grid-cols-2">
                <Metric label="University" value={<EntityChip type="university" id={folder.universityId} label={folder.universityName} />} />
                <Metric label="Country" value={folder.countryName || "Not set"} />
                <Metric label="Programme" value={folder.programmeName || folder.programName || "Not set"} />
                <Metric label="Department" value={folder.departmentName || "Not set"} />
                <Metric label="Lab" value={<EntityChip type="lab" id={folder.labId} label={folder.labName} />} />
                <Metric label="Funding" value={folder.fundingStatus || "unknown"} />
                <Metric label="Official URL" value={folder.officialUrl ? <a href={folder.officialUrl} target="_blank" rel="noreferrer" className="text-accent-blue hover:underline">{folder.officialUrl}</a> : "Not set"} />
                <Metric label="Style" value={folder.applicationStyle || "Unknown"} />
                <Metric label="Fit Score" value={<FitScoreBadge value={folder.fitScore} />} />
                <Metric label="Deadline" value={formatDate(folder.deadline)} />
                <Metric label="Vault" value={folder.vaultPath || "Not created"} />
              </CardContent>
            </Card>
            <ProfessorOutreachPanel detail={detail} onAdd={openAddProfessor} onReply={(professorId) => void markReply(professorId, "Neutral / needs reply")} onPositive={(professorId) => void markPositive(professorId)} onRejected={(professorId) => void markRejected(professorId)} />
          </div>
        </TabsContent>

        <TabsContent value="Professors"><ProfessorsTable detail={detail} onAdd={openAddProfessor} /></TabsContent>
        <TabsContent value="Documents"><DocumentsTable detail={detail} onAdd={openAddDocument} /></TabsContent>
        <TabsContent value="Papers"><PapersTable detail={detail} onAdd={openAddPaper} highlightPaperId={highlightPaperId} onMarkSummarized={(paperId) => void markPaperSummarized(paperId)} /></TabsContent>
        <TabsContent value="Tasks"><TasksPanel detail={detail} onAdd={openAddTask} /></TabsContent>
        <TabsContent value="Timeline"><TimelinePanel detail={detail} /></TabsContent>
        <TabsContent value="Notes">
          <Card><CardHeader><CardTitle>Private Notes</CardTitle></CardHeader><CardContent><div className="min-h-32 rounded-md border border-border bg-slate-950/30 p-4 text-sm text-text-secondary">{folder.notes || "No notes yet."}</div></CardContent></Card>
        </TabsContent>
        <TabsContent value="Source Evidence">
          <Card><CardHeader><CardTitle>Source Evidence</CardTitle></CardHeader><CardContent><div className="rounded-md border border-border bg-slate-950/30 p-4 text-sm text-text-secondary">{detail.sourceEvidenceCount} source record{detail.sourceEvidenceCount === 1 ? "" : "s"} linked to this application. Imported fields should stay unverified until checked.</div></CardContent></Card>
        </TabsContent>
      </Tabs>

      <Dialog
        open={action !== null}
        onOpenChange={(open) => !open && setAction(null)}
        title={actionTitle}
        maxWidthClassName="max-w-5xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAction(null)}>Cancel</Button>
            <Button disabled={!canSaveAction} onClick={() => void saveAction()}>Save</Button>
          </>
        }
      >
        {action === "edit-folder" ? (
          <ApplicationFolderForm form={folderForm} setForm={setFolderForm} universities={savedUniversities} professors={savedProfessors} />
        ) : null}
        {action === "professor" ? <ProfessorForm form={professorForm} setForm={setProfessorForm} /> : null}
        {action === "document" ? <DocumentForm form={documentForm} setForm={setDocumentForm} /> : null}
        {action === "paper" ? <PaperForm form={paperForm} setForm={setPaperForm} professors={detail.professors} /> : null}
        {action === "task" ? <TaskForm form={taskForm} setForm={setTaskForm} /> : null}
      </Dialog>
    </div>
  );
}

function nextActionAfterPaperSkip(detail: ApplicationFolderDetail) {
  const folderStatus = (detail.folder.status || "").toLowerCase();
  const latestOutcome = detail.professorOutreach.map((item) => item.latestOutcome || item.outreachStage).join(" ").toLowerCase();
  const hasPositiveSignal = folderStatus.includes("positive") || latestOutcome.includes("positive") || latestOutcome.includes("asked for") || latestOutcome.includes("meeting");
  if (hasPositiveSignal) {
    return "Prepare requested documents";
  }
  const hasInboundReply = detail.emails.some((email) => email.direction === "inbound" && email.receivedAt);
  if (hasInboundReply) {
    return "Reply to professor email";
  }
  const hasFirstEmail = detail.professorOutreach.some((item) => item.firstEmailSentAt) || detail.emails.some((email) => email.direction === "outbound");
  if (hasFirstEmail) {
    return "Waiting for reply";
  }
  return "Draft/send first email to professor";
}
