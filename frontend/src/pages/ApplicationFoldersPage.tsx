import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Edit3, FileJson, FolderPlus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ApplicationFolderForm, applicationFolderFormFromFolder, buildApplicationFolderPayload, canSaveApplicationFolder, initialApplicationFolderForm } from "@/components/forms/ApplicationFolderForm";
import { EmptyState } from "@/components/shared/EmptyState";
import { FitScoreBadge, PriorityBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { JsonImportModal } from "@/components/shared/JsonImportModal";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { ApplicationFolder, ApplicationFolderInput, Professor, University } from "@/lib/types";

export function ApplicationFoldersPage() {
  const navigate = useNavigate();
  const [folders, setFolders] = React.useState<ApplicationFolder[]>([]);
  const [universities, setUniversities] = React.useState<University[]>([]);
  const [professors, setProfessors] = React.useState<Professor[]>([]);
  const [query, setQuery] = React.useState("");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [jsonOpen, setJsonOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState<ApplicationFolderInput>(initialApplicationFolderForm);
  const [saveError, setSaveError] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const refresh = React.useCallback(() => {
    void api.listApplicationFolders().then(setFolders);
    void api.listUniversities().then(setUniversities);
    void api.listProfessors().then(setProfessors);
  }, []);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  const filtered = folders.filter((folder) => {
    const haystack = [
      folder.title,
      folder.countryName,
      folder.universityName,
      folder.programmeName,
      folder.programName,
      folder.primaryProfessorName,
      folder.researchTopic,
      folder.status,
      folder.nextAction,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query.toLowerCase());
  });

  function openCreate() {
    setEditingId(null);
    setForm(initialApplicationFolderForm);
    setSaveError("");
    setDialogOpen(true);
  }

  function openEdit(folder: ApplicationFolder) {
    setEditingId(folder.id);
    setForm(applicationFolderFormFromFolder(folder));
    setSaveError("");
    setDialogOpen(true);
  }

  function setApplicationDialogOpen(open: boolean) {
    setDialogOpen(open);
    if (!open) {
      setSaveError("");
    }
  }

  async function deleteFolder(folder: ApplicationFolder) {
    const label = folder.title || folder.universityName || "this application";
    if (!window.confirm(`Delete ${label}? Linked tasks and email cache entries will be removed; documents will be unlinked.`)) {
      return;
    }
    await api.deleteApplicationFolder(folder.id);
    refresh();
  }

  async function saveFolder() {
    if (saving) {
      return;
    }
    const payload = buildApplicationFolderPayload(form);
    setSaving(true);
    setSaveError("");
    try {
      if (editingId) {
        await api.updateApplicationFolder(editingId, payload);
        setApplicationDialogOpen(false);
        setEditingId(null);
        refresh();
        return;
      }
      const created = await api.createApplicationFolder(payload);
      setApplicationDialogOpen(false);
      setForm(initialApplicationFolderForm);
      refresh();
      navigate(`/applications/${created.id}`);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to save application.");
    } finally {
      setSaving(false);
    }
  }

  function applyImportedJson(payload: Partial<ApplicationFolderInput>) {
    setForm((current) => ({
      ...current,
      ...payload,
      programmeName: payload.programmeName ?? payload.programName ?? current.programmeName,
      programName: payload.programmeName ?? payload.programName ?? current.programName,
    }));
    setEditingId(null);
    setSaveError("");
    setDialogOpen(true);
  }

  return (
    <div className="space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Applications</h1>
          <p className="text-sm text-text-secondary">{folders.length} applications tracked by programme, funding, professor fit, and next action.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setJsonOpen(true)}>
            <FileJson className="h-4 w-4" />
            JSON Import
          </Button>
          <Button onClick={openCreate}>
            <FolderPlus className="h-4 w-4" />
            Add Application
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <CardTitle>Applications</CardTitle>
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input className="pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter applications" />
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Application</TableHead>
                  <TableHead>Programme</TableHead>
                  <TableHead>Funding</TableHead>
                  <TableHead>Professor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Next Action</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Fit</TableHead>
                  <TableHead>Deadline</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((folder) => (
                  <TableRow key={folder.id}>
                    <TableCell>
                      <Link to={`/applications/${folder.id}`} className="font-medium text-text-primary hover:text-accent-blue">
                        {folder.title || folder.programmeName || folder.programName || folder.universityName}
                      </Link>
                      <div className="mt-1 max-w-xs truncate text-xs text-text-secondary">{[folder.universityName, folder.researchTopic || folder.countryName].filter(Boolean).join(" · ")}</div>
                    </TableCell>
                    <TableCell>{folder.programmeName || folder.programName || "Not set"}</TableCell>
                    <TableCell>{folder.fundingStatus || "unknown"}</TableCell>
                    <TableCell>{folder.primaryProfessorName || "No professor"}</TableCell>
                    <TableCell>
                      <StatusBadge value={folder.status} />
                    </TableCell>
                    <TableCell className="max-w-xs truncate text-xs text-text-secondary">{folder.nextAction || folder.nextActionGenerated || "Open application"}</TableCell>
                    <TableCell>
                      <PriorityBadge value={folder.priority} />
                    </TableCell>
                    <TableCell>
                      <FitScoreBadge value={folder.fitScore} />
                    </TableCell>
                    <TableCell>{formatDate(folder.deadline)}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(folder)}>
                          <Edit3 className="h-4 w-4" />
                          Edit
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => void deleteFolder(folder)}>
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState title="No applications" action="Add Application" onAction={openCreate} />
          )}
        </CardContent>
      </Card>

      <Dialog
        open={dialogOpen}
        onOpenChange={setApplicationDialogOpen}
        title={editingId ? "Edit Application" : "Add Application"}
        maxWidthClassName="max-w-6xl"
        footer={
          <>
            <Button type="button" variant="secondary" onClick={() => setApplicationDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" disabled={saving || !canSaveApplicationFolder(form)} onClick={() => void saveFolder()}>
              {saving ? "Saving..." : editingId ? "Save Changes" : "Create"}
            </Button>
          </>
        }
      >
        {saveError ? (
          <div role="alert" className="mb-4 rounded-md border border-accent-red/40 bg-accent-red/10 px-3 py-2 text-sm text-red-200">
            {saveError}
          </div>
        ) : null}
        <ApplicationFolderForm form={form} setForm={setForm} universities={universities} professors={professors} />
      </Dialog>

      <JsonImportModal
        open={jsonOpen}
        onOpenChange={setJsonOpen}
        entityType="Application"
        requiredFields={["universityName"]}
        onSave={(payload) => {
          applyImportedJson(payload as Partial<ApplicationFolderInput>);
          setJsonOpen(false);
        }}
      />
    </div>
  );
}
