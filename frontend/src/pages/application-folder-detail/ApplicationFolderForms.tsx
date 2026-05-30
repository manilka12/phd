import * as React from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, SelectField, TextBlock } from "@/components/shared/FormFields";
import { JsonSmartFill } from "@/components/shared/JsonSmartFill";
import { PublicationDoiAutofill } from "@/components/shared/PublicationDoiAutofill";
import { api } from "@/lib/api";
import { documentStatusOptions, documentTypeOptions, fundingStatusOptions, readStatusOptions, supervisionStatusOptions, taskActionTypeOptions, taskPriorityOptions, taskStatusOptions } from "@/lib/options";
import type { DocumentVersionInput, Professor, ProfessorInput, PublicationInput, TaskInput } from "@/lib/types";

const professorJsonExample = {
  fullName: "",
  title: "",
  universityName: "",
  email: "",
  phone: "",
  officeLocation: "",
  profilePhotoUrl: "",
  officialProfileUrl: "",
  biography: "",
  researchInterests: "",
  supervisionStatus: "unknown",
  fundingStatus: "unknown",
  fitScore: 0,
  personalNotes: "",
  sources: [],
};

const documentJsonExample = {
  documentType: "CV",
  baseTitle: "",
  versionName: "v1",
  filePath: "",
  fileType: "pdf",
  topic: "",
  status: "Draft",
  notes: "",
};

const paperJsonExample = {
  title: "",
  authors: "",
  year: 0,
  journal: "",
  doi: null,
  url: "",
  abstract: "",
  keywords: "",
  relevanceScore: 0,
  readStatus: "To read",
  useInEmail: false,
  mainIdea: "",
  whyRelevant: "",
  methodsData: "",
  emailMention: "",
  researchGap: "",
  userNotes: "",
  sources: [],
};

const taskJsonExample = {
  title: "",
  dueDate: "YYYY-MM-DD or null",
  priority: "Medium",
  actionType: "Follow-up",
  status: "open",
  notes: "",
};

export function ProfessorForm({ form, setForm }: { form: ProfessorInput; setForm: React.Dispatch<React.SetStateAction<ProfessorInput>> }) {
  const [professors, setProfessors] = React.useState<ProfessorInput[]>([]);
  const [query, setQuery] = React.useState("");
  const update = <K extends keyof ProfessorInput>(key: K, value: ProfessorInput[K]) => setForm((current) => ({ ...current, [key]: value }));

  React.useEffect(() => {
    void api.listProfessors().then((items) => setProfessors(items.map((item) => ({ ...item, existingProfessorId: item.id }))));
  }, []);

  const matches = professors
    .filter((professor) => [professor.fullName, professor.universityName, professor.researchInterests, professor.email].join(" ").toLowerCase().includes(query.toLowerCase()))
    .slice(0, 6);

  function selectExisting(professor: ProfessorInput) {
    setForm((current) => ({
      ...current,
      ...professor,
      existingProfessorId: professor.existingProfessorId,
      universityName: professor.universityName || current.universityName,
    }));
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="md:col-span-2 rounded-lg border border-border bg-slate-950/30 p-3">
          <div className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Link existing professor</div>
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search saved professors before creating a duplicate" />
          <div className="mt-2 grid gap-2">
            {matches.map((professor) => (
              <button
                key={professor.existingProfessorId ?? professor.fullName}
                type="button"
                onClick={() => selectExisting(professor)}
                className="rounded-md border border-border bg-surface-soft px-3 py-2 text-left text-xs text-text-secondary transition hover:border-accent-blue hover:text-text-primary"
              >
                <span className="block font-medium text-text-primary">{professor.fullName}</span>
                <span>{professor.universityName || "Unknown university"} · {professor.researchInterests || "No research tags"}</span>
              </button>
            ))}
          </div>
        </div>
        <Field label="Full Name" value={form.fullName} onChange={(value) => update("fullName", value)} />
        <Field label="Title" value={form.title ?? ""} onChange={(value) => update("title", value)} />
        <Field label="University" value={form.universityName ?? ""} onChange={(value) => update("universityName", value)} />
        <Field label="Email" value={form.email ?? ""} onChange={(value) => update("email", value)} />
        <Field label="Phone" value={form.phone ?? ""} onChange={(value) => update("phone", value)} />
        <Field label="Office Location" value={form.officeLocation ?? ""} onChange={(value) => update("officeLocation", value)} />
        <Field label="Profile Photo URL / Path" value={form.profilePhotoUrl ?? ""} onChange={(value) => update("profilePhotoUrl", value)} />
        <Field label="Profile URL" value={form.officialProfileUrl ?? ""} onChange={(value) => update("officialProfileUrl", value)} />
        <Field label="Fit Score" type="number" value={String(form.fitScore ?? 0)} onChange={(value) => update("fitScore", Number(value))} />
        <SelectField label="Supervision" value={form.supervisionStatus ?? "Unknown"} options={supervisionStatusOptions} onChange={(value) => update("supervisionStatus", value)} />
        <SelectField label="Funding" value={form.fundingStatus ?? "Unknown"} options={fundingStatusOptions} onChange={(value) => update("fundingStatus", value)} />
        <TextBlock label="Biography" value={form.biography ?? ""} onChange={(value) => update("biography", value)} />
        <TextBlock label="Research Interests" value={form.researchInterests ?? ""} onChange={(value) => update("researchInterests", value)} />
        <TextBlock label="Personal Notes" value={form.personalNotes ?? ""} onChange={(value) => update("personalNotes", value)} />
      </div>
      <JsonSmartFill<ProfessorInput> entityType="Professor" form={form} requiredFields={["fullName"]} example={professorJsonExample} onApply={(payload) => setForm((current) => ({ ...current, ...payload }))} />
    </div>
  );
}

export function DocumentForm({ form, setForm }: { form: DocumentVersionInput; setForm: React.Dispatch<React.SetStateAction<DocumentVersionInput>> }) {
  const [picking, setPicking] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const update = <K extends keyof DocumentVersionInput>(key: K, value: DocumentVersionInput[K]) => setForm((current) => ({ ...current, [key]: value }));

  async function chooseFile() {
    setPicking(true);
    try {
      const picked = await api.selectDocumentFile();
      if (picked?.path) {
        setForm((current) => ({
          ...current,
          filePath: picked.path,
          fileType: picked.fileType,
          baseTitle: current.baseTitle || picked.baseTitle,
          versionName: current.versionName || "",
        }));
      } else {
        fileInputRef.current?.click();
      }
    } finally {
      setPicking(false);
    }
  }

  function fallbackFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const extension = file.name.includes(".") ? file.name.split(".").pop() ?? "" : "";
    const baseTitle = file.name.replace(/\.[^.]+$/, "");
    setForm((current) => ({
      ...current,
      filePath: file.name,
      fileType: extension,
      baseTitle: current.baseTitle || baseTitle,
      versionName: current.versionName || "",
    }));
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-accent-purple/30 bg-purple-500/10 p-3 text-sm text-text-secondary">
        Documents use a normal upload/link workflow, not AI JSON. The app stores the selected file in the vault and assigns the next version automatically when the same title/type already exists.
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <SelectField label="Document Type" value={form.documentType} options={documentTypeOptions} onChange={(value) => update("documentType", value)} />
        <SelectField label="Status" value={form.status ?? "Draft"} options={documentStatusOptions} onChange={(value) => update("status", value)} />
        <Field label="Base Title" value={form.baseTitle} onChange={(value) => update("baseTitle", value)} />
        <Field label="Version" value={form.versionName || "Auto"} onChange={(value) => update("versionName", value === "Auto" ? "" : value)} />
        <div className="md:col-span-2 rounded-md border border-border bg-slate-950/30 p-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-text-primary">Uploaded file</div>
              <div className="mt-1 break-all text-xs text-text-secondary">{form.filePath || "No file selected yet"}</div>
            </div>
            <Button type="button" variant="secondary" onClick={() => void chooseFile()} disabled={picking}>
              <Upload className="h-4 w-4" />
              {picking ? "Opening..." : "Upload / Select File"}
            </Button>
          </div>
          <input ref={fileInputRef} type="file" className="hidden" accept=".pdf,.doc,.docx,.rtf,.odt,.txt,.png,.jpg,.jpeg" onChange={fallbackFile} />
        </div>
        <TextBlock label="Topic / Use Case" value={form.topic ?? ""} onChange={(value) => update("topic", value)} />
        <TextBlock label="Notes" value={form.notes ?? ""} onChange={(value) => update("notes", value)} />
      </div>
    </div>
  );
}

export function PaperForm({ form, setForm, professors }: { form: PublicationInput; setForm: React.Dispatch<React.SetStateAction<PublicationInput>>; professors: Professor[] }) {
  const update = <K extends keyof PublicationInput>(key: K, value: PublicationInput[K]) => setForm((current) => ({ ...current, [key]: value }));
  const selectedProfessorIds = new Set(form.professorIds ?? (form.professorId ? [form.professorId] : []));
  const toggleProfessor = (professorId: string, checked: boolean) => {
    const next = new Set(selectedProfessorIds);
    if (checked) {
      next.add(professorId);
    } else {
      next.delete(professorId);
    }
    update("professorIds", Array.from(next));
  };
  return (
    <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Title" value={form.title} onChange={(value) => update("title", value)} />
        <Field label="Authors" value={form.authors ?? ""} onChange={(value) => update("authors", value)} />
        <Field label="Year" type="number" value={String(form.year ?? 0)} onChange={(value) => update("year", Number(value))} />
        <Field label="Journal" value={form.journal ?? ""} onChange={(value) => update("journal", value)} />
        <label>
          <span className="mb-1 block text-xs font-medium text-text-secondary">DOI</span>
          <Input value={form.doi ?? ""} onChange={(event) => update("doi", event.target.value)} placeholder="10.xxxx/xxxxx or https://doi.org/..." />
          <PublicationDoiAutofill value={form} onChange={setForm} className="mt-1 flex items-center gap-2 text-xs text-text-secondary" />
        </label>
        <Field label="URL" value={form.url ?? ""} onChange={(value) => update("url", value)} />
        <Field label="Relevance Score" type="number" value={String(form.relevanceScore ?? 0)} onChange={(value) => update("relevanceScore", Number(value))} />
        <SelectField
          label="Read Status"
          value={form.readStatus ?? "To read"}
          options={readStatusOptions}
          onChange={(value) => {
            update("readStatus", value);
            if (value === "Use in email") {
              update("useInEmail", true);
            }
          }}
        />
        <label className="flex min-h-10 items-center gap-2 rounded-md border border-border/70 bg-slate-950/50 px-3 py-2 text-sm text-text-secondary">
          <input type="checkbox" checked={Boolean(form.useInEmail)} onChange={(event) => update("useInEmail", event.target.checked)} />
          Use this paper in the first email
        </label>
        <div className="md:col-span-2 rounded-md border border-border bg-slate-950/30 p-3">
          <div className="mb-2 text-xs font-medium text-text-secondary">Linked Professors</div>
          <div className="grid gap-2 md:grid-cols-2">
            {professors.map((professor) => (
              <label key={professor.id} className="flex min-h-10 items-center gap-2 rounded-md border border-border/70 bg-slate-950/50 px-3 py-2 text-sm text-text-secondary">
                <input
                  type="checkbox"
                  checked={selectedProfessorIds.has(professor.id)}
                  onChange={(event) => toggleProfessor(professor.id, event.target.checked)}
                />
                <span className="min-w-0">
                  <span className="block truncate text-text-primary">{professor.fullName}</span>
                  <span className="block truncate text-xs">{professor.universityName || "No university"}</span>
                </span>
              </label>
            ))}
          </div>
        </div>
        <TextBlock label="Abstract" value={form.abstract ?? ""} onChange={(value) => update("abstract", value)} />
        <TextBlock label="Main Idea" value={form.mainIdea ?? ""} onChange={(value) => update("mainIdea", value)} />
        <TextBlock label="Why Relevant" value={form.whyRelevant ?? ""} onChange={(value) => update("whyRelevant", value)} />
        <TextBlock label="Methods / Data" value={form.methodsData ?? ""} onChange={(value) => update("methodsData", value)} />
        <TextBlock label="What to Mention in Email" value={form.emailMention ?? ""} onChange={(value) => update("emailMention", value)} />
        <TextBlock label="Possible Research Gap" value={form.researchGap ?? ""} onChange={(value) => update("researchGap", value)} />
        <TextBlock label="Notes" value={form.userNotes ?? ""} onChange={(value) => update("userNotes", value)} />
      </div>
      <JsonSmartFill<PublicationInput> entityType="Paper" form={form} requiredFields={["title"]} example={paperJsonExample} onApply={(payload) => setForm((current) => ({ ...current, ...payload }))} />
    </div>
  );
}

export function TaskForm({ form, setForm }: { form: TaskInput; setForm: React.Dispatch<React.SetStateAction<TaskInput>> }) {
  const update = <K extends keyof TaskInput>(key: K, value: TaskInput[K]) => setForm((current) => ({ ...current, [key]: value }));
  return (
    <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Title" value={form.title} onChange={(value) => update("title", value)} />
        <Field label="Due Date" type="date" value={form.dueDate ?? ""} onChange={(value) => update("dueDate", value)} />
        <SelectField label="Priority" value={form.priority ?? "Medium"} options={taskPriorityOptions} onChange={(value) => update("priority", value)} />
        <SelectField label="Action Type" value={form.actionType ?? "Follow-up"} options={taskActionTypeOptions} onChange={(value) => update("actionType", value)} />
        <SelectField label="Status" value={form.status ?? "open"} options={taskStatusOptions} onChange={(value) => update("status", value)} />
        <TextBlock label="Notes" value={form.notes ?? ""} onChange={(value) => update("notes", value)} />
      </div>
      <JsonSmartFill<TaskInput> entityType="Task" form={form} requiredFields={["title"]} example={taskJsonExample} onApply={(payload) => setForm((current) => ({ ...current, ...payload }))} />
    </div>
  );
}
