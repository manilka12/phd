import * as React from "react";
import { Link, useParams } from "react-router-dom";
import {
  BookOpen,
  CheckCircle2,
  Clipboard,
  Copy,
  ExternalLink,
  FileArchive,
  FileText,
  Save,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { Panel } from "@/components/shared/Panel";
import { useChatGPTProfileGate } from "@/components/shared/ChatGPTProfileGate";
import { PaperBasicsForm } from "@/components/shared/PaperBasicsForm";
import { stripPublicationHtml } from "@/components/shared/PublicationDoiAutofill";
import { FitScoreBadge } from "@/components/shared/StatusBadge";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Professor, Publication, PublicationInput } from "@/lib/types";

export function PaperDetailPage() {
  const { id = "" } = useParams();
  const [paper, setPaper] = React.useState<Publication | null>(null);
  const [form, setForm] = React.useState<PublicationInput | null>(null);
  const [professors, setProfessors] = React.useState<Professor[]>([]);
  const [saving, setSaving] = React.useState(false);
  const [busyAction, setBusyAction] = React.useState("");
  const [notice, setNotice] = React.useState("");
  const [prompt, setPrompt] = React.useState("");
  const [extraInstructions, setExtraInstructions] = React.useState("");
  const [aiJson, setAiJson] = React.useState("");
  const { ensureChatGPTProfile, profileDialog } = useChatGPTProfileGate();

  const refresh = React.useCallback(async () => {
    if (!id) {
      return;
    }
    const next = await api.getPublication(id);
    if (next) {
      const cleaned = cleanPaper(next);
      setPaper(cleaned);
      setForm(publicationToInput(cleaned));
    }
  }, [id]);

  React.useEffect(() => {
    void refresh();
    void api.listProfessors().then(setProfessors);
  }, [refresh]);

  if (!paper || !form) {
    return <div className="p-6 text-sm text-text-secondary">Paper not found.</div>;
  }

  const currentForm = form;
  const displayTitle = stripPublicationHtml(currentForm.title || paper.title);
  const displayAuthors = stripPublicationHtml(currentForm.authors || paper.authors);
  const displayJournal = stripPublicationHtml(currentForm.journal || paper.journal);
  const linkedProfessors = paper.professors ?? [];
  const keywords = splitKeywords(currentForm.keywords);

  function updateField<K extends keyof PublicationInput>(key: K, value: PublicationInput[K]) {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  }

  async function savePaper(nextForm?: PublicationInput) {
    const payload = nextForm ?? currentForm;
    setSaving(true);
    try {
      const updated = await api.updatePublication(id, payload);
      const cleaned = cleanPaper(updated);
      setPaper(cleaned);
      setForm(publicationToInput(cleaned));
      setNotice("Paper saved.");
    } finally {
      setSaving(false);
    }
  }

  async function runAction(action: string, fn: () => Promise<void>) {
    setBusyAction(action);
    setNotice("");
    try {
      await fn();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : String(error));
    } finally {
      setBusyAction("");
    }
  }

  async function buildPrompt() {
    const result = await api.buildPaperAIPrompt({
      publicationId: id,
      extraInstructions,
    });
    setPrompt(result.prompt);
    return result;
  }

  async function copyPrompt() {
    await runAction("copy-prompt", async () => {
      const nextPrompt = await buildPrompt();
      await api.copyEmailPromptToClipboard(nextPrompt.prompt);
      setNotice("Prompt copied. Paste it in ChatGPT, then return here to copy the PDF if needed.");
    });
  }

  async function copyPDF() {
    await runAction("copy-pdf", async () => {
      const result = await api.copyPublicationPDFToClipboard(id);
      setNotice(result.message || "Paper PDF copied. Go to ChatGPT and paste using Ctrl+V.");
    });
  }

  async function openChatGPT() {
    await runAction("open-chatgpt", async () => {
      const canOpen = await ensureChatGPTProfile();
      if (!canOpen) {
        return;
      }
      const nextPrompt = await buildPrompt();
      if (nextPrompt.encodedLength > 6000) {
        await api.copyEmailPromptToClipboard(nextPrompt.prompt);
        await api.openChatGPTWithPrompt("");
        setNotice("ChatGPT is opening. Prompt was too large to preload, so it was copied instead. Paste it first, then return here to copy the PDF.");
        return;
      }
      let pdfNotice = "";
      if (currentForm.pdfFilePath) {
        const result = await api.copyPublicationPDFToClipboard(id);
        pdfNotice = result.message || "Paper PDF copied.";
      }
      const result = await api.openChatGPTWithPrompt(nextPrompt.prompt);
      setNotice(`${result.message || "ChatGPT is opening with the prompt loaded."}${currentForm.pdfFilePath ? ` ${pdfNotice} After ChatGPT opens, paste the PDF using Ctrl+V.` : ""}`);
    });
  }

  async function validateAndFill() {
    await runAction("validate-json", async () => {
      const result = await api.validateAIPaperJSON(aiJson);
      const nextForm = mergePaperAI(currentForm, result.paper);
      setForm(nextForm);
      if (result.sources.length) {
        await api.savePublicationSourceRecords(id, result.sources);
      }
      setNotice(result.sources.length ? "AI JSON applied and source evidence saved. Review and save the paper." : "AI JSON applied. Review and save the paper.");
    });
  }

  async function copyDoi() {
    if (currentForm.doi) {
      await navigator.clipboard?.writeText(currentForm.doi);
      setNotice("DOI copied.");
    }
  }

  return (
    <div className="min-h-full bg-[#020617]">
      {profileDialog}
      <section className="overflow-hidden border-b border-border bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.16),transparent_34%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.09),transparent_28%),linear-gradient(135deg,rgba(15,23,42,0.98),rgba(2,6,23,0.98))]">
        <div className="mx-auto max-w-[1500px] px-5 py-7">
          <Link to="/papers" className="mb-4 inline-flex text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300/75 hover:text-cyan-200">
            Papers / Research brief
          </Link>
          <div className="grid gap-5 2xl:grid-cols-[minmax(0,1fr)_auto]">
            <div className="min-w-0">
              <div className="mb-4 flex flex-wrap gap-2">
                <Badge tone="cyan">{currentForm.readStatus || "To read"}</Badge>
                <FitScoreBadge value={currentForm.relevanceScore ?? 0} />
                {displayJournal ? <Badge tone="blue">{displayJournal}</Badge> : null}
              </div>
              <h1 className="max-w-6xl break-words text-3xl font-semibold leading-tight text-text-primary md:text-4xl">
                {displayTitle || "Untitled paper"}
              </h1>
              <p className="mt-4 max-w-4xl text-sm leading-6 text-text-secondary">
                {displayAuthors || "Unknown authors"}{currentForm.year ? ` · ${currentForm.year}` : ""}
              </p>
            </div>
            <div className="flex flex-wrap content-start gap-2 2xl:justify-end">
              {currentForm.doi ? (
                <Button variant="secondary" onClick={() => void copyDoi()}>
                  <Copy className="h-4 w-4" />
                  Copy DOI
                </Button>
              ) : null}
              {currentForm.doi ? (
                <a href={`https://doi.org/${currentForm.doi}`} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-border bg-surface-soft px-3 text-sm font-medium text-text-primary hover:border-slate-600 hover:bg-slate-800">
                  DOI <ExternalLink className="h-4 w-4" />
                </a>
              ) : null}
              {currentForm.url ? (
                <a href={currentForm.url} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-accent-blue px-3 text-sm font-medium text-slate-950 hover:bg-sky-300">
                  Open source <ExternalLink className="h-4 w-4" />
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto grid max-w-[1500px] gap-6 px-5 py-6 2xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="mx-auto w-full max-w-[940px] space-y-6">
          {notice ? (
            <div className="flex items-start gap-2 rounded-xl border border-sky-400/30 bg-sky-400/10 p-3 text-sm text-sky-100">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{notice}</span>
            </div>
          ) : null}

          <section className="rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.055] p-4 shadow-[0_0_50px_rgba(34,211,238,0.08)]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                  <Sparkles className="h-4 w-4 text-accent-cyan" />
                  AI paper analysis
                </div>
                <p className="mt-1 max-w-2xl text-sm text-text-secondary">
                  Use the current paper fields and attached PDF to generate structured JSON, then paste the response back into this page.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => void openChatGPT()} disabled={busyAction === "open-chatgpt"}>
                  <ExternalLink className="h-4 w-4" />
                  Open ChatGPT
                </Button>
                <Button variant="secondary" onClick={() => void copyPrompt()} disabled={busyAction === "copy-prompt"}>
                  <Clipboard className="h-4 w-4" />
                  Copy prompt
                </Button>
                <Button variant="secondary" onClick={() => void copyPDF()} disabled={!currentForm.pdfFilePath || busyAction === "copy-pdf"}>
                  <FileArchive className="h-4 w-4" />
                  Copy PDF
                </Button>
              </div>
            </div>
            <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <label>
                <span className="mb-1 block text-xs font-medium text-text-secondary">Extra instructions</span>
                <Textarea value={extraInstructions} onChange={(event) => setExtraInstructions(event.target.value)} className="min-h-28" placeholder="Optional focus, research angle, or scholarship/programme detail" />
              </label>
              <label>
                <span className="mb-1 block text-xs font-medium text-text-secondary">Paste ChatGPT JSON</span>
                <Textarea value={aiJson} onChange={(event) => setAiJson(event.target.value)} placeholder='{"abstract":"","mainIdea":"","whyRelevant":"","sources":[]}' className="min-h-28 font-mono text-xs" />
              </label>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button variant="secondary" disabled={!aiJson.trim() || busyAction === "validate-json"} onClick={() => void validateAndFill()}>
                <Sparkles className="h-4 w-4" />
                Validate & fill
              </Button>
              {prompt ? (
                <details className="min-w-0 flex-1 rounded-md border border-border bg-slate-950/40">
                  <summary className="cursor-pointer px-3 py-2 text-xs font-medium text-text-secondary">Generated prompt preview</summary>
                  <Textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} className="min-h-36 rounded-none border-x-0 border-b-0 font-mono text-xs" />
                </details>
              ) : null}
            </div>
          </section>

          <section className="overflow-hidden rounded-[2rem] border border-amber-400/15 bg-[#0b141e] shadow-2xl shadow-black/35">
            <div className="h-[2px] bg-gradient-to-r from-amber-400 via-amber-300/60 to-transparent" />
            <div className="px-5 py-6 md:px-10">
              <RulerHeader label="Research Summary" />
              <div className="mb-7 rounded-2xl border border-amber-400/10 bg-amber-400/[0.035] px-5 py-4">
                <h2 className="break-words text-2xl font-semibold leading-tight text-text-primary">{displayTitle || "Untitled paper"}</h2>
                <p className="mt-3 text-sm leading-6 text-text-secondary">
                  {displayAuthors || "Unknown authors"}{currentForm.year ? ` · ${currentForm.year}` : ""}{displayJournal ? ` · ${displayJournal}` : ""}
                </p>
              </div>

              <AcademicTextarea roman="I" label="Abstract" value={currentForm.abstract ?? ""} onChange={(value) => updateField("abstract", value)} placeholder="Summarize the abstract or paste the official abstract here." />
              <AcademicTextarea roman="II" label="Main idea" value={currentForm.mainIdea ?? ""} onChange={(value) => updateField("mainIdea", value)} placeholder="What is the paper mainly about?" />
              <AcademicTextarea roman="III" label="Why relevant" value={currentForm.whyRelevant ?? ""} onChange={(value) => updateField("whyRelevant", value)} placeholder="How does this support your application, supervisor fit, or SOP?" />
              <AcademicTextarea roman="IV" label="Methods & data" value={currentForm.methodsData ?? ""} onChange={(value) => updateField("methodsData", value)} placeholder="Methods, datasets, experiments, tools, samples, or analysis approach." />
              <AcademicTextarea roman="V" label="Research gap" value={currentForm.researchGap ?? ""} onChange={(value) => updateField("researchGap", value)} placeholder="Limitations, future work, or a possible research gap." />

              <section className="border-b border-white/[0.055] py-4">
                <SectionHeader roman="VI" label="Keywords" />
                <div className="border-l-2 border-transparent pl-7 transition-colors hover:border-amber-400/35">
                  <div className="mb-3 flex min-h-[32px] flex-wrap items-center gap-2">
                    {keywords.length ? keywords.map((tag) => (
                      <span key={tag} className="inline-flex items-center rounded-md border border-amber-400/25 bg-amber-400/10 px-2.5 py-1 font-mono text-[11px] text-amber-300">
                        {tag}
                      </span>
                    )) : <span className="text-sm italic text-white/25">No keywords yet.</span>}
                  </div>
                  <Textarea value={currentForm.keywords ?? ""} onChange={(event) => updateField("keywords", event.target.value)} className="min-h-20 border-amber-400/10 bg-slate-950/35 font-mono text-xs" placeholder="keyword one, keyword two, keyword three" />
                </div>
              </section>

              <section className="mt-6 rounded-2xl border border-amber-400/12 bg-amber-400/[0.055] p-5">
                <div className="mb-3 flex items-center gap-2">
                  <FileText className="h-3.5 w-3.5 text-amber-300/55" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-300/55">Personal notes</span>
                </div>
                <Textarea value={currentForm.userNotes ?? ""} onChange={(event) => updateField("userNotes", event.target.value)} className="min-h-28 border-amber-400/10 bg-slate-950/35 text-[14px] italic leading-7 text-amber-50/85" placeholder="Private reading notes, outreach angles, or SOP wording ideas." />
              </section>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/45 p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-500">Supervisor fit</p>
                <h2 className="mt-2 text-xl font-semibold text-text-primary">Linked professors</h2>
              </div>
              <Badge tone="cyan">{linkedProfessors.length}</Badge>
            </div>
            {linkedProfessors.length ? (
              <div className="grid gap-3 md:grid-cols-2">
                {linkedProfessors.map((professor) => (
                  <Link key={professor.id} to={`/professors/${professor.id}`} className="rounded-2xl border border-cyan-400/25 bg-cyan-400/[0.06] p-4 transition hover:border-cyan-300/50">
                    <div className="flex items-center gap-2 font-semibold text-cyan-100">
                      <UserRound className="h-4 w-4" />
                      {professor.fullName}
                    </div>
                    <p className="mt-1 text-sm text-text-secondary">{professor.universityName || "No university saved"}</p>
                    <p className="mt-3 text-sm leading-6 text-slate-300">Use this paper as evidence if the professor works in a matching research area.</p>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-slate-950/40 p-4 text-sm text-text-secondary">No professors linked. Open source metadata below to connect this paper to supervisors.</div>
            )}
          </section>

          <details className="rounded-2xl border border-slate-800 bg-slate-900/45">
            <summary className="flex cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left">
              <span>
                <span className="block text-sm font-semibold text-text-primary">Edit source metadata</span>
                <span className="mt-1 block text-xs text-text-secondary">Title, authors, DOI, URL, PDF, linked professors, and raw source fields.</span>
              </span>
              <span className="rounded-xl border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300">Collapsed</span>
            </summary>
            <div className="border-t border-border p-5">
              <PaperBasicsForm form={currentForm} setForm={setForm as React.Dispatch<React.SetStateAction<PublicationInput>>} professors={professors} />
            </div>
          </details>
        </div>

        <aside className="hidden 2xl:block">
          <div className="sticky top-5 space-y-4">
            <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 shadow-xl shadow-black/25">
              <Button className="w-full" disabled={!currentForm.title?.trim() || saving} onClick={() => void savePaper()}>
                <Save className="h-4 w-4" />
                {saving ? "Saving" : "Save paper"}
              </Button>
              <div className="mt-4 grid gap-3">
                <SidebarInfo label="Read status" value={currentForm.readStatus || "To read"} />
                <SidebarInfo label="Relevance score" value={`${currentForm.relevanceScore ?? 0} / 100`} warm />
                <SidebarInfo label="PDF" value={currentForm.pdfFilePath ? `Attached: ${fileName(currentForm.pdfFilePath)}` : "No PDF attached"} />
              </div>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 shadow-xl shadow-black/25">
              <h3 className="text-sm font-semibold text-text-primary">Source details</h3>
              <div className="mt-4 grid gap-3">
                <SidebarInfo label="Journal" value={displayJournal || "Not recorded"} />
                <SidebarInfo label="DOI" value={currentForm.doi || "Not recorded"} />
                <SidebarInfo label="Citations" value={String(currentForm.citationCount || 0)} />
                <SidebarInfo label="Source" value={currentForm.source || "manual"} />
              </div>
            </section>

            <section className="rounded-2xl border border-amber-400/12 bg-amber-400/[0.04] p-4 shadow-xl shadow-black/25">
              <h3 className="text-sm font-semibold text-text-primary">Quick save</h3>
              <p className="mt-2 text-xs leading-5 text-text-secondary">Summary fields save with the same backend publication update used by the old form.</p>
              <Button variant="secondary" className="mt-4 w-full" disabled={!currentForm.title?.trim() || saving} onClick={() => void savePaper()}>
                <Save className="h-4 w-4" />
                Save changes
              </Button>
            </section>
          </div>
        </aside>
      </main>

      <div className="sticky bottom-0 z-20 border-t border-border bg-slate-950/90 px-5 py-3 backdrop-blur 2xl:hidden">
        <div className="mx-auto flex max-w-[940px] items-center justify-between gap-3">
          <div className="min-w-0 text-xs text-text-secondary">
            {currentForm.readStatus || "To read"} · relevance {currentForm.relevanceScore ?? 0}/100
          </div>
          <Button disabled={!currentForm.title?.trim() || saving} onClick={() => void savePaper()}>
            <Save className="h-4 w-4" />
            {saving ? "Saving" : "Save"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function RulerHeader({ label }: { label: string }) {
  return (
    <div className="mb-6 flex items-center gap-4">
      <div className="h-px flex-1 bg-amber-400/20" />
      <span className="whitespace-nowrap font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-amber-300/55">
        {label}
      </span>
      <div className="h-px flex-1 bg-amber-400/20" />
    </div>
  );
}

function SectionHeader({ roman, label }: { roman: string; label: string }) {
  return (
    <header className="mb-2 flex items-baseline gap-3">
      <span className="min-w-6 font-serif text-[11px] text-amber-300/50">{roman}</span>
      <h3 className="m-0 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">{label}</h3>
    </header>
  );
}

function AcademicTextarea({
  roman,
  label,
  value,
  onChange,
  placeholder,
}: {
  roman: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <section className="border-b border-white/[0.055] py-4">
      <SectionHeader roman={roman} label={label} />
      <div className="border-l-2 border-transparent pl-7 transition-colors hover:border-amber-400/35 focus-within:border-amber-400/80">
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="min-h-[90px] w-full resize-y rounded-none border-0 bg-transparent p-0 text-[14px] leading-[1.9] text-slate-200 outline-none placeholder:text-white/22"
        />
      </div>
    </section>
  );
}

function SidebarInfo({ label, value, warm = false }: { label: string; value: string; warm?: boolean }) {
  return (
    <Panel className={cn("px-4 py-3", warm && "border-amber-400/15 bg-amber-400/[0.055]")}>
      <div className={cn("text-[11px] font-bold uppercase tracking-wide text-slate-500", warm && "text-amber-300/55")}>{label}</div>
      <div className="mt-1 break-words text-sm text-text-primary">{value}</div>
    </Panel>
  );
}

function cleanPaper(paper: Publication): Publication {
  return {
    ...paper,
    title: stripPublicationHtml(paper.title),
    abstract: stripPublicationHtml(paper.abstract),
    journal: stripPublicationHtml(paper.journal),
    authors: stripPublicationHtml(paper.authors),
  };
}

function publicationToInput(paper: Publication): PublicationInput {
  return {
    title: paper.title,
    abstract: paper.abstract,
    year: paper.year,
    journal: paper.journal,
    conference: paper.conference,
    publisher: paper.publisher,
    doi: paper.doi,
    url: paper.url,
    citationCount: paper.citationCount,
    authors: paper.authors,
    keywords: paper.keywords,
    source: paper.source,
    pdfFilePath: paper.pdfFilePath,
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

function mergePaperAI(current: PublicationInput, ai: PublicationInput): PublicationInput {
  const next: PublicationInput = { ...current };
  const applyString = (key: keyof PublicationInput) => {
    const value = ai[key];
    if (typeof value === "string" && value.trim()) {
      (next as Record<string, unknown>)[key] = stripPublicationHtml(value);
    }
  };
  ["title", "authors", "journal", "doi", "url", "abstract", "keywords", "readStatus", "mainIdea", "whyRelevant", "methodsData", "researchGap", "userNotes"].forEach((key) => applyString(key as keyof PublicationInput));
  if (ai.year && ai.year > 0) next.year = ai.year;
  if (typeof ai.relevanceScore === "number" && ai.relevanceScore > 0) next.relevanceScore = ai.relevanceScore;
  return next;
}

function splitKeywords(value?: string) {
  return (value ?? "")
    .split(/[,;|]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 18);
}

function fileName(path: string) {
  return path.split(/[\\/]/).filter(Boolean).pop() || path;
}
