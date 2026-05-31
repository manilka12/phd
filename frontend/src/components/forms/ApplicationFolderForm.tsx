import * as React from "react";
import { Route, Sparkles } from "lucide-react";
import { type AutocompleteOption } from "@/components/shared/AutocompleteCombobox";
import { JsonSmartFill } from "@/components/shared/JsonSmartFill";
import { SearchableRelationPicker } from "@/components/shared/SearchableRelationPicker";
import { Field, SelectField, TextBlock } from "@/components/shared/FormFields";
import { applicationStyleOptions, folderStatusOptions, priorityOptions, scholarshipProgrammeFundingStatusOptions } from "@/lib/options";
import type { ApplicationFolder, ApplicationFolderInput, Professor, University } from "@/lib/types";

export const initialApplicationFolderForm: ApplicationFolderInput = {
  title: "",
  countryId: "",
  countryName: "",
  universityId: "",
  universityName: "",
  departmentId: "",
  programId: "",
  programName: "",
  programmeName: "",
  programmeDegreeLevel: "PhD",
  programmeUrl: "",
  programmeApplicationUrl: "",
  programmeFundingUrl: "",
  programmeIntake: "",
  programmeRequirements: "",
  programmeIeltsRequirement: "",
  programmeGreRequirement: "",
  programmeSupervisorRequired: true,
  labId: "",
  primaryProfessorId: "",
  professorName: "",
  scholarshipId: "",
  scholarshipName: "",
  hasScholarship: true,
  scholarshipFundingType: "",
  scholarshipAmount: "",
  scholarshipCoverage: "",
  scholarshipEligibility: "",
  scholarshipApplicationUrl: "",
  scholarshipRequiredDocuments: "",
  scholarshipDeadline: "",
  researchTopic: "",
  applicationStyle: "Professor-first application",
  fundingStatus: "unknown",
  officialUrl: "",
  priority: "High",
  fitScore: 0,
  status: "Idea",
  deadline: "",
  nextAction: "",
  nextActionManual: "",
  nextActionSource: "generated",
  notes: "",
};

const folderJsonExample = {
  universityName: "",
  countryName: "",
  programmeName: "",
  programmeDegreeLevel: "PhD",
  programmeUrl: "",
  programmeApplicationUrl: "",
  programmeRequirements: "",
  programmeIntake: "",
  fundingStatus: "unknown",
  hasScholarship: true,
  scholarshipName: "",
  scholarshipFundingType: "",
  scholarshipAmount: "",
  scholarshipCoverage: "",
  scholarshipEligibility: "",
  scholarshipDeadline: "YYYY-MM-DD or null",
  scholarshipApplicationUrl: "",
  professorName: "",
  researchTopic: "",
  applicationStyle: "Professor-first application",
  priority: "High",
  fitScore: 0,
  status: "Idea",
  deadline: "YYYY-MM-DD or null",
  notes: "",
  sources: [],
};

export function applicationFolderFormFromFolder(folder: ApplicationFolder): ApplicationFolderInput {
  return {
    title: folder.title,
    countryId: folder.countryId,
    countryName: folder.countryName,
    universityId: folder.universityId,
    universityName: folder.universityName,
    departmentId: folder.departmentId,
    programId: folder.programId,
    programName: folder.programName,
    programmeName: folder.programmeName || folder.programName,
    programmeDegreeLevel: folder.programmeDegreeLevel || "",
    programmeUrl: folder.programmeUrl || "",
    programmeApplicationUrl: folder.programmeApplicationUrl || "",
    programmeFundingUrl: folder.programmeFundingUrl || "",
    programmeIntake: folder.programmeIntake || "",
    programmeRequirements: folder.programmeRequirements || "",
    programmeIeltsRequirement: folder.programmeIeltsRequirement || "",
    programmeGreRequirement: folder.programmeGreRequirement || "",
    programmeSupervisorRequired: Boolean(folder.programmeSupervisorRequired),
    labId: folder.labId,
    primaryProfessorId: folder.primaryProfessorId,
    professorName: folder.primaryProfessorName,
    scholarshipId: folder.scholarshipId,
    scholarshipName: folder.scholarshipName,
    hasScholarship: Boolean(folder.hasScholarship || folder.scholarshipName || folder.scholarshipId),
    scholarshipFundingType: folder.scholarshipFundingType || "",
    scholarshipAmount: folder.scholarshipAmount || "",
    scholarshipCoverage: folder.scholarshipCoverage || "",
    scholarshipEligibility: folder.scholarshipEligibility || "",
    scholarshipApplicationUrl: folder.scholarshipApplicationUrl || "",
    scholarshipRequiredDocuments: folder.scholarshipRequiredDocuments || "",
    scholarshipDeadline: folder.scholarshipDeadline || "",
    researchTopic: folder.researchTopic,
    applicationStyle: folder.applicationStyle,
    fundingStatus: folder.fundingStatus || "unknown",
    officialUrl: folder.officialUrl,
    priority: folder.priority,
    fitScore: folder.fitScore,
    status: folder.status,
    deadline: folder.deadline,
    nextAction: folder.nextAction || folder.nextActionGenerated || "",
    nextActionManual: folder.nextActionManual,
    nextActionSource: folder.nextActionSource || "generated",
    notes: folder.notes,
  };
}

export function getApplicationFolderDisplayTitle(form: ApplicationFolderInput) {
  return form.programmeName?.trim() || form.programName?.trim() || [form.professorName, form.researchTopic].filter(Boolean).join(" - ") || form.universityName?.trim() || "Untitled application";
}

export function getApplicationFolderSubtitle(form: ApplicationFolderInput) {
  return [form.universityName, form.professorName, form.researchTopic].filter(Boolean).join(" · ");
}

export function buildApplicationFolderPayload(form: ApplicationFolderInput): ApplicationFolderInput {
  const status = form.status || "Idea";
  const universityName = form.universityName?.trim() || "Unknown University";
  const programmeName = form.programmeName?.trim() || form.programName?.trim() || "";
  const title = programmeName || [form.professorName?.trim(), form.researchTopic?.trim()].filter(Boolean).join(" - ") || universityName;
  const manualNextAction = form.nextActionManual?.trim() || "";
  const hasScholarship = Boolean(form.hasScholarship || form.scholarshipName?.trim());

  return {
    ...form,
    universityName,
    title,
    status,
    programmeName,
    programName: programmeName,
    hasScholarship,
    fundingStatus: form.fundingStatus || "unknown",
    officialUrl: form.officialUrl?.trim() ?? "",
    scholarshipName: hasScholarship ? form.scholarshipName?.trim() : "",
    scholarshipFundingType: hasScholarship ? form.scholarshipFundingType?.trim() : "",
    scholarshipAmount: hasScholarship ? form.scholarshipAmount?.trim() : "",
    scholarshipCoverage: hasScholarship ? form.scholarshipCoverage?.trim() : "",
    scholarshipEligibility: hasScholarship ? form.scholarshipEligibility?.trim() : "",
    scholarshipApplicationUrl: hasScholarship ? form.scholarshipApplicationUrl?.trim() : "",
    scholarshipRequiredDocuments: hasScholarship ? form.scholarshipRequiredDocuments?.trim() : "",
    scholarshipDeadline: hasScholarship ? form.scholarshipDeadline?.trim() : "",
    nextAction: manualNextAction,
    nextActionManual: manualNextAction,
    nextActionSource: manualNextAction ? "manual" : "generated",
  };
}

export function canSaveApplicationFolder(form: ApplicationFolderInput) {
  return Boolean(form.programmeName?.trim() || form.programName?.trim() || form.universityId || form.universityName?.trim() || form.professorName?.trim());
}

type ApplicationFolderFormProps = {
  form: ApplicationFolderInput;
  setForm: React.Dispatch<React.SetStateAction<ApplicationFolderInput>>;
  universities: University[];
  professors: Professor[];
  showJsonSmartFill?: boolean;
};

export function ApplicationFolderForm({
  form,
  setForm,
  universities,
  professors,
  showJsonSmartFill = true,
}: ApplicationFolderFormProps) {
  const universityOptions = React.useMemo<AutocompleteOption[]>(
    () =>
      universities.map((item) => ({
        value: item.id,
        label: item.name,
        description: [item.city, item.state, item.countryName].filter(Boolean).join(" · ") || "Saved university",
        keywords: [item.countryName, item.city, item.state, item.applicationStyle, item.notes].join(" "),
      })),
    [universities],
  );

  const professorOptions = React.useMemo<AutocompleteOption[]>(
    () =>
      professors.map((item) => ({
        value: item.id,
        label: item.fullName,
        description: [item.title, item.universityName, item.researchInterests].filter(Boolean).join(" · ") || "Saved professor",
        keywords: [item.email, item.researchInterests, item.biography, item.universityName].join(" "),
      })),
    [professors],
  );

  function updateField<K extends keyof ApplicationFolderInput>(key: K, value: ApplicationFolderInput[K]) {
    setForm((current) => {
      if (key === "status") {
        return {
          ...current,
          status: value as string,
          nextActionSource: current.nextActionManual?.trim() ? "manual" : "generated",
        };
      }
      return { ...current, [key]: value };
    });
  }

  const applyJson = React.useCallback(
    (payload: Partial<ApplicationFolderInput>) => {
      setForm((current) => {
        const nextProgrammeName = payload.programmeName ?? payload.programName ?? current.programmeName ?? current.programName ?? "";
        const manualNextAction = payload.nextActionManual ?? current.nextActionManual ?? "";
        const hasScholarship = Boolean(payload.hasScholarship ?? current.hasScholarship ?? payload.scholarshipName ?? current.scholarshipName);
        return {
          ...current,
          ...payload,
          programmeName: nextProgrammeName,
          programName: nextProgrammeName,
          hasScholarship,
          nextAction: manualNextAction,
          nextActionSource: manualNextAction ? "manual" : "generated",
        };
      });
    },
    [setForm],
  );

  function selectUniversity(option: AutocompleteOption) {
    const university = universities.find((item) => item.id === option.value);
    setForm((current) => ({
      ...current,
      universityId: option.value,
      universityName: university?.name ?? option.label,
      countryId: university?.countryId ?? current.countryId,
      countryName: university?.countryName ?? current.countryName,
      applicationStyle: current.applicationStyle || university?.applicationStyle || "Unknown",
    }));
  }

  function selectProfessor(option: AutocompleteOption) {
    const professor = professors.find((item) => item.id === option.value);
    setForm((current) => ({
      ...current,
      primaryProfessorId: option.value,
      professorName: professor?.fullName ?? option.label,
      universityId: professor?.universityId || current.universityId,
      universityName: professor?.universityName || current.universityName,
      fitScore: current.fitScore || professor?.fitScore || 0,
    }));
  }

  const nextAction = form.nextActionManual?.trim() || form.nextAction || "Generated after save from missing fields, papers, email state, outreach, and tasks.";
  const formForPrompt = buildApplicationFolderPayload(form) as ApplicationFolderInput & Record<string, unknown>;

  return (
    <div className={showJsonSmartFill ? "grid gap-4 lg:grid-cols-[1.05fr_0.95fr]" : "space-y-4"}>
      <div className="space-y-4">
        <div className="rounded-lg border border-border bg-slate-950/30 p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-blue/15 text-accent-blue">
              <Route className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs uppercase tracking-[0.18em] text-text-secondary">Application</div>
              <div className="mt-1 truncate text-lg font-semibold text-text-primary">{getApplicationFolderDisplayTitle(form)}</div>
              {getApplicationFolderSubtitle(form) ? (
                <p className="mt-2 truncate text-xs text-text-secondary">{getApplicationFolderSubtitle(form)}</p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <section className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-text-secondary">University</div>
            <div className="grid gap-3 md:grid-cols-2">
              <SearchableRelationPicker
                label="University"
                value={form.universityName ?? ""}
                selectedValue={form.universityId}
                options={universityOptions}
                placeholder="Type any part of the university name"
                helperText="Searches saved universities while still allowing a new one."
                onTextChange={(value) => setForm((current) => ({ ...current, universityName: value, universityId: "" }))}
                onSelect={selectUniversity}
              />
              <Field label="Country" value={form.countryName ?? ""} onChange={(value) => updateField("countryName", value)} />
            </div>
          </section>

          <section className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-text-secondary">Programme</div>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Programme Name" value={form.programmeName ?? form.programName ?? ""} onChange={(value) => setForm((current) => ({ ...current, programmeName: value, programName: value, title: value }))} />
              <Field label="Degree Level" value={form.programmeDegreeLevel ?? ""} onChange={(value) => updateField("programmeDegreeLevel", value)} />
              <SelectField label="Application Style" value={form.applicationStyle ?? "Unknown"} options={applicationStyleOptions} onChange={(value) => updateField("applicationStyle", value)} />
              <Field label="Intake" value={form.programmeIntake ?? ""} onChange={(value) => updateField("programmeIntake", value)} />
              <Field label="Programme URL" value={form.programmeUrl ?? ""} onChange={(value) => updateField("programmeUrl", value)} />
              <Field label="Application URL" value={form.programmeApplicationUrl ?? ""} onChange={(value) => updateField("programmeApplicationUrl", value)} />
              <Field label="Funding URL" value={form.programmeFundingUrl ?? ""} onChange={(value) => updateField("programmeFundingUrl", value)} />
              <Field label="Deadline" type="date" value={form.deadline ?? ""} onChange={(value) => updateField("deadline", value)} />
              <label className="flex min-h-10 items-center gap-2 rounded-md border border-border bg-slate-950/30 px-3 text-sm text-text-primary md:col-span-2">
                <input type="checkbox" checked={Boolean(form.programmeSupervisorRequired)} onChange={(event) => updateField("programmeSupervisorRequired", event.target.checked)} />
                Supervisor required
              </label>
              <TextBlock label="Requirements" value={form.programmeRequirements ?? ""} onChange={(value) => updateField("programmeRequirements", value)} />
              <Field label="IELTS Requirement" value={form.programmeIeltsRequirement ?? ""} onChange={(value) => updateField("programmeIeltsRequirement", value)} />
              <Field label="GRE Requirement" value={form.programmeGreRequirement ?? ""} onChange={(value) => updateField("programmeGreRequirement", value)} />
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-text-secondary">Scholarship / Funding</div>
              <label className="inline-flex items-center gap-2 text-sm text-text-primary">
                <input type="checkbox" checked={Boolean(form.hasScholarship)} onChange={(event) => updateField("hasScholarship", event.target.checked)} />
                Has scholarship
              </label>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <SelectField label="Funding Status" value={form.fundingStatus ?? "unknown"} options={scholarshipProgrammeFundingStatusOptions} onChange={(value) => updateField("fundingStatus", value)} />
              {form.hasScholarship ? (
                <>
                  <Field label="Scholarship Name" value={form.scholarshipName ?? ""} onChange={(value) => updateField("scholarshipName", value)} />
                  <Field label="Funding Type" value={form.scholarshipFundingType ?? ""} onChange={(value) => updateField("scholarshipFundingType", value)} />
                  <Field label="Amount" value={form.scholarshipAmount ?? ""} onChange={(value) => updateField("scholarshipAmount", value)} />
                  <Field label="Scholarship Deadline" type="date" value={form.scholarshipDeadline ?? ""} onChange={(value) => updateField("scholarshipDeadline", value)} />
                  <Field label="Scholarship URL" value={form.scholarshipApplicationUrl ?? ""} onChange={(value) => updateField("scholarshipApplicationUrl", value)} />
                  <TextBlock label="Coverage" value={form.scholarshipCoverage ?? ""} onChange={(value) => updateField("scholarshipCoverage", value)} />
                  <TextBlock label="Eligibility" value={form.scholarshipEligibility ?? ""} onChange={(value) => updateField("scholarshipEligibility", value)} />
                  <TextBlock label="Required Documents" value={form.scholarshipRequiredDocuments ?? ""} onChange={(value) => updateField("scholarshipRequiredDocuments", value)} />
                </>
              ) : null}
            </div>
          </section>

          <section className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-text-secondary">Professor & Research Fit</div>
            <div className="grid gap-3 md:grid-cols-2">
              <SearchableRelationPicker
                label="Professor"
                value={form.professorName ?? ""}
                selectedValue={form.primaryProfessorId}
                options={professorOptions}
                placeholder="Type any part of the professor name or research area"
                helperText="Selecting a professor also pulls their university."
                onTextChange={(value) => setForm((current) => ({ ...current, professorName: value, primaryProfessorId: "" }))}
                onSelect={selectProfessor}
              />
              <Field label="Fit Score" type="number" value={String(form.fitScore ?? 0)} onChange={(value) => updateField("fitScore", Number(value))} />
              <TextBlock label="Research Topic" value={form.researchTopic ?? ""} onChange={(value) => updateField("researchTopic", value)} />
              <TextBlock label="Notes" value={form.notes ?? ""} onChange={(value) => updateField("notes", value)} />
            </div>
          </section>

          <section className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-text-secondary">Tracking</div>
            <div className="grid gap-3 md:grid-cols-2">
              <SelectField label="Status" value={form.status ?? "Idea"} options={folderStatusOptions} onChange={(value) => updateField("status", value)} />
              <SelectField label="Priority" value={form.priority ?? "Medium"} options={priorityOptions} onChange={(value) => updateField("priority", value)} />
              <Field label="Official URL / Source" value={form.officialUrl ?? ""} onChange={(value) => updateField("officialUrl", value)} />
              <div className="rounded-md border border-accent-blue/30 bg-accent-blue/10 p-3">
                <div className="flex items-center gap-2 text-xs font-medium text-accent-blue">
                  <Sparkles className="h-4 w-4" /> Auto next action
                </div>
                <div className="mt-2 text-sm text-text-primary">{nextAction}</div>
                <div className="mt-1 text-[11px] text-text-secondary">{form.nextActionManual?.trim() ? "Manual override is active." : "Backend workflow rules calculate this after save."}</div>
              </div>
              <TextBlock
                label="Manual Next Action Override"
                value={form.nextActionManual ?? ""}
                onChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    nextActionManual: value,
                    nextAction: value.trim(),
                    nextActionSource: value.trim() ? "manual" : "generated",
                  }))
                }
              />
            </div>
          </section>
        </div>
      </div>

      {showJsonSmartFill ? (
        <JsonSmartFill<ApplicationFolderInput>
          entityType="Application"
          form={formForPrompt}
          requiredFields={["universityName"]}
          example={folderJsonExample}
          onApply={applyJson}
        />
      ) : null}
    </div>
  );
}
