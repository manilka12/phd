import * as React from "react";
import { ExternalLink, FileUp, Search, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Field, SelectField } from "@/components/shared/FormFields";
import { api } from "@/lib/api";
import { documentStatusOptions, documentTypeOptions } from "@/lib/options";
import { formatDate } from "@/lib/utils";
import type { ApplicationFolder, DocumentVersion, DocumentVersionInput } from "@/lib/types";

const initialForm: DocumentVersionInput = {
  documentType: "CV",
  baseTitle: "",
  versionName: "",
  filePath: "",
  fileType: "",
  status: "Draft",
  topic: "",
  notes: "",
};

export function DocumentsPage() {
  const [documents, setDocuments] = React.useState<DocumentVersion[]>([]);
  const [applications, setApplications] = React.useState<ApplicationFolder[]>([]);
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState<DocumentVersionInput>(initialForm);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const refresh = React.useCallback(() => {
    void api.listDocuments().then(setDocuments);
    void api.listApplicationFolders().then(setApplications);
  }, []);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  const title = "Documents";
  const applicationNameById = React.useMemo(() => new Map(applications.map((application) => [application.id, application.title || application.programmeName || application.universityName])), [applications]);
  const filtered = documents.filter((document) =>
    [document.documentType, document.baseTitle, document.versionName, document.topic, document.status, document.filePath, applicationNameById.get(document.folderId) ?? ""]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  function update<K extends keyof DocumentVersionInput>(key: K, value: DocumentVersionInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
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
    await api.createDocumentVersion(form);
    setForm(initialForm);
    setOpen(false);
    refresh();
  }

  async function deleteDocument(document: DocumentVersion) {
    if (!window.confirm(`Delete ${document.baseTitle} ${document.versionName || ""}? The file itself is not removed from disk.`)) {
      return;
    }
    await api.deleteDocumentVersion(document.id);
    refresh();
  }

  return (
    <div className="space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">{title}</h1>
          <p className="text-sm text-text-secondary">{filtered.length} preserved version records. Old files are never overwritten.</p>
        </div>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          <FileUp className="h-4 w-4" />
          Upload Document
        </Button>
      </div>
      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <CardTitle>Document Versions</CardTitle>
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input className="pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter documents" />
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Document</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>Application</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Sent</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead>Open</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((document) => (
                  <TableRow key={document.id} className="cursor-pointer" onClick={() => document.filePath && void api.openPath(document.filePath)}>
                    <TableCell className="font-medium text-text-primary">
                      {document.baseTitle}
                      <div className="mt-1 max-w-sm truncate text-xs font-normal text-text-secondary">{document.filePath}</div>
                    </TableCell>
                    <TableCell>{document.documentType}</TableCell>
                    <TableCell>{document.versionName}</TableCell>
                    <TableCell>{document.folderId ? applicationNameById.get(document.folderId) || "Linked application" : "Not linked"}</TableCell>
                    <TableCell>
                      <StatusBadge value={document.status} />
                    </TableCell>
                    <TableCell>{document.sentCount}</TableCell>
                    <TableCell>{formatDate(document.updatedAt)}</TableCell>
                    <TableCell><ExternalLink className="h-4 w-4" /></TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={(event) => { event.stopPropagation(); void deleteDocument(document); }}>
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="rounded-md border border-border bg-slate-950/30 p-8 text-center text-sm text-text-secondary">
              No document versions yet. Upload a PDF, DOCX, image, or other document and it will be copied into the vault with automatic versioning.
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Upload Document Version"
        maxWidthClassName="max-w-3xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button disabled={!form.baseTitle.trim()} onClick={() => void save()}>Save Version</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="rounded-lg border border-accent-purple/30 bg-purple-500/10 p-3 text-sm text-text-secondary">
            Pick the document type and upload the actual file. Extension and vault path are handled by the app; version is auto-numbered when left as Auto.
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <SelectField label="Document Type" value={form.documentType} options={documentTypeOptions} onChange={(value) => update("documentType", value)} />
            <SelectField label="Status" value={form.status ?? "Draft"} options={documentStatusOptions} onChange={(value) => update("status", value)} />
            <label>
              <span className="mb-1 block text-xs font-medium text-text-secondary">Linked Application</span>
              <Select value={form.folderId ?? ""} onChange={(event) => update("folderId", event.target.value)}>
                <option value="">General document</option>
                {applications.map((application) => <option key={application.id} value={application.id}>{application.title || application.programmeName || application.universityName}</option>)}
              </Select>
            </label>
            <Field label="Base Title" value={form.baseTitle} onChange={(value) => update("baseTitle", value)} />
            <Field label="Version" value={form.versionName || "Auto"} onChange={(value) => update("versionName", value === "Auto" ? "" : value)} />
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
            <label className="md:col-span-2">
              <span className="mb-1 block text-xs font-medium text-text-secondary">Notes</span>
              <Textarea value={form.notes ?? ""} onChange={(event) => update("notes", event.target.value)} />
            </label>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
