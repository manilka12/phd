import * as React from "react";
import { Link, useParams } from "react-router-dom";
import { ExternalLink, WalletCards } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EntityChip } from "@/components/shared/EntityChip";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Program, Scholarship, University } from "@/lib/types";

export function ScholarshipDetailPage() {
  const { id = "" } = useParams();
  const [scholarships, setScholarships] = React.useState<Scholarship[]>([]);
  const [universities, setUniversities] = React.useState<University[]>([]);
  const [programs, setPrograms] = React.useState<Program[]>([]);

  React.useEffect(() => {
    async function load() {
      const [nextScholarships, nextUniversities, nextPrograms] = await Promise.all([api.listScholarships(), api.listUniversities(), api.listPrograms()]);
      setScholarships(nextScholarships);
      setUniversities(nextUniversities);
      setPrograms(nextPrograms);
    }
    void load();
  }, []);

  const scholarship = scholarships.find((item) => item.id === id);
  const university = universities.find((item) => item.id === scholarship?.universityId);
  const program = programs.find((item) => item.id === scholarship?.programId);

  if (!scholarship) {
    return <div className="p-6 text-sm text-text-secondary">Scholarship not found.</div>;
  }

  return (
    <div className="space-y-5 p-5">
      <div className="rounded-lg border border-border bg-surface p-5">
        <Link to="/scholarships" className="mb-3 inline-flex text-xs text-text-secondary hover:text-accent-blue">Scholarships</Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-400/10">
              <WalletCards className="h-8 w-8 text-accent-green" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-text-primary">{scholarship.scholarshipName}</h1>
              <div className="mt-2 flex flex-wrap gap-2">
                <StatusBadge value={scholarship.status || "Saved"} />
                <Badge tone="green">{scholarship.fundingType || "Funding"}</Badge>
                <Badge tone="orange">Deadline {formatDate(scholarship.deadline)}</Badge>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {scholarship.officialUrl ? <LinkButton href={scholarship.officialUrl} label="Official" /> : null}
            {scholarship.applicationUrl ? <LinkButton href={scholarship.applicationUrl} label="Apply" /> : null}
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[0.85fr_1fr]">
        <Card>
          <CardHeader><CardTitle>Linked Context</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <EntityChip type="university" id={university?.id} label={university?.name || scholarship.universityName} />
            <EntityChip type="program" id={program?.id} label={program?.programName || scholarship.programName} />
            <span className="rounded-md border border-slate-700 bg-slate-800/60 px-2 py-1 text-xs text-slate-300">{scholarship.countryName || "Country not set"}</span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Funding Details</CardTitle></CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            <Info label="Amount" value={scholarship.amount || "Not recorded"} />
            <Info label="Coverage" value={scholarship.coverage || "Not recorded"} />
            <Info label="Eligibility" value={scholarship.eligibility || "Not recorded"} wide />
            <Info label="Required documents" value={scholarship.requiredDocuments || "Not recorded"} wide />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
        <CardContent className="whitespace-pre-wrap text-sm text-text-secondary">{scholarship.notes || "No notes saved."}</CardContent>
      </Card>
    </div>
  );
}

function LinkButton({ href, label }: { href: string; label: string }) {
  return <a href={href} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-border bg-surface-soft px-3 text-sm font-medium text-text-primary hover:border-slate-600 hover:bg-slate-800">{label}<ExternalLink className="h-4 w-4" /></a>;
}

function Info({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return <div className={`rounded-md border border-border bg-slate-950/30 p-3 ${wide ? "md:col-span-2" : ""}`}><div className="text-xs text-text-secondary">{label}</div><div className="mt-1 whitespace-pre-wrap text-sm text-text-primary">{value}</div></div>;
}
