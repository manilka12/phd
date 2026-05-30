import * as React from "react";
import { Link, useParams } from "react-router-dom";
import { BookOpen, ExternalLink, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FitScoreBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { ApplicationFolder, DocumentVersion, Lab, Professor, Program, Scholarship } from "@/lib/types";

export function ProgramDetailPage() {
  const { id = "" } = useParams();
  const [program, setProgram] = React.useState<Program | null>(null);
  const [folders, setFolders] = React.useState<ApplicationFolder[]>([]);
  const [professors, setProfessors] = React.useState<Professor[]>([]);
  const [labs, setLabs] = React.useState<Lab[]>([]);
  const [scholarships, setScholarships] = React.useState<Scholarship[]>([]);
  const [documents, setDocuments] = React.useState<DocumentVersion[]>([]);

  React.useEffect(() => {
    async function load() {
      const [programs, allFolders, allProfessors, allLabs, allScholarships, allDocuments] = await Promise.all([
        api.listPrograms(), api.listApplicationFolders(), api.listProfessors(), api.listLabs(), api.listScholarships(), api.listDocuments(),
      ]);
      const current = programs.find((item) => item.id === id) ?? null;
      setProgram(current);
      setFolders(allFolders.filter((item) => item.programId === id));
      setProfessors(allProfessors.filter((item) => item.universityId === current?.universityId));
      setLabs(allLabs.filter((item) => item.universityId === current?.universityId));
      setScholarships(allScholarships.filter((item) => item.programId === id || item.universityId === current?.universityId));
      setDocuments(allDocuments.filter((item) => item.programId === id));
    }
    void load();
  }, [id]);

  if (!program) {
    return <div className="p-6 text-sm text-text-secondary">Loading program...</div>;
  }

  return (
    <div className="space-y-5 p-5">
      <div className="rounded-lg border border-border bg-surface p-5">
        <Link to="/programs" className="mb-3 inline-flex text-xs text-text-secondary hover:text-accent-blue">Programs</Link>
        <div className="flex flex-wrap items-start gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-lg border border-border bg-slate-950/40"><BookOpen className="h-9 w-9 text-accent-purple" /></div>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-semibold text-text-primary">{program.programName}</h1>
            <div className="mt-1 text-sm text-text-secondary">{program.degreeLevel || "Degree unknown"} · <Link to={`/universities/${program.universityId}`} className="text-accent-blue hover:underline">{program.universityName}</Link></div>
            <div className="mt-3 flex flex-wrap gap-2"><StatusBadge value={program.status} /><Badge tone="blue">{program.applicationStyle || "Unknown style"}</Badge><Badge tone="orange">Deadline {formatDate(program.deadline)}</Badge></div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="Overview">
        <TabsList>{["Overview", "Applications", "Professors", "Labs", "Scholarships", "Documents", "Links", "Notes"].map((tab) => <TabsTrigger key={tab} value={tab}>{tab}</TabsTrigger>)}</TabsList>
        <TabsContent value="Overview"><Overview program={program} /></TabsContent>
        <TabsContent value="Applications"><Folders rows={folders} /></TabsContent>
        <TabsContent value="Professors"><Simple rows={professors.map((item) => ({ id: item.id, title: item.fullName, meta: item.researchInterests, href: `/professors/${item.id}` }))} empty="No related professors found." /></TabsContent>
        <TabsContent value="Labs"><Simple rows={labs.map((item) => ({ id: item.id, title: item.labName, meta: item.researchAreas, href: `/labs/${item.id}` }))} empty="No related labs found." /></TabsContent>
        <TabsContent value="Scholarships"><Simple rows={scholarships.map((item) => ({ id: item.id, title: item.scholarshipName, meta: `${item.status || "Saved"} · ${formatDate(item.deadline)}` }))} empty="No scholarships linked." /></TabsContent>
        <TabsContent value="Documents"><ProgramDocuments rows={documents} /></TabsContent>
        <TabsContent value="Links"><Links program={program} /></TabsContent>
        <TabsContent value="Notes"><Card><CardContent className="pt-4 text-sm text-text-secondary">{program.notes || "No notes saved."}</CardContent></Card></TabsContent>
      </Tabs>
    </div>
  );
}

function Overview({ program }: { program: Program }) {
  const rows = [
    ["Intake", program.intake || "Unknown"], ["Supervisor required", program.supervisorRequired ? "Yes" : "No / unknown"], ["IELTS", program.ieltsRequirement || "Not recorded"], ["GRE", program.greRequirement || "Not recorded"], ["Requirements", program.requirements || "Not recorded"],
  ];
  return <Card><CardContent className="space-y-3 pt-4">{rows.map(([label, value]) => <div key={label} className="flex justify-between gap-4 border-b border-border pb-2 text-sm"><span className="text-text-secondary">{label}</span><span className="text-right text-text-primary">{value}</span></div>)}</CardContent></Card>;
}

function Folders({ rows }: { rows: ApplicationFolder[] }) {
  return <Card><CardContent className="pt-4"><Table><TableHeader><TableRow><TableHead>Application</TableHead><TableHead>Professor</TableHead><TableHead>Status</TableHead><TableHead>Fit</TableHead></TableRow></TableHeader><TableBody>{rows.map((row) => <TableRow key={row.id}><TableCell><Link to={`/applications/${row.id}`} className="font-medium text-text-primary hover:text-accent-blue">{row.title || row.programmeName || row.universityName}</Link></TableCell><TableCell>{row.primaryProfessorName || "Not linked"}</TableCell><TableCell><StatusBadge value={row.status} /></TableCell><TableCell><FitScoreBadge value={row.fitScore} /></TableCell></TableRow>)}</TableBody></Table>{!rows.length ? <Empty text="No applications linked." /> : null}</CardContent></Card>;
}

function Simple({ rows, empty }: { rows: { id: string; title: string; meta: string; href?: string }[]; empty: string }) {
  return <Card><CardContent className="space-y-3 pt-4">{rows.length ? rows.map((row) => row.href ? <Link key={row.id} to={row.href} className="block rounded-md border border-border bg-slate-950/30 p-3 transition hover:border-accent-blue"><div className="text-sm font-medium text-text-primary">{row.title}</div><div className="mt-1 text-xs text-text-secondary">{row.meta}</div></Link> : <div key={row.id} className="rounded-md border border-border bg-slate-950/30 p-3"><div className="text-sm font-medium text-text-primary">{row.title}</div><div className="mt-1 text-xs text-text-secondary">{row.meta}</div></div>) : <Empty text={empty} />}</CardContent></Card>;
}

function ProgramDocuments({ rows }: { rows: DocumentVersion[] }) {
  const groups = ["CV", "SOP", "Research Proposal", "Other"];
  const grouped = groups.map((type) => ({ type, docs: rows.filter((row) => type === "Other" ? !["CV", "SOP", "Research Proposal"].includes(row.documentType) : row.documentType === type) }));
  return (
    <Card>
      <CardHeader><CardTitle>Program-bound document versions</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        {rows.length ? grouped.map((group) => group.docs.length ? (
          <div key={group.type}>
            <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-text-secondary">{group.type}</div>
            <div className="space-y-2">
              {group.docs.map((document) => (
                <button key={document.id} type="button" onClick={() => document.filePath && void api.openPath(document.filePath)} className="flex w-full items-center gap-3 rounded-md border border-border bg-slate-950/30 p-3 text-left transition hover:border-accent-blue">
                  <FileText className="h-4 w-4 text-accent-blue" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-text-primary">{document.baseTitle} {document.versionName}</div>
                    <div className="mt-1 truncate text-xs text-text-secondary">{document.status} · {formatDate(document.updatedAt)} · {document.filePath || "No file path"}</div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-text-secondary" />
                </button>
              ))}
            </div>
          </div>
        ) : null) : <Empty text="No CV, SOP, proposal, or other document versions are linked to this program yet." />}
      </CardContent>
    </Card>
  );
}

function Links({ program }: { program: Program }) {
  const links = [["Official", program.officialUrl], ["Application", program.applicationUrl], ["Funding", program.fundingUrl]].filter(([, url]) => Boolean(url));
  return <Card><CardHeader><CardTitle>Program links</CardTitle></CardHeader><CardContent className="space-y-2">{links.length ? links.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-md border border-border bg-slate-950/30 p-3 text-sm text-accent-blue hover:underline"><span>{label}</span><ExternalLink className="h-4 w-4" /></a>) : <Empty text="No links saved." />}</CardContent></Card>;
}

function Empty({ text }: { text: string }) { return <div className="rounded-md border border-border bg-slate-950/30 p-4 text-sm text-text-secondary">{text}</div>; }
