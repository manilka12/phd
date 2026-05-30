import * as React from "react";
import { Link } from "react-router-dom";
import { BookOpen, Building2, Edit3, FileJson, FlaskConical, GraduationCap, Plus, Search, Sparkles, Trash2, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Field, SelectField } from "@/components/shared/FormFields";
import { JsonImportModal } from "@/components/shared/JsonImportModal";
import { JsonSmartFill } from "@/components/shared/JsonSmartFill";
import { PublicationDoiAutofill } from "@/components/shared/PublicationDoiAutofill";
import { api } from "@/lib/api";
import { applicationStyleOptions, priorityOptions } from "@/lib/options";
import { formatDate } from "@/lib/utils";
import type { Lab, LabInput, Professor, Program, ProgramInput, PromptTemplate, Publication, PublicationInput, Scholarship, ScholarshipInput, University, UniversityInput } from "@/lib/types";

const initialUniversity: UniversityInput = {
  name: "",
  countryName: "",
  city: "",
  state: "",
  logoImagePath: "",
  coverImagePath: "",
  officialUrl: "",
  graduateResearchUrl: "",
  scholarshipUrl: "",
  applicationPortalUrl: "",
  applicationStyle: "Unknown",
  priority: "Medium",
  status: "active",
  notes: "",
};

const universityJsonExample = {
  name: "",
  countryName: "",
  city: "",
  state: "",
  logoImagePath: "",
  coverImagePath: "",
  officialUrl: "",
  graduateResearchUrl: "",
  scholarshipUrl: "",
  applicationPortalUrl: "",
  applicationStyle: "Unknown",
  priority: "Medium",
  status: "active",
  notes: "",
  sources: [],
};

function formFromUniversity(university: University): UniversityInput {
  return {
    name: university.name,
    countryId: university.countryId,
    countryName: university.countryName,
    city: university.city,
    state: university.state,
    logoImagePath: university.logoImagePath,
    coverImagePath: university.coverImagePath,
    officialUrl: university.officialUrl,
    graduateResearchUrl: university.graduateResearchUrl,
    scholarshipUrl: university.scholarshipUrl,
    applicationPortalUrl: university.applicationPortalUrl,
    applicationStyle: university.applicationStyle,
    priority: university.priority,
    status: university.status,
    notes: university.notes,
  };
}

export function UniversitiesPage() {
  const [universities, setUniversities] = React.useState<University[]>([]);
  const [query, setQuery] = React.useState("");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [jsonOpen, setJsonOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState<UniversityInput>(initialUniversity);

  const refresh = React.useCallback(() => {
    void api.listUniversities().then(setUniversities);
  }, []);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  const filtered = universities.filter((university) =>
    [university.name, university.countryName, university.city, university.applicationStyle]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  function openCreate() {
    setEditingId(null);
    setForm(initialUniversity);
    setDialogOpen(true);
  }

  function openEdit(university: University) {
    setEditingId(university.id);
    setForm(formFromUniversity(university));
    setDialogOpen(true);
  }

  async function deleteUniversity(university: University) {
    if (!window.confirm(`Delete ${university.name}? This will unlink applications, professors, labs, documents, and tasks from this university.`)) {
      return;
    }
    await api.deleteUniversity(university.id);
    refresh();
  }

  async function saveUniversity() {
    if (editingId) {
      await api.updateUniversity(editingId, form);
    } else {
      await api.createUniversity(form);
    }
    setForm(initialUniversity);
    setEditingId(null);
    setDialogOpen(false);
    refresh();
  }

  function updateField<K extends keyof UniversityInput>(key: K, value: UniversityInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  const applyJson = React.useCallback((payload: Partial<UniversityInput>) => {
    setForm((current) => ({ ...current, ...payload }));
  }, []);

  return (
    <div className="space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Universities</h1>
          <p className="text-sm text-text-secondary">{universities.length} institutions with rankings, programs, links, and funding notes</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setJsonOpen(true)}>
            <FileJson className="h-4 w-4" />
            JSON Import
          </Button>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add University
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <CardTitle>University Profiles</CardTitle>
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input className="pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter universities" />
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Country</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Style</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Graduate Research</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((university) => (
                  <TableRow key={university.id}>
                    <TableCell><Link to={`/universities/${university.id}`} className="font-medium text-text-primary hover:text-accent-blue">{university.name}</Link></TableCell>
                    <TableCell>{university.countryName || "Unknown"}</TableCell>
                    <TableCell>{university.city || "—"}</TableCell>
                    <TableCell>{university.applicationStyle || "Unknown"}</TableCell>
                    <TableCell>{university.priority || "Medium"}</TableCell>
                    <TableCell>
                      {university.graduateResearchUrl ? (
                        <a className="text-accent-blue hover:underline" href={university.graduateResearchUrl} target="_blank" rel="noreferrer">Open</a>
                      ) : "Missing"}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(university)}>
                          <Edit3 className="h-4 w-4" />
                          Edit
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => void deleteUniversity(university)}>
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
            <EmptyTable message="No universities yet. Add one manually or use JSON smart fill." />
          )}
        </CardContent>
      </Card>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editingId ? "Edit University" : "Add University"}
        maxWidthClassName="max-w-5xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button disabled={!form.name.trim()} onClick={() => void saveUniversity()}>{editingId ? "Save Changes" : "Save"}</Button>
          </>
        }
      >
        <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="University Name" value={form.name} onChange={(value) => updateField("name", value)} />
            <Field label="Country" value={form.countryName ?? ""} onChange={(value) => updateField("countryName", value)} />
            <Field label="City" value={form.city ?? ""} onChange={(value) => updateField("city", value)} />
            <Field label="State / Province" value={form.state ?? ""} onChange={(value) => updateField("state", value)} />
            <Field label="Logo Image Path" value={form.logoImagePath ?? ""} onChange={(value) => updateField("logoImagePath", value)} />
            <Field label="Cover Image Path" value={form.coverImagePath ?? ""} onChange={(value) => updateField("coverImagePath", value)} />
            <SelectField label="Application Style" value={form.applicationStyle ?? "Unknown"} options={applicationStyleOptions} onChange={(value) => updateField("applicationStyle", value)} />
            <SelectField label="Priority" value={form.priority ?? "Medium"} options={priorityOptions} onChange={(value) => updateField("priority", value)} />
            <Field label="Official URL" value={form.officialUrl ?? ""} onChange={(value) => updateField("officialUrl", value)} />
            <Field label="Graduate Research URL" value={form.graduateResearchUrl ?? ""} onChange={(value) => updateField("graduateResearchUrl", value)} />
            <Field label="Scholarship URL" value={form.scholarshipUrl ?? ""} onChange={(value) => updateField("scholarshipUrl", value)} />
            <Field label="Application Portal URL" value={form.applicationPortalUrl ?? ""} onChange={(value) => updateField("applicationPortalUrl", value)} />
            <label className="md:col-span-2">
              <span className="mb-1 block text-xs font-medium text-text-secondary">Notes</span>
              <Textarea value={form.notes ?? ""} onChange={(event) => updateField("notes", event.target.value)} />
            </label>
          </div>
          <JsonSmartFill<UniversityInput>
            entityType="University"
            form={form}
            requiredFields={["name"]}
            example={universityJsonExample}
            onApply={applyJson}
          />
        </div>
      </Dialog>

      <JsonImportModal
        open={jsonOpen}
        onOpenChange={setJsonOpen}
        entityType="University"
        requiredFields={["name"]}
        onSave={(payload) => {
          setJsonOpen(false);
          setEditingId(null);
          setForm({ ...initialUniversity, ...(payload as UniversityInput) });
          setDialogOpen(true);
        }}
      />
    </div>
  );
}

type EntityKind = "programs" | "labs" | "papers" | "scholarships" | "tasks" | "research-map" | "prompt-library";
type EditableEntityKind = "programs" | "labs" | "papers" | "scholarships";
type EntityRequiredField = "programName" | "labName" | "title" | "scholarshipName";

type EntityForm = ProgramInput | LabInput | ScholarshipInput | PublicationInput;

const initialProgram: ProgramInput = {
  programName: "",
  degreeLevel: "PhD",
  universityName: "",
  officialUrl: "",
  applicationUrl: "",
  fundingUrl: "",
  deadline: "",
  intake: "",
  requirements: "",
  ieltsRequirement: "",
  greRequirement: "",
  supervisorRequired: false,
  applicationStyle: "Unknown",
  status: "active",
  notes: "",
};

const initialLab: LabInput = {
  labName: "",
  universityName: "",
  officialUrl: "",
  researchAreas: "",
  members: "",
  currentProjects: "",
  fundingNotes: "",
  status: "active",
  notes: "",
};

const initialScholarship: ScholarshipInput = {
  scholarshipName: "",
  countryName: "",
  universityName: "",
  programId: "",
  fundingType: "",
  amount: "",
  coverage: "",
  eligibility: "",
  deadline: "",
  officialUrl: "",
  applicationUrl: "",
  requiredDocuments: "",
  status: "active",
  notes: "",
};

const initialPaper: PublicationInput = {
  title: "",
  authors: "",
  year: 0,
  journal: "",
  doi: "",
  url: "",
  abstract: "",
  keywords: "",
  relevanceScore: 0,
  readStatus: "To read",
  userNotes: "",
  professorIds: [],
};

const editableEntityConfig = {
  programs: { label: "Program", required: "programName", initial: initialProgram },
  labs: { label: "Lab", required: "labName", initial: initialLab },
  papers: { label: "Paper", required: "title", initial: initialPaper },
  scholarships: { label: "Scholarship", required: "scholarshipName", initial: initialScholarship },
} satisfies Record<EditableEntityKind, { label: string; required: EntityRequiredField; initial: EntityForm }>;

const recordLoaders = {
  programs: () => api.listPrograms(),
  labs: () => api.listLabs(),
  papers: () => api.listPublications(),
  scholarships: () => api.listScholarships(),
  tasks: () => api.listTasks(),
  "prompt-library": () => api.listPromptTemplates(),
  "research-map": async () => (await api.getDashboard()).researchMap,
} satisfies Record<EntityKind, () => Promise<unknown[]>>;

const editableMutations = {
  programs: {
    create: (form: EntityForm) => api.createProgram(form as ProgramInput),
    update: (id: string, form: EntityForm) => api.updateProgram(id, form as ProgramInput),
    delete: api.deleteProgram,
  },
  labs: {
    create: (form: EntityForm) => api.createLab(form as LabInput),
    update: (id: string, form: EntityForm) => api.updateLab(id, form as LabInput),
    delete: api.deleteLab,
  },
  papers: {
    create: (form: EntityForm) => api.createPublication(form as PublicationInput),
    update: (id: string, form: EntityForm) => api.updatePublication(id, form as PublicationInput),
    delete: api.deletePublication,
  },
  scholarships: {
    create: (form: EntityForm) => api.createScholarship(form as ScholarshipInput),
    update: (id: string, form: EntityForm) => api.updateScholarship(id, form as ScholarshipInput),
    delete: api.deleteScholarship,
  },
} satisfies Record<EditableEntityKind, {
  create: (form: EntityForm) => Promise<unknown>;
  update: (id: string, form: EntityForm) => Promise<unknown>;
  delete: (id: string) => Promise<void>;
}>;

function initialForm(kind: EntityKind): EntityForm {
  return editableEntityConfig[kind as EditableEntityKind]?.initial ?? initialPaper;
}

function requiredField(kind: EntityKind) {
  return editableEntityConfig[kind as EditableEntityKind]?.required ?? "title";
}

function entityLabel(kind: EntityKind) {
  return editableEntityConfig[kind as EditableEntityKind]?.label ?? "Record";
}

function recordSearchText(kind: EntityKind, record: unknown) {
  if (kind === "programs") {
    const row = record as Program;
    return [row.programName, row.universityName, row.degreeLevel, row.applicationStyle, row.status, row.deadline].join(" ");
  }
  if (kind === "labs") {
    const row = record as Lab;
    return [row.labName, row.universityName, row.researchAreas, row.members, row.status].join(" ");
  }
  if (kind === "papers") {
    const row = record as Publication;
    return [row.title, row.authors, row.year, row.journal, row.doi, row.keywords, row.professors?.map((professor) => professor.fullName).join(" ")].join(" ");
  }
  if (kind === "scholarships") {
    const row = record as Scholarship;
    return [row.scholarshipName, row.countryName, row.universityName, row.programName, row.fundingType, row.status, row.deadline].join(" ");
  }
  if (kind === "prompt-library") {
    const row = record as PromptTemplate;
    return [row.name, row.entityType, row.description, row.version].join(" ");
  }
  if (kind === "research-map") {
    const row = record as { country: string; folderCount: number; professorCount: number; positiveReplies: number };
    return [row.country, row.folderCount, row.professorCount, row.positiveReplies].join(" ");
  }
  const row = record as { title?: string; status?: string; dueDate?: string };
  return [row.title, row.status, row.dueDate].join(" ");
}

function filterRecords(kind: EntityKind, records: unknown[], query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return records;
  }
  return records.filter((record) => recordSearchText(kind, record).toLowerCase().includes(normalized));
}

export function EntityRecordsPage({ kind, title }: { kind: EntityKind; title: string }) {
  const [records, setRecords] = React.useState<unknown[]>([]);
  const [universities, setUniversities] = React.useState<University[]>([]);
  const [programs, setPrograms] = React.useState<Program[]>([]);
  const [professors, setProfessors] = React.useState<Professor[]>([]);
  const [query, setQuery] = React.useState("");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [jsonOpen, setJsonOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState<EntityForm>(initialForm(kind));

  const refresh = React.useCallback(() => {
    async function load() {
      setRecords(await recordLoaders[kind]());
      setUniversities(await api.listUniversities());
      setPrograms(await api.listPrograms());
      setProfessors(await api.listProfessors());
    }
    void load();
  }, [kind]);

  React.useEffect(() => {
    setForm(initialForm(kind));
    setEditingId(null);
    refresh();
  }, [kind, refresh]);

  function openCreate() {
    setEditingId(null);
    setForm(initialForm(kind));
    setDialogOpen(true);
  }

  function openEdit(record: unknown) {
    setEditingId((record as { id: string }).id);
    if (kind === "programs") {
      const row = record as Program;
      setForm({
        programName: row.programName,
        degreeLevel: row.degreeLevel,
        universityId: row.universityId,
        universityName: row.universityName,
        departmentId: row.departmentId,
        officialUrl: row.officialUrl,
        applicationUrl: row.applicationUrl,
        fundingUrl: row.fundingUrl,
        deadline: row.deadline,
        intake: row.intake,
        requirements: row.requirements,
        ieltsRequirement: row.ieltsRequirement,
        greRequirement: row.greRequirement,
        supervisorRequired: row.supervisorRequired,
        applicationStyle: row.applicationStyle,
        notes: row.notes,
        status: row.status,
      });
    }
    if (kind === "labs") {
      const row = record as Lab;
      setForm({
        labName: row.labName,
        universityId: row.universityId,
        universityName: row.universityName,
        departmentId: row.departmentId,
        officialUrl: row.officialUrl,
        researchAreas: row.researchAreas,
        directorProfessorId: row.directorProfessorId,
        members: row.members,
        currentProjects: row.currentProjects,
        fundingNotes: row.fundingNotes,
        status: row.status,
        notes: row.notes,
      });
    }
    if (kind === "scholarships") {
      const row = record as Scholarship;
      setForm({
        scholarshipName: row.scholarshipName,
        countryId: row.countryId,
        countryName: row.countryName,
        universityId: row.universityId,
        universityName: row.universityName,
        programId: row.programId,
        fundingType: row.fundingType,
        amount: row.amount,
        coverage: row.coverage,
        eligibility: row.eligibility,
        deadline: row.deadline,
        officialUrl: row.officialUrl,
        applicationUrl: row.applicationUrl,
        requiredDocuments: row.requiredDocuments,
        status: row.status,
        notes: row.notes,
      });
    }
    if (kind === "papers") {
      const row = record as Publication;
      setForm({
        title: row.title,
        abstract: row.abstract,
        authors: row.authors,
        year: row.year,
        journal: row.journal,
        doi: row.doi,
        url: row.url,
        keywords: row.keywords,
        citationCount: row.citationCount,
        relevanceScore: row.relevanceScore,
        readStatus: row.readStatus,
        userNotes: row.userNotes,
        professorIds: row.professors?.map((professor) => professor.id) ?? [],
      });
    }
    setDialogOpen(true);
  }

  async function saveRecord() {
    const mutations = editableMutations[kind as EditableEntityKind];
    if (!mutations) return;
    editingId ? await mutations.update(editingId, form) : await mutations.create(form);
    setDialogOpen(false);
    setEditingId(null);
    refresh();
  }

  async function deleteRecord(id: string) {
    if (!window.confirm(`Delete this ${entityLabel(kind).toLowerCase()}?`)) return;
    await editableMutations[kind as EditableEntityKind]?.delete(id);
    refresh();
  }

  const editable = Boolean(editableEntityConfig[kind as EditableEntityKind]);
  const required = requiredField(kind) as keyof EntityForm;
  const canSave = editable && Boolean(String(form[required] ?? "").trim());
  const filteredRecords = React.useMemo(() => filterRecords(kind, records, query), [kind, records, query]);
  const emptyMessage = query.trim()
    ? `No ${title.toLowerCase()} match your filter.`
    : "No records yet. Add a real record or paste AI JSON to prefill the form.";

  return (
    <div className="space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">{title}</h1>
          <p className="text-sm text-text-secondary">
            {filteredRecords.length === records.length ? records.length : `${filteredRecords.length} of ${records.length}`} records
          </p>
        </div>
        {editable ? (
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setJsonOpen(true)}>
              <FileJson className="h-4 w-4" /> JSON Import
            </Button>
            <Button variant="secondary" onClick={openCreate}>
              <Plus className="h-4 w-4" /> Add {entityLabel(kind)}
            </Button>
          </div>
        ) : null}
      </div>
      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
          <CardTitle>{title}</CardTitle>
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input className="pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Filter ${title.toLowerCase()}`} />
          </div>
        </CardHeader>
        <CardContent>{renderRecords(kind, filteredRecords, editable ? openEdit : undefined, editable ? deleteRecord : undefined, emptyMessage)}</CardContent>
      </Card>

      {editable ? (
        <Dialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title={`${editingId ? "Edit" : "Add"} ${entityLabel(kind)}`}
          maxWidthClassName="max-w-5xl"
          footer={
            <>
              <Button variant="secondary" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button disabled={!canSave} onClick={() => void saveRecord()}>{editingId ? "Save Changes" : "Save"}</Button>
            </>
          }
        >
          {renderForm(kind, form, setForm, universities, programs, professors)}
        </Dialog>
      ) : null}

      {editable ? (
        <JsonImportModal
          open={jsonOpen}
          onOpenChange={setJsonOpen}
          entityType={entityLabel(kind)}
          requiredFields={[requiredField(kind)]}
          onSave={(payload) => {
            setJsonOpen(false);
            setEditingId(null);
            setForm({ ...initialForm(kind), ...(payload as Partial<EntityForm>) } as EntityForm);
            setDialogOpen(true);
          }}
        />
      ) : null}
    </div>
  );
}

function renderRecords(kind: EntityKind, records: unknown[], onEdit?: (record: unknown) => void, onDelete?: (id: string) => void, emptyMessage = "No records yet.") {
  if (!records.length) {
    return <EmptyTable message={emptyMessage} />;
  }

  const actionCell = (record: { id: string }) => onEdit || onDelete ? (
    <div className="flex gap-1">
      {onEdit ? <Button variant="ghost" size="sm" onClick={() => onEdit(record)}><Edit3 className="h-4 w-4" />Edit</Button> : null}
      {onDelete ? <Button variant="ghost" size="sm" onClick={() => void onDelete(record.id)}><Trash2 className="h-4 w-4" />Delete</Button> : null}
    </div>
  ) : null;

  if (kind === "programs") {
    const rows = records as Program[];
    return (
      <Table>
        <TableHeader>
          <TableRow><TableHead>Program</TableHead><TableHead>University</TableHead><TableHead>Deadline</TableHead><TableHead>Style</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell><Link to={`/programs/${row.id}`} className="font-medium text-text-primary hover:text-accent-blue">{row.programName}</Link></TableCell>
              <TableCell>{row.universityName}</TableCell>
              <TableCell>{formatDate(row.deadline)}</TableCell>
              <TableCell>{row.applicationStyle}</TableCell>
              <TableCell><StatusBadge value={row.status} /></TableCell>
              <TableCell>{actionCell(row)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

  if (kind === "labs") {
    const rows = records as Lab[];
    return <IconList icon={FlaskConical} rows={rows.map((row) => ({ id: row.id, title: row.labName, meta: `${row.universityName} · ${row.researchAreas}`, href: `/labs/${row.id}`, record: row }))} onEdit={onEdit} onDelete={onDelete} />;
  }

  if (kind === "papers") {
    const rows = records as Publication[];
    return <IconList icon={BookOpen} rows={rows.map((row) => ({ id: row.id, title: row.title, meta: `${row.year || "Year unknown"} - ${row.journal || row.doi || "No source"}${row.professors?.length ? ` - ${row.professors.map((professor) => professor.fullName).join(", ")}` : ""}`, href: `/papers/${row.id}`, record: row }))} onEdit={onEdit} onDelete={onDelete} />;
  }

  if (kind === "scholarships") {
    const rows = records as Scholarship[];
    return <IconList icon={WalletCards} rows={rows.map((row) => ({ id: row.id, title: row.scholarshipName, meta: `${row.universityName || row.countryName} - ${formatDate(row.deadline)} - ${row.status || "Saved"}`, href: `/scholarships/${row.id}`, record: row }))} onEdit={onEdit} onDelete={onDelete} />;
  }

  if (kind === "prompt-library") {
    const rows = records as PromptTemplate[];
    return <IconList icon={Sparkles} rows={rows.map((row) => ({ id: row.id, title: row.name, meta: `${row.entityType} · v${row.version} · ${row.description}` }))} />;
  }

  if (kind === "research-map") {
    return <IconList icon={Building2} rows={(records as { country: string; folderCount: number; professorCount: number; positiveReplies: number }[]).map((row) => ({ id: row.country, title: row.country, meta: `${row.folderCount} applications · ${row.professorCount} professors · ${row.positiveReplies} positive replies` }))} />;
  }

  return <IconList icon={GraduationCap} rows={(records as { id: string; title: string; status: string; dueDate: string }[]).map((row) => ({ id: row.id, title: row.title, meta: `${row.status} · ${formatDate(row.dueDate)}` }))} />;
}

function renderForm(kind: EntityKind, form: EntityForm, setForm: React.Dispatch<React.SetStateAction<EntityForm>>, universities: University[], programs: Program[], professors: Professor[]) {
  const update = (key: string, value: unknown) => setForm((current) => ({ ...(current as Record<string, unknown>), [key]: value } as EntityForm));
  const updateMany = (values: Partial<EntityForm>) => setForm((current) => ({ ...(current as Record<string, unknown>), ...values } as EntityForm));
  const updateUniversity = (universityId: string) => {
    const university = universities.find((item) => item.id === universityId);
    updateMany({ universityId, universityName: university?.name ?? "" } as Partial<EntityForm>);
  };
  const universityOptions = universities.map((item) => <option key={item.id} value={item.id}>{item.name}</option>);
  const programOptions = programs.map((item) => <option key={item.id} value={item.id}>{item.programName}</option>);

  if (kind === "programs") {
    const value = form as ProgramInput;
    return <div className="grid gap-3 md:grid-cols-2">
      <Field label="Program Name" value={value.programName} onChange={(next) => update("programName", next)} />
      <Field label="Degree Level" value={value.degreeLevel ?? ""} onChange={(next) => update("degreeLevel", next)} />
      <label><span className="mb-1 block text-xs font-medium text-text-secondary">Saved University</span><Select value={value.universityId ?? ""} onChange={(event) => updateUniversity(event.target.value)}><option value="">Choose saved university or type below</option>{universityOptions}</Select></label>
      <Field label="University Name" value={value.universityName ?? ""} onChange={(next) => update("universityName", next)} />
      <SelectField label="Application Style" value={value.applicationStyle ?? "Unknown"} options={applicationStyleOptions} onChange={(next) => update("applicationStyle", next)} />
      <Field label="Deadline" type="date" value={value.deadline ?? ""} onChange={(next) => update("deadline", next)} />
      <Field label="Official URL" value={value.officialUrl ?? ""} onChange={(next) => update("officialUrl", next)} />
      <Field label="Application URL" value={value.applicationUrl ?? ""} onChange={(next) => update("applicationUrl", next)} />
      <Field label="Funding URL" value={value.fundingUrl ?? ""} onChange={(next) => update("fundingUrl", next)} />
      <Field label="Intake" value={value.intake ?? ""} onChange={(next) => update("intake", next)} />
      <Field label="IELTS Requirement" value={value.ieltsRequirement ?? ""} onChange={(next) => update("ieltsRequirement", next)} />
      <Field label="GRE Requirement" value={value.greRequirement ?? ""} onChange={(next) => update("greRequirement", next)} />
      <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Requirements</span><Textarea value={value.requirements ?? ""} onChange={(event) => update("requirements", event.target.value)} /></label>
      <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Notes</span><Textarea value={value.notes ?? ""} onChange={(event) => update("notes", event.target.value)} /></label>
    </div>;
  }

  if (kind === "labs") {
    const value = form as LabInput;
    return <div className="grid gap-3 md:grid-cols-2">
      <Field label="Lab Name" value={value.labName} onChange={(next) => update("labName", next)} />
      <label><span className="mb-1 block text-xs font-medium text-text-secondary">Saved University</span><Select value={value.universityId ?? ""} onChange={(event) => updateUniversity(event.target.value)}><option value="">Choose saved university or type below</option>{universityOptions}</Select></label>
      <Field label="University Name" value={value.universityName ?? ""} onChange={(next) => update("universityName", next)} />
      <Field label="Official URL" value={value.officialUrl ?? ""} onChange={(next) => update("officialUrl", next)} />
      <Field label="Research Areas" value={value.researchAreas ?? ""} onChange={(next) => update("researchAreas", next)} />
      <Field label="Members" value={value.members ?? ""} onChange={(next) => update("members", next)} />
      <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Current Projects</span><Textarea value={value.currentProjects ?? ""} onChange={(event) => update("currentProjects", event.target.value)} /></label>
      <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Funding Notes</span><Textarea value={value.fundingNotes ?? ""} onChange={(event) => update("fundingNotes", event.target.value)} /></label>
      <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Notes</span><Textarea value={value.notes ?? ""} onChange={(event) => update("notes", event.target.value)} /></label>
    </div>;
  }

  if (kind === "scholarships") {
    const value = form as ScholarshipInput;
    return <div className="grid gap-3 md:grid-cols-2">
      <Field label="Scholarship Name" value={value.scholarshipName} onChange={(next) => update("scholarshipName", next)} />
      <Field label="Country" value={value.countryName ?? ""} onChange={(next) => update("countryName", next)} />
      <label><span className="mb-1 block text-xs font-medium text-text-secondary">Saved University</span><Select value={value.universityId ?? ""} onChange={(event) => updateUniversity(event.target.value)}><option value="">Choose saved university or type below</option>{universityOptions}</Select></label>
      <Field label="University Name" value={value.universityName ?? ""} onChange={(next) => update("universityName", next)} />
      <label><span className="mb-1 block text-xs font-medium text-text-secondary">Legacy Programme Record</span><Select value={value.programId ?? ""} onChange={(event) => update("programId", event.target.value)}><option value="">General scholarship</option>{programOptions}</Select></label>
      <Field label="Funding Type" value={value.fundingType ?? ""} onChange={(next) => update("fundingType", next)} />
      <Field label="Amount" value={value.amount ?? ""} onChange={(next) => update("amount", next)} />
      <Field label="Deadline" type="date" value={value.deadline ?? ""} onChange={(next) => update("deadline", next)} />
      <Field label="Official URL" value={value.officialUrl ?? ""} onChange={(next) => update("officialUrl", next)} />
      <Field label="Application URL" value={value.applicationUrl ?? ""} onChange={(next) => update("applicationUrl", next)} />
      <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Coverage</span><Textarea value={value.coverage ?? ""} onChange={(event) => update("coverage", event.target.value)} /></label>
      <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Eligibility</span><Textarea value={value.eligibility ?? ""} onChange={(event) => update("eligibility", event.target.value)} /></label>
      <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Required Documents</span><Textarea value={value.requiredDocuments ?? ""} onChange={(event) => update("requiredDocuments", event.target.value)} /></label>
    </div>;
  }

  const value = form as PublicationInput;
  const selectedProfessorIds = new Set(value.professorIds ?? (value.professorId ? [value.professorId] : []));
  const toggleProfessor = (professorId: string, checked: boolean) => {
    const next = new Set(selectedProfessorIds);
    if (checked) {
      next.add(professorId);
    } else {
      next.delete(professorId);
    }
    update("professorIds", Array.from(next));
  };
  return <div className="grid gap-3 md:grid-cols-2">
    <Field label="Title" value={value.title} onChange={(next) => update("title", next)} />
    <Field label="Authors" value={value.authors ?? ""} onChange={(next) => update("authors", next)} />
    <Field label="Year" type="number" value={String(value.year ?? 0)} onChange={(next) => update("year", Number(next))} />
    <Field label="Journal" value={value.journal ?? ""} onChange={(next) => update("journal", next)} />
    <label>
      <span className="mb-1 block text-xs font-medium text-text-secondary">DOI</span>
      <Input value={value.doi ?? ""} onChange={(event) => update("doi", event.target.value)} placeholder="10.xxxx/xxxxx or https://doi.org/..." />
      <PublicationDoiAutofill value={value} onChange={(next) => setForm((current) => ({ ...(current as PublicationInput), ...next } as EntityForm))} className="mt-1 flex items-center gap-2 text-xs text-text-secondary" />
    </label>
    <Field label="URL" value={value.url ?? ""} onChange={(next) => update("url", next)} />
    <div className="md:col-span-2 rounded-md border border-border bg-slate-950/30 p-3">
      <div className="mb-2 text-xs font-medium text-text-secondary">Linked Professors</div>
      {professors.length ? (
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
      ) : (
        <div className="rounded-md border border-border bg-slate-950/50 p-3 text-sm text-text-secondary">No professors saved yet.</div>
      )}
    </div>
    <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Abstract</span><Textarea value={value.abstract ?? ""} onChange={(event) => update("abstract", event.target.value)} /></label>
    <label className="md:col-span-2"><span className="mb-1 block text-xs font-medium text-text-secondary">Notes</span><Textarea value={value.userNotes ?? ""} onChange={(event) => update("userNotes", event.target.value)} /></label>
  </div>;
}

function IconList({ icon: Icon, rows, onEdit, onDelete }: { icon: typeof BookOpen; rows: { id: string; title: string; meta: string; href?: string; record?: unknown }[]; onEdit?: (record: unknown) => void; onDelete?: (id: string) => void }) {
  return (
    <div className="space-y-3">
      {rows.map((row) => {
        const content = (
          <>
            <Icon className="mt-0.5 h-4 w-4 text-accent-cyan" />
            <div className="min-w-0 flex-1">
              <div className="break-words text-sm font-medium text-text-primary">{row.title}</div>
              <div className="mt-1 break-words text-xs leading-5 text-text-secondary">{row.meta}</div>
            </div>
          </>
        );
        return (
          <div key={row.id} className="flex flex-col gap-3 rounded-md border border-border bg-slate-950/30 p-3 transition hover:border-accent-blue sm:flex-row sm:items-start">
            {row.href ? <Link to={row.href} className="flex min-w-0 flex-1 gap-3">{content}</Link> : <div className="flex min-w-0 flex-1 gap-3">{content}</div>}
            {(onEdit || onDelete) && row.record ? <div className="flex shrink-0 gap-1 sm:justify-end">{onEdit ? <Button variant="ghost" size="sm" onClick={() => onEdit(row.record)}><Edit3 className="h-4 w-4" />Edit</Button> : null}{onDelete ? <Button variant="ghost" size="sm" onClick={() => void onDelete(row.id)}><Trash2 className="h-4 w-4" />Delete</Button> : null}</div> : null}
          </div>
        );
      })}
    </div>
  );
}

function EmptyTable({ message }: { message: string }) {
  return <div className="rounded-md border border-border bg-slate-950/30 p-8 text-center text-sm text-text-secondary">{message}</div>;
}
