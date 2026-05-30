import * as React from "react";
import { BookOpen, Camera, Edit3, FileJson, Link as LinkIcon, Plus, Search, Trash2, UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AutocompleteCombobox, type AutocompleteOption } from "@/components/shared/AutocompleteCombobox";
import { JsonImportModal } from "@/components/shared/JsonImportModal";
import { JsonSmartFill } from "@/components/shared/JsonSmartFill";
import { ProfessorAvatarChip } from "@/components/shared/ProfessorAvatarChip";
import { PublicationDoiAutofill } from "@/components/shared/PublicationDoiAutofill";
import { FitScoreBadge } from "@/components/shared/StatusBadge";
import { Field, SelectField } from "@/components/shared/FormFields";
import { api } from "@/lib/api";
import { fundingStatusOptions, supervisionStatusOptions } from "@/lib/options";
import type { EmailRecord, Professor, ProfessorInput, ProfessorLinkInput, PublicationInput, University } from "@/lib/types";

const initialForm: ProfessorInput = {
  fullName: "",
  title: "",
  universityId: "",
  universityName: "",
  departmentId: "",
  email: "",
  phone: "",
  officeLocation: "",
  profilePhotoUrl: "",
  officialProfileUrl: "",
  biography: "",
  researchInterests: "",
  supervisionStatus: "Unknown",
  fundingStatus: "Unknown",
  fitScore: 0,
  personalNotes: "",
  links: [],
  publications: [],
};

const professorLinkTypeOptions = [
  "university_profile",
  "google_scholar",
  "orcid",
  "semantic_scholar",
  "openalex",
  "scopus",
  "researchgate",
  "linkedin",
  "facebook",
  "instagram",
  "x_twitter",
  "personal_website",
  "lab_page",
  "other",
] as const;

const professorJsonExample = {
  fullName: "",
  title: "",
  universityName: "",
  email: "",
  phone: null,
  officeLocation: null,
  profilePhotoUrl: null,
  officialProfileUrl: "",
  biography: "",
  researchInterests: "",
  supervisionStatus: "unknown",
  fundingStatus: "unknown",
  fitScore: 0,
  personalNotes: "",
  links: [
    { linkType: "university_profile", label: "Official profile", url: "", isPrimary: true },
    { linkType: "google_scholar", label: "Google Scholar", url: "" },
    { linkType: "facebook", label: "Facebook", url: "" },
    { linkType: "instagram", label: "Instagram", url: "" }
  ],
  publications: [
    { doi: "10.xxxx/xxxxx", title: "", authors: "", year: null, journal: "", relevanceScore: 0, readStatus: "To read" }
  ],
  sources: [],
};

function formFromProfessor(professor: Professor, links: ProfessorLinkInput[] = []): ProfessorInput {
  return {
    fullName: professor.fullName,
    title: professor.title,
    universityId: professor.universityId,
    universityName: professor.universityName,
    departmentId: professor.departmentId,
    email: professor.email,
    phone: professor.phone,
    officeLocation: professor.officeLocation,
    profilePhotoUrl: professor.profilePhotoUrl,
    officialProfileUrl: professor.officialProfileUrl,
    biography: professor.biography,
    researchInterests: professor.researchInterests,
    supervisionStatus: professor.supervisionStatus,
    fundingStatus: professor.fundingStatus,
    fitScore: professor.fitScore,
    personalNotes: professor.personalNotes,
    links,
    publications: [],
  };
}

export function ProfessorsPage() {
  const [professors, setProfessors] = React.useState<Professor[]>([]);
  const [universities, setUniversities] = React.useState<University[]>([]);
  const [emails, setEmails] = React.useState<EmailRecord[]>([]);
  const [query, setQuery] = React.useState("");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [jsonOpen, setJsonOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState<ProfessorInput>(initialForm);

  const refresh = React.useCallback(() => {
    void Promise.all([api.listProfessors(), api.listUniversities(), api.listEmails()]).then(([nextProfessors, nextUniversities, nextEmails]) => {
      setProfessors(nextProfessors);
      setUniversities(nextUniversities);
      setEmails(nextEmails);
    });
  }, []);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  const filtered = professors.filter((professor) =>
    [professor.fullName, professor.universityName, professor.researchInterests, professor.email]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  const universityOptions: AutocompleteOption[] = universities.map((university) => ({
    value: university.id,
    label: university.name,
    description: [university.city, university.state, university.countryName].filter(Boolean).join(" · ") || "Saved university",
    keywords: [university.countryName, university.city, university.state, university.applicationStyle].join(" "),
  }));

  const unreadByProfessor = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const email of emails) {
      if (!email.professorId) continue;
      const unread = email.direction === "inbound" && ["received", "unread"].includes((email.status || "").toLowerCase());
      if (unread) {
        counts.set(email.professorId, (counts.get(email.professorId) ?? 0) + 1);
      }
    }
    return counts;
  }, [emails]);

  function selectUniversity(option: AutocompleteOption) {
    const university = universities.find((item) => item.id === option.value);
    setForm((current) => ({
      ...current,
      universityId: option.value,
      universityName: university?.name ?? option.label,
    }));
  }

  function openCreate() {
    setEditingId(null);
    setForm(initialForm);
    setDialogOpen(true);
  }

  async function openEdit(professor: Professor) {
    setEditingId(professor.id);
    const detail = await api.getProfessor(professor.id);
    setForm(formFromProfessor(professor, (detail.links ?? []).map((link) => ({
      category: link.category,
      linkType: link.linkType,
      url: link.url,
      label: link.label,
      sourceUrl: link.sourceUrl,
      verificationStatus: link.verificationStatus,
      isPrimary: link.isPrimary,
    }))));
    setDialogOpen(true);
  }

  async function deleteProfessor(professor: Professor) {
    if (!window.confirm(`Delete ${professor.fullName}? This will unlink the professor from applications, labs, publications, emails, and tasks.`)) {
      return;
    }
    await api.deleteProfessor(professor.id);
    refresh();
  }

  async function saveProfessor() {
    if (editingId) {
      await api.updateProfessor(editingId, form);
    } else {
      await api.createProfessor(form);
    }
    setForm(initialForm);
    setEditingId(null);
    setDialogOpen(false);
    refresh();
  }

  function updateField<K extends keyof ProfessorInput>(key: K, value: ProfessorInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function pickProfilePhoto() {
    const selected = await api.selectImageFile();
    if (selected?.path) {
      updateField("profilePhotoUrl", selected.path);
    }
  }

  const applyJson = React.useCallback((payload: Partial<ProfessorInput>) => {
    setForm((current) => ({ ...current, ...payload }));
  }, []);

  return (
    <div className="space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Professors</h1>
          <p className="text-sm text-text-secondary">{professors.length} research contacts and supervisor candidates</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setJsonOpen(true)}>
            <FileJson className="h-4 w-4" />
            JSON Import
          </Button>
          <Button onClick={openCreate}>
            <UserPlus className="h-4 w-4" />
            Add Professor
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <CardTitle>Professor Intelligence</CardTitle>
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input className="pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter professors" />
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>University</TableHead>
                  <TableHead>Research</TableHead>
                  <TableHead>Application Outreach</TableHead>
                  <TableHead>Fit</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((professor) => (
                  <TableRow key={professor.id}>
                    <TableCell>
                      <ProfessorAvatarChip
                        professor={professor}
                        showName
                        showStatus={false}
                        unreadCount={unreadByProfessor.get(professor.id) ?? 0}
                      />
                      <div className="ml-11 mt-1 text-xs text-text-secondary">{professor.title}</div>
                    </TableCell>
                    <TableCell>{professor.universityName || "Unknown"}</TableCell>
                    <TableCell className="max-w-xs truncate">{professor.researchInterests || "Not recorded"}</TableCell>
                    <TableCell><span className="text-xs text-text-secondary">Open an application to manage outreach</span></TableCell>
                    <TableCell><FitScoreBadge value={professor.fitScore} /></TableCell>
                    <TableCell>{professor.email || "Missing"}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => void openEdit(professor)}>
                          <Edit3 className="h-4 w-4" />
                          Edit
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => void deleteProfessor(professor)}>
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
            <div className="rounded-md border border-border bg-slate-950/30 p-8 text-center text-sm text-text-secondary">No professors yet.</div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editingId ? "Edit Professor" : "Add Professor"}
        maxWidthClassName="max-w-5xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button disabled={!form.fullName.trim()} onClick={() => void saveProfessor()}>{editingId ? "Save Changes" : "Save"}</Button>
          </>
        }
      >
        <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Full Name" value={form.fullName} onChange={(value) => updateField("fullName", value)} />
            <Field label="Title" value={form.title ?? ""} onChange={(value) => updateField("title", value)} />
            <AutocompleteCombobox
              label="University"
              value={form.universityName ?? ""}
              selectedValue={form.universityId}
              options={universityOptions}
              placeholder="Type any part of a saved university"
              helperText="Pick a saved university or keep typing to create a new name."
              onTextChange={(value) => setForm((current) => ({ ...current, universityName: value, universityId: "" }))}
              onSelect={selectUniversity}
            />
            <Field label="Email" value={form.email ?? ""} onChange={(value) => updateField("email", value)} />
            <Field label="Phone" value={form.phone ?? ""} onChange={(value) => updateField("phone", value)} />
            <Field label="Office Location" value={form.officeLocation ?? ""} onChange={(value) => updateField("officeLocation", value)} />
            <label>
              <span className="mb-1 block text-xs font-medium text-text-secondary">Profile Photo URL / Path</span>
              <div className="flex gap-2">
                <Input value={form.profilePhotoUrl ?? ""} onChange={(event) => updateField("profilePhotoUrl", event.target.value)} />
                <Button type="button" variant="secondary" onClick={() => void pickProfilePhoto()}><Camera className="h-4 w-4" />Upload</Button>
              </div>
            </label>
            <Field label="Profile URL" value={form.officialProfileUrl ?? ""} onChange={(value) => updateField("officialProfileUrl", value)} />
            <Field label="Fit Score" value={String(form.fitScore ?? 0)} onChange={(value) => updateField("fitScore", Number(value))} />
            <SelectField label="Funding Status" value={form.fundingStatus ?? "Unknown"} options={fundingStatusOptions} onChange={(value) => updateField("fundingStatus", value)} />
            <SelectField label="Supervision Status" value={form.supervisionStatus ?? "Unknown"} options={supervisionStatusOptions} onChange={(value) => updateField("supervisionStatus", value)} />
            <label className="md:col-span-2">
              <span className="mb-1 block text-xs font-medium text-text-secondary">Biography</span>
              <Textarea value={form.biography ?? ""} onChange={(event) => updateField("biography", event.target.value)} />
            </label>
            <label className="md:col-span-2">
              <span className="mb-1 block text-xs font-medium text-text-secondary">Research Interests</span>
              <Textarea value={form.researchInterests ?? ""} onChange={(event) => updateField("researchInterests", event.target.value)} />
            </label>
            <ProfessorLinksEditor
              links={form.links ?? []}
              onChange={(links) => updateField("links", links)}
            />
            <ProfessorPublicationsEditor
              publications={form.publications ?? []}
              onChange={(publications) => updateField("publications", publications)}
            />
            <label className="md:col-span-2">
              <span className="mb-1 block text-xs font-medium text-text-secondary">Personal Notes</span>
              <Textarea value={form.personalNotes ?? ""} onChange={(event) => updateField("personalNotes", event.target.value)} />
            </label>
          </div>
          <JsonSmartFill<ProfessorInput>
            entityType="Professor"
            form={form}
            requiredFields={["fullName"]}
            example={professorJsonExample}
            onApply={applyJson}
          />
        </div>
      </Dialog>

      <JsonImportModal
        open={jsonOpen}
        onOpenChange={setJsonOpen}
        entityType="Professor"
        requiredFields={["fullName"]}
        onSave={(payload) => {
          setJsonOpen(false);
          setEditingId(null);
          setForm({ ...initialForm, ...(payload as ProfessorInput) });
          setDialogOpen(true);
        }}
      />
    </div>
  );
}

function linkTypeLabel(linkType?: string) {
  const labels: Record<string, string> = {
    university_profile: "Official profile",
    google_scholar: "Google Scholar",
    orcid: "ORCID",
    semantic_scholar: "Semantic Scholar",
    openalex: "OpenAlex",
    scopus: "Scopus",
    researchgate: "ResearchGate",
    linkedin: "LinkedIn",
    facebook: "Facebook",
    instagram: "Instagram",
    x_twitter: "X / Twitter",
    personal_website: "Personal website",
    lab_page: "Lab page",
    other: "Other link",
  };
  return labels[linkType ?? ""] ?? (linkType ?? "Link").replace(/_/g, " ");
}

export function ProfessorLinksEditor({ links, onChange }: { links: ProfessorLinkInput[]; onChange: (links: ProfessorLinkInput[]) => void }) {
  const visibleLinks = links.length ? links : [{ linkType: "google_scholar", label: "Google Scholar", url: "" }];

  function update(index: number, patch: Partial<ProfessorLinkInput>) {
    onChange(visibleLinks.map((link, linkIndex) => {
      if (linkIndex !== index) return link;
      const next = { ...link, ...patch };
      if (patch.linkType && (!link.label || link.label === linkTypeLabel(link.linkType))) {
        next.label = linkTypeLabel(patch.linkType);
      }
      return next;
    }));
  }

  function remove(index: number) {
    onChange(visibleLinks.filter((_, linkIndex) => linkIndex !== index));
  }

  function add() {
    onChange([...visibleLinks, { linkType: "other", label: linkTypeLabel("other"), url: "", verificationStatus: "unverified" }]);
  }

  return (
    <div className="md:col-span-2 rounded-md border border-border bg-slate-950/30 p-3">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-slate-500">
          <LinkIcon className="h-3.5 w-3.5 text-accent-cyan" />
          Links
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={add}>
          <Plus className="h-4 w-4" />
          Add Link
        </Button>
      </div>
      <div className="space-y-2">
        {visibleLinks.map((link, index) => (
          <div key={`${index}-${link.linkType}`} className="grid gap-2 rounded-md border border-border/70 bg-slate-950/50 p-2 md:grid-cols-[10rem_1fr_1.6fr_auto]">
            <Select value={link.linkType} onChange={(event) => update(index, { linkType: event.target.value })}>
              {professorLinkTypeOptions.map((option) => (
                <option key={option} value={option}>
                  {option.replace(/_/g, " ")}
                </option>
              ))}
            </Select>
            <Input value={link.label || linkTypeLabel(link.linkType)} onChange={(event) => update(index, { label: event.target.value })} placeholder={linkTypeLabel(link.linkType)} />
            <Input value={link.url ?? ""} onChange={(event) => update(index, { url: event.target.value })} placeholder="https://..." />
            <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

const blankPublication = (): PublicationInput => ({
  title: "",
  authors: "",
  year: new Date().getFullYear(),
  journal: "",
  doi: "",
  url: "",
  abstract: "",
  keywords: "",
  relevanceScore: 0,
  readStatus: "To read",
  userNotes: "",
});

export function ProfessorPublicationsEditor({ publications, onChange }: { publications: PublicationInput[]; onChange: (publications: PublicationInput[]) => void }) {
  function add() {
    onChange([...publications, blankPublication()]);
  }

  function update(index: number, patch: Partial<PublicationInput>) {
    onChange(publications.map((publication, publicationIndex) => (publicationIndex === index ? { ...publication, ...patch } : publication)));
  }

  function remove(index: number) {
    onChange(publications.filter((_, publicationIndex) => publicationIndex !== index));
  }

  return (
    <div className="md:col-span-2 rounded-md border border-border bg-slate-950/30 p-3">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-slate-500">
          <BookOpen className="h-3.5 w-3.5 text-accent-cyan" />
          Publications
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={add}>
          <Plus className="h-4 w-4" />
          Add Paper
        </Button>
      </div>
      {publications.length ? (
        <div className="space-y-3">
          {publications.map((publication, index) => (
            <div key={index} className="grid gap-2 rounded-md border border-border/70 bg-slate-950/50 p-3 md:grid-cols-2">
              <label className="md:col-span-2">
                <span className="mb-1 block text-xs font-medium text-text-secondary">DOI</span>
                <Input value={publication.doi ?? ""} onChange={(event) => update(index, { doi: event.target.value })} placeholder="10.xxxx/xxxxx or https://doi.org/..." />
                <PublicationDoiAutofill value={publication} onChange={(next) => update(index, next)} className="mt-1 flex items-center gap-2 text-xs text-text-secondary" />
              </label>
              <Field label="Title" value={publication.title ?? ""} onChange={(value) => update(index, { title: value })} className="md:col-span-2" />
              <Field label="Authors" value={publication.authors ?? ""} onChange={(value) => update(index, { authors: value })} />
              <Field label="Year" type="number" value={String(publication.year ?? 0)} onChange={(value) => update(index, { year: Number(value) })} />
              <Field label="Journal / Venue" value={publication.journal ?? ""} onChange={(value) => update(index, { journal: value })} />
              <Field label="URL" value={publication.url ?? ""} onChange={(value) => update(index, { url: value })} />
              <label className="md:col-span-2">
                <span className="mb-1 block text-xs font-medium text-text-secondary">Notes</span>
                <Textarea value={publication.userNotes ?? ""} onChange={(event) => update(index, { userNotes: event.target.value })} />
              </label>
              <div className="md:col-span-2 flex justify-end">
                <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)}>
                  <X className="h-4 w-4" />
                  Remove Paper
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-md border border-border/70 bg-slate-950/40 p-3 text-sm text-text-secondary">No new papers staged for this save.</div>
      )}
    </div>
  );
}
