import * as React from "react";
import { Link, useParams } from "react-router-dom";
import { FlaskConical } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/api";
import type { ApplicationFolder, Lab, Professor } from "@/lib/types";

export function LabDetailPage() {
  const { id = "" } = useParams();
  const [lab, setLab] = React.useState<Lab | null>(null);
  const [professors, setProfessors] = React.useState<Professor[]>([]);
  const [folders, setFolders] = React.useState<ApplicationFolder[]>([]);

  React.useEffect(() => {
    async function load() {
      const [labs, allProfessors, allFolders] = await Promise.all([api.listLabs(), api.listProfessors(), api.listApplicationFolders()]);
      const current = labs.find((item) => item.id === id) ?? null;
      setLab(current);
      setProfessors(allProfessors.filter((item) => item.universityId === current?.universityId));
      setFolders(allFolders.filter((item) => item.labId === id || item.universityId === current?.universityId));
    }
    void load();
  }, [id]);

  if (!lab) {
    return <div className="p-6 text-sm text-text-secondary">Loading lab...</div>;
  }

  return (
    <div className="space-y-5 p-5">
      <div className="rounded-lg border border-border bg-surface p-5">
        <Link to="/labs" className="mb-3 inline-flex text-xs text-text-secondary hover:text-accent-blue">Labs</Link>
        <div className="flex flex-wrap items-start gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-lg border border-border bg-slate-950/40"><FlaskConical className="h-9 w-9 text-accent-cyan" /></div>
          <div>
            <h1 className="text-2xl font-semibold text-text-primary">{lab.labName}</h1>
            <div className="mt-1 text-sm text-text-secondary"><Link to={`/universities/${lab.universityId}`} className="text-accent-blue hover:underline">{lab.universityName}</Link> · {lab.departmentName || "Department unknown"}</div>
          </div>
        </div>
      </div>
      <Tabs defaultValue="Overview">
        <TabsList>{["Overview", "Professors", "Applications", "Notes"].map((tab) => <TabsTrigger key={tab} value={tab}>{tab}</TabsTrigger>)}</TabsList>
        <TabsContent value="Overview"><Card><CardContent className="space-y-3 pt-4 text-sm text-text-secondary"><Info label="Research areas" value={lab.researchAreas} /><Info label="Director" value={lab.directorName || "Not linked"} /><Info label="Members" value={lab.members} /><Info label="Projects" value={lab.currentProjects} /><Info label="Funding" value={lab.fundingNotes} /></CardContent></Card></TabsContent>
        <TabsContent value="Professors"><List rows={professors.map((item) => ({ id: item.id, title: item.fullName, meta: item.researchInterests, href: `/professors/${item.id}` }))} empty="No professors linked." /></TabsContent>
        <TabsContent value="Applications"><List rows={folders.map((item) => ({ id: item.id, title: item.title || item.programmeName || item.universityName, meta: item.status, href: `/applications/${item.id}` }))} empty="No applications linked." /></TabsContent>
        <TabsContent value="Notes"><Card><CardContent className="pt-4 text-sm text-text-secondary">{lab.notes || "No notes saved."}</CardContent></Card></TabsContent>
      </Tabs>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between gap-4 border-b border-border pb-2"><span>{label}</span><span className="text-right text-text-primary">{value || "Not recorded"}</span></div>;
}

function List({ rows, empty }: { rows: { id: string; title: string; meta: string; href?: string }[]; empty: string }) {
  return <Card><CardContent className="space-y-3 pt-4">{rows.length ? rows.map((row) => <Link key={row.id} to={row.href || "#"} className="block rounded-md border border-border bg-slate-950/30 p-3 transition hover:border-accent-blue"><div className="text-sm font-medium text-text-primary">{row.title}</div><div className="mt-1 text-xs text-text-secondary">{row.meta}</div></Link>) : <div className="rounded-md border border-border bg-slate-950/30 p-4 text-sm text-text-secondary">{empty}</div>}</CardContent></Card>;
}
