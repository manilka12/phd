import * as React from "react";
import { FileText, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PublicationDoiAutofill } from "@/components/shared/PublicationDoiAutofill";
import { api } from "@/lib/api";
import { readStatusOptions } from "@/lib/options";
import type { Professor, PublicationInput } from "@/lib/types";

type PaperBasicsFormProps = {
  form: PublicationInput;
  setForm: React.Dispatch<React.SetStateAction<PublicationInput>>;
  professors?: Professor[];
  showProfessorPicker?: boolean;
};

export function PaperBasicsForm({ form, setForm, professors = [], showProfessorPicker = true }: PaperBasicsFormProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const update = <K extends keyof PublicationInput>(key: K, value: PublicationInput[K]) => setForm((current) => ({ ...current, [key]: value }));
  const selectedProfessorIds = new Set(form.professorIds ?? (form.professorId ? [form.professorId] : []));

  function toggleProfessor(professorId: string, checked: boolean) {
    const next = new Set(selectedProfessorIds);
    if (checked) {
      next.add(professorId);
    } else {
      next.delete(professorId);
    }
    update("professorIds", Array.from(next));
  }

  async function choosePDF() {
    const picked = await api.selectPaperPDFFile();
    if (picked?.path) {
      update("pdfFilePath", picked.path);
    } else {
      fileInputRef.current?.click();
    }
  }

  function fallbackPDF(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) {
      update("pdfFilePath", file.name);
    }
  }

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <label className="md:col-span-2">
        <span className="mb-1 block text-xs font-medium text-text-secondary">Title</span>
        <Input value={form.title ?? ""} onChange={(event) => update("title", event.target.value)} />
      </label>
      <Field label="Authors" value={form.authors ?? ""} onChange={(value) => update("authors", value)} />
      <Field label="Year" type="number" value={String(form.year ?? 0)} onChange={(value) => update("year", Number(value))} />
      <Field label="Journal / Venue" value={form.journal ?? ""} onChange={(value) => update("journal", value)} />
      <label>
        <span className="mb-1 block text-xs font-medium text-text-secondary">DOI</span>
        <Input value={form.doi ?? ""} onChange={(event) => update("doi", event.target.value)} placeholder="10.xxxx/xxxxx or https://doi.org/..." />
        <PublicationDoiAutofill value={form} onChange={setForm} className="mt-1 flex items-center gap-2 text-xs text-text-secondary" />
      </label>
      <Field label="URL" value={form.url ?? ""} onChange={(value) => update("url", value)} />
      <label>
        <span className="mb-1 block text-xs font-medium text-text-secondary">Read Status</span>
        <Select value={form.readStatus ?? "To read"} onChange={(event) => update("readStatus", event.target.value)}>
          {readStatusOptions.map((option) => <option key={option} value={option}>{option}</option>)}
        </Select>
      </label>
      <Field label="Relevance Score" type="number" value={String(form.relevanceScore ?? 0)} onChange={(value) => update("relevanceScore", Number(value))} />

      <div className="md:col-span-2 rounded-md border border-border bg-slate-950/30 p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-medium text-text-primary">Paper PDF</div>
            <div className="mt-1 break-all text-xs text-text-secondary">{form.pdfFilePath || "No PDF attached yet"}</div>
          </div>
          <Button type="button" variant="secondary" onClick={() => void choosePDF()}>
            {form.pdfFilePath ? <FileText className="h-4 w-4" /> : <Upload className="h-4 w-4" />}
            {form.pdfFilePath ? "Replace PDF" : "Attach PDF"}
          </Button>
        </div>
        <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" className="hidden" onChange={fallbackPDF} />
      </div>

      {showProfessorPicker ? (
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
      ) : null}
    </div>
  );
}

function Field({ label, value, type = "text", onChange }: { label: string; value: string; type?: string; onChange: (value: string) => void }) {
  return (
    <label>
      <span className="mb-1 block text-xs font-medium text-text-secondary">{label}</span>
      <Input type={type} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
