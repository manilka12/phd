import * as React from "react";
import { Link, useParams } from "react-router-dom";
import { BookOpen, ExternalLink, Save } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FitScoreBadge } from "@/components/shared/StatusBadge";
import { api } from "@/lib/api";
import { readStatusOptions } from "@/lib/options";
import type { Publication, PublicationInput } from "@/lib/types";

export function PaperDetailPage() {
  const { id = "" } = useParams();
  const [papers, setPapers] = React.useState<Publication[]>([]);
  const [form, setForm] = React.useState<PublicationInput | null>(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    void api.listPublications().then(setPapers);
  }, []);

  const paper = papers.find((item) => item.id === id);

  React.useEffect(() => {
    if (!paper) {
      setForm(null);
      return;
    }
    setForm(publicationToInput(paper));
  }, [paper?.id]);

  if (!paper) {
    return <div className="p-6 text-sm text-text-secondary">Paper not found.</div>;
  }

  const update = <K extends keyof PublicationInput>(key: K, value: PublicationInput[K]) => {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  };

  async function savePaper() {
    if (!form) {
      return;
    }
    setSaving(true);
    try {
      const updated = await api.updatePublication(id, form);
      setPapers((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setForm(publicationToInput(updated));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5 p-5">
      <div className="rounded-lg border border-border bg-surface p-5">
        <Link to="/papers" className="mb-3 inline-flex text-xs text-text-secondary hover:text-accent-blue">Papers</Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-400/10">
              <BookOpen className="h-8 w-8 text-accent-cyan" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-text-primary">{paper.title}</h1>
              <div className="mt-2 text-sm text-text-secondary">{paper.authors || "Unknown authors"}{paper.year ? ` - ${paper.year}` : ""}</div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone="cyan">{paper.readStatus || "To read"}</Badge>
                <FitScoreBadge value={paper.relevanceScore} />
                {paper.useInEmail ? <Badge tone="green">Use in email</Badge> : null}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {paper.doi ? (
              <a href={`https://doi.org/${paper.doi}`} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-border bg-surface-soft px-3 text-sm font-medium text-text-primary hover:border-slate-600 hover:bg-slate-800">
                DOI <ExternalLink className="h-4 w-4" />
              </a>
            ) : null}
            {paper.url ? (
              <a href={paper.url} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-accent-blue px-3 text-sm font-medium text-slate-950 hover:bg-sky-300">
                Open Source <ExternalLink className="h-4 w-4" />
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_0.85fr]">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Paper Workflow</CardTitle>
            <Button size="sm" disabled={!form?.title?.trim() || saving} onClick={() => void savePaper()}>
              <Save className="h-4 w-4" />
              {saving ? "Saving" : "Save"}
            </Button>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            <label className="md:col-span-2">
              <span className="mb-1 block text-xs font-medium text-text-secondary">Title</span>
              <Input value={form?.title ?? ""} onChange={(event) => update("title", event.target.value)} />
            </label>
            <label>
              <span className="mb-1 block text-xs font-medium text-text-secondary">Read Status</span>
              <select
                value={form?.readStatus ?? "To read"}
                onChange={(event) => {
                  update("readStatus", event.target.value);
                  if (event.target.value === "Use in email") {
                    update("useInEmail", true);
                  }
                }}
                className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary"
              >
                {readStatusOptions.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
            <label className="flex min-h-9 items-center gap-2 rounded-md border border-border bg-slate-950/30 px-3 text-sm text-text-secondary">
              <input type="checkbox" checked={Boolean(form?.useInEmail)} onChange={(event) => update("useInEmail", event.target.checked)} />
              Use in professor email
            </label>
            <Field label="Authors" value={form?.authors ?? ""} onChange={(value) => update("authors", value)} />
            <Field label="Year" type="number" value={String(form?.year ?? 0)} onChange={(value) => update("year", Number(value))} />
            <Field label="Journal" value={form?.journal ?? ""} onChange={(value) => update("journal", value)} />
            <Field label="DOI" value={form?.doi ?? ""} onChange={(value) => update("doi", value)} />
            <Field label="URL" value={form?.url ?? ""} onChange={(value) => update("url", value)} />
            <Field label="Relevance Score" type="number" value={String(form?.relevanceScore ?? 0)} onChange={(value) => update("relevanceScore", Number(value))} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Metadata</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Info label="Journal" value={paper.journal || "Not recorded"} />
            <Info label="DOI" value={paper.doi || "Not recorded"} />
            <Info label="Citations" value={String(paper.citationCount || 0)} />
            <Info label="Keywords" value={paper.keywords || "Not recorded"} />
            <Info label="Source" value={paper.source || "manual"} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Summary Notes</CardTitle></CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          <TextArea label="Abstract" value={form?.abstract ?? ""} onChange={(value) => update("abstract", value)} />
          <TextArea label="Main Idea" value={form?.mainIdea ?? ""} onChange={(value) => update("mainIdea", value)} />
          <TextArea label="Why Relevant" value={form?.whyRelevant ?? ""} onChange={(value) => update("whyRelevant", value)} />
          <TextArea label="Methods / Data" value={form?.methodsData ?? ""} onChange={(value) => update("methodsData", value)} />
          <TextArea label="What to Mention in Email" value={form?.emailMention ?? ""} onChange={(value) => update("emailMention", value)} />
          <TextArea label="Possible Research Gap" value={form?.researchGap ?? ""} onChange={(value) => update("researchGap", value)} />
          <TextArea label="Reading Notes" value={form?.userNotes ?? ""} onChange={(value) => update("userNotes", value)} className="md:col-span-2" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Linked Professors</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {paper.professors?.length ? (
            paper.professors.map((professor) => (
              <Link
                key={professor.id}
                to={`/professors/${professor.id}`}
                className="rounded-md border border-cyan-400/20 bg-cyan-400/10 px-2.5 py-1 text-sm text-cyan-200 hover:border-cyan-300/50"
              >
                {professor.fullName}
              </Link>
            ))
          ) : (
            <span className="text-sm text-text-secondary">No professors linked.</span>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function publicationToInput(paper: Publication): PublicationInput {
  return {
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
    relevanceScore: paper.relevanceScore,
    readStatus: paper.readStatus || "To read",
    useInEmail: paper.useInEmail,
    userNotes: paper.userNotes,
    mainIdea: paper.mainIdea,
    whyRelevant: paper.whyRelevant,
    methodsData: paper.methodsData,
    emailMention: paper.emailMention,
    researchGap: paper.researchGap,
    professorIds: paper.professors?.map((professor) => professor.id) ?? [],
  };
}

function Field({ label, value, type = "text", onChange }: { label: string; value: string; type?: string; onChange: (value: string) => void }) {
  return (
    <label>
      <span className="mb-1 block text-xs font-medium text-text-secondary">{label}</span>
      <Input type={type} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function TextArea({ label, value, onChange, className = "" }: { label: string; value: string; onChange: (value: string) => void; className?: string }) {
  return (
    <label className={className}>
      <span className="mb-1 block text-xs font-medium text-text-secondary">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-28 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text-primary outline-none transition focus:border-accent-blue"
      />
    </label>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="rounded-md border border-border bg-slate-950/30 p-3"><div className="text-xs text-text-secondary">{label}</div><div className="mt-1 break-all text-sm text-text-primary">{value}</div></div>;
}
