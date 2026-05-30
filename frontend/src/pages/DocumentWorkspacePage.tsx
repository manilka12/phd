import * as React from "react";
import { Link, useParams } from "react-router-dom";
import { ExternalLink, FileText, Plus, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EntityChip } from "@/components/shared/EntityChip";
import { Field, SelectField } from "@/components/shared/FormFields";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { api } from "@/lib/api";
import { documentStatusOptions } from "@/lib/options";
import { formatDate } from "@/lib/utils";
import type { ApplicationFolder, DocumentVersion, DocumentVersionInput, Professor, University } from "@/lib/types";

const documentLabels = {
  CV: {
    title: "CV Versions",
    type: "CV",
    description: "Dedicated version manager for CV files, sent history, and outdated sent-version checks.",
  },
  SOP: {
    title: "SOP Versions",
    type: "SOP",
    description: "Dedicated version manager for statements of purpose across applications.",
  },
  Proposal: {
    title: "Proposal Versions",
    type: "Research Proposal",
    description: "Dedicated version manager for research proposals and topic-specific variants.",
  },
} as const;

type WorkspaceKind = keyof typeof documentLabels;

const initialDocumentForm = (documentType: string): DocumentVersionInput => ({
  documentType,
  baseTitle: "",
  versionName: "",
  filePath: "",
  fileType: "",
  folderId: "",
  universityId: "",
  programId: "",
  professorId: "",
  topic: "",
  status: "Draft",
  notes: "",
});

export function CVPage() {
  return <DocumentWorkspace kind="CV" />;
}

export function SOPPage() {
  return <DocumentWorkspace kind="SOP" />;
}

export function ProposalPage() {
  return <DocumentWorkspace kind="Proposal" />;
}

export function DocumentDetailPage() {
  const { id = "" } = useParams();
  const [documents, setDocuments] = React.useState<DocumentVersion[]>([]);
  const [folders, setFolders] = React.useState<ApplicationFolder[]>([]);
  const [professors, setProfessors] = React.useState<Professor[]>([]);
  const [universities, setUniversities] = React.useState<University[]>([]);

  React.useEffect(() => {
    async function load() {
      const [nextDocuments, nextFolders, nextProfessors, nextUniversities] = await Promise.all([
        api.listDocuments(),
        api.listApplicationFolders(),
        api.listProfessors(),
        api.listUniversities(),
      ]);
      setDocuments(nextDocuments);
      setFolders(nextFolders);
      setProfessors(nextProfessors);
      setUniversities(nextUniversities);
    }
    void load();
  }, []);

  const document = documents.find((item) => item.id === id);
  const folder = folders.find((item) => item.id === document?.folderId);
  const professor = professors.find((item) => item.id === document?.professorId);
  const university = universities.find((item) => item.id === document?.universityId);

  if (!document) {
    return <div className="p-6 text-sm text-text-secondary">Document version not found.</div>;
  }

  return (
    <div className="space-y-5 p-5">
      <div className="rounded-lg border border-border bg-surface p-5">
        <Link to="/documents" className="mb-3 inline-flex text-xs text-text-secondary hover:text-accent-blue">Documents</Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-purple-400/30 bg-purple-400/10">
              <FileText className="h-8 w-8 text-accent-purple" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-text-primary">{document.baseTitle}</h1>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge tone="purple">{document.documentType}</Badge>
                <Badge tone="cyan">{document.versionName || "Auto version"}</Badge>
                <StatusBadge value={document.status} />
              </div>
            </div>
          </div>
          <Button variant="secondary" disabled={!document.filePath} onClick={() => void api.openPath(document.filePath)}>
            <ExternalLink className="h-4 w-4" />
            Open File
          </Button>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_0.85fr]">
        <Card>
          <CardHeader><CardTitle>Version Details</CardTitle></CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            <Info label="Updated" value={formatDate(document.updatedAt)} />
            <Info label="Created" value={formatDate(document.createdAt)} />
            <Info label="File type" value={document.fileType || "Unknown"} />
            <Info label="SHA-256" value={document.fileHash || "Not stored"} />
            <Info label="Topic" value={document.topic || "Not recorded"} wide />
            <Info label="Path" value={document.filePath || "No file path"} wide />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Linked Records</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <EntityChip type="folder" id={folder?.id} label={folder?.title || folder?.universityName} />
            <EntityChip type="university" id={university?.id} label={university?.name} />
            <EntityChip type="professor" id={professor?.id} label={professor?.fullName} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DocumentWorkspace({ kind }: { kind: WorkspaceKind }) {
  const config = documentLabels[kind];
  const [documents, setDocuments] = React.useState<DocumentVersion[]>([]);
  const [folders, setFolders] = React.useState<ApplicationFolder[]>([]);
  const [professors, setProfessors] = React.useState<Professor[]>([]);
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState<DocumentVersionInput>(initialDocumentForm(config.type));
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const refresh = React.useCallback(() => {
    async function load() {
      const [nextDocuments, nextFolders, nextProfessors] = await Promise.all([
        api.listDocuments(),
        api.listApplicationFolders(),
        api.listProfessors(),
      ]);
      setDocuments(nextDocuments);
      setFolders(nextFolders);
      setProfessors(nextProfessors);
    }
    void load();
  }, []);

  React.useEffect(() => {
    setForm(initialDocumentForm(config.type));
    refresh();
  }, [config.type, refresh]);

  const rows = documents
    .filter((document) => document.documentType === config.type)
    .sort((first, second) => second.updatedAt.localeCompare(first.updatedAt));

  const sentRows = rows.filter((document) => document.sentCount > 0 || ["Sent to professor", "Submitted officially"].includes(document.status));
  const latestUpdatedAt = rows[0]?.updatedAt || "";

  function update<K extends keyof DocumentVersionInput>(key: K, value: DocumentVersionInput[K]) {
    setForm((current) => {
      const next = { ...current, [key]: value };
      if (key === "folderId") {
        const folder = folders.find((item) => item.id === value);
        next.applicationId = folder?.id || "";
        next.universityId = folder?.universityId || next.universityId || "";
        next.programId = folder?.programId || next.programId || "";
        next.professorId = folder?.primaryProfessorId || next.professorId || "";
        next.topic = next.topic || folder?.researchTopic || "";
      }
      return next;
    });
  }

  async function pickFile() {
    const picked = await api.selectDocumentFile();
    if (picked?.path) {
      setForm((current) => ({ ...current, filePath: picked.path, fileType: picked.fileType, baseTitle: current.baseTitle || picked.baseTitle }));
    } else {
      fileInputRef.current?.click();
    }
  }

  function fallbackFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    setForm((current) => ({
      ...current,
      filePath: file.name,
      fileType: file.name.split(".").pop() ?? "",
      baseTitle: current.baseTitle || file.name.replace(/\.[^.]+$/, ""),
    }));
  }

  async function save() {
    await api.createDocumentVersion({ ...form, applicationId: form.applicationId || form.folderId, documentType: config.type });
    setForm(initialDocumentForm(config.type));
    setOpen(false);
    refresh();
  }

  return (
    <div className="space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">{config.title}</h1>
          <p className="text-sm text-text-secondary">{config.description}</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          New Version
        </Button>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <Metric label="Versions" value={rows.length} />
        <Metric label="Sent records" value={sentRows.length} />
        <Metric label="Latest update" value={latestUpdatedAt ? formatDate(latestUpdatedAt) : "No date"} />
      </div>

      <Card>
        <CardHeader><CardTitle>Version History</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {rows.length ? rows.map((document) => (
            <Link key={document.id} to={`/documents/${document.id}`} className="block rounded-md border border-border bg-slate-950/30 p-3 transition hover:border-accent-blue">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-text-primary">{document.baseTitle}</div>
                  <div className="mt-1 truncate text-xs text-text-secondary">{document.versionName || "Auto"} - {document.topic || "General"} - {formatDate(document.updatedAt)}</div>
                </div>
                <StatusBadge value={document.status} />
              </div>
              {document.filePath ? <div className="mt-2 truncate font-mono text-[10px] text-text-secondary">{document.filePath}</div> : null}
            </Link>
          )) : <Empty text={`No ${config.type} versions yet.`} />}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Sent History and Warnings</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {sentRows.length ? sentRows.map((document) => {
            const isOutdated = latestUpdatedAt && document.updatedAt < latestUpdatedAt;
            return (
              <div key={document.id} className={`rounded-md border p-3 ${isOutdated ? "border-amber-400/30 bg-amber-400/10" : "border-border bg-slate-950/30"}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium text-text-primary">{document.baseTitle} {document.versionName}</div>
                    <div className="mt-1 text-xs text-text-secondary">Sent count: {document.sentCount} - Last sent: {formatDate(document.lastSentAt)}</div>
                  </div>
                  {isOutdated ? <Badge tone="orange">Outdated sent version</Badge> : <Badge tone="green">Latest known version</Badge>}
                </div>
              </div>
            );
          }) : <Empty text="No sent history recorded yet." />}
        </CardContent>
      </Card>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={`New ${config.type} Version`}
        maxWidthClassName="max-w-4xl"
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button disabled={!form.baseTitle.trim()} onClick={() => void save()}>Save Version</Button></>}
      >
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Base Title" value={form.baseTitle} onChange={(value) => update("baseTitle", value)} />
          <Field label="Version" value={form.versionName || "Auto"} onChange={(value) => update("versionName", value === "Auto" ? "" : value)} />
          <SelectField label="Status" value={form.status ?? "Draft"} options={documentStatusOptions} onChange={(value) => update("status", value)} />
          <label>
            <span className="mb-1 block text-xs font-medium text-text-secondary">Application</span>
            <Select value={form.folderId ?? ""} onChange={(event) => update("folderId", event.target.value)}>
              <option value="">General document</option>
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
          <div className="md:col-span-2 rounded-md border border-border bg-slate-950/30 p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-medium text-text-primary">Selected file</div>
                <div className="mt-1 break-all text-xs text-text-secondary">{form.filePath || "No file selected yet"}</div>
              </div>
              <Button type="button" variant="secondary" onClick={() => void pickFile()}><Upload className="h-4 w-4" /> Upload / Select File</Button>
            </div>
            <input ref={fileInputRef} type="file" className="hidden" accept=".pdf,.doc,.docx,.rtf,.odt,.txt,.png,.jpg,.jpeg" onChange={fallbackFile} />
          </div>
          <label className="md:col-span-2">
            <span className="mb-1 block text-xs font-medium text-text-secondary">Topic / Use Case</span>
            <Textarea value={form.topic ?? ""} onChange={(event) => update("topic", event.target.value)} />
          </label>
        </div>
      </Dialog>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: React.ReactNode }) {
  return <Card><CardContent className="pt-4"><div className="text-xs font-medium uppercase tracking-wide text-text-secondary">{label}</div><div className="mt-1 text-xl font-semibold text-text-primary">{value}</div></CardContent></Card>;
}

function Info({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return <div className={`rounded-md border border-border bg-slate-950/30 p-3 ${wide ? "md:col-span-2" : ""}`}><div className="text-xs text-text-secondary">{label}</div><div className="mt-1 break-all text-sm text-text-primary">{value}</div></div>;
}

function Empty({ text }: { text: string }) {
  return <div className="rounded-md border border-border bg-slate-950/30 p-4 text-sm text-text-secondary">{text}</div>;
}
