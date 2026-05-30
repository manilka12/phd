import * as React from "react";
import { Link } from "react-router-dom";
import { Camera, ExternalLink, FlaskConical, GraduationCap, Link as LinkIcon, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FitScoreBadge, PriorityBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { formatDate } from "@/lib/utils";
import type { ApplicationFolder, Lab, Professor, Program, University } from "@/lib/types";
import { imageSrc, initials } from "./helpers";

export function Metric({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: React.ReactNode }) {
  return <Card><CardContent className="flex items-center gap-3 pt-4"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-blue/10 text-accent-blue"><Icon className="h-5 w-5" /></div><div><div className="text-xs text-text-secondary">{label}</div><div className="mt-1 text-2xl font-semibold text-text-primary">{value}</div></div></CardContent></Card>;
}

export function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return <Card><CardHeader className="flex-row items-center justify-between gap-3"><CardTitle>{title}</CardTitle>{action}</CardHeader><CardContent>{children}</CardContent></Card>;
}

export function ProfessorCard({ professor }: { professor: Professor }) {
  const photo = imageSrc(professor.profilePhotoUrl || professor.profilePhotoPath);
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [photo]);
  return <Link to={`/professors/${professor.id}`} className="group rounded-lg border border-border bg-slate-950/30 p-4 transition hover:border-accent-blue"><div className="flex gap-3"><div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-slate-900">{photo && !failed ? <img src={photo} alt={professor.fullName} className="h-full w-full object-cover" onError={() => setFailed(true)} /> : <span className="text-sm font-semibold text-accent-cyan">{initials(professor.fullName)}</span>}</div><div className="min-w-0 flex-1"><div className="truncate font-medium text-text-primary group-hover:text-accent-blue">{professor.fullName}</div><div className="mt-1 truncate text-xs text-text-secondary">{professor.title || "Title unknown"}</div><div className="mt-2 line-clamp-2 text-xs text-text-secondary">{professor.researchInterests || "Research interests not recorded"}</div><div className="mt-3 flex flex-wrap gap-2"><StatusBadge value={professor.supervisionStatus || "Supervision unknown"} /><FitScoreBadge value={professor.fitScore} /></div></div></div></Link>;
}

export function ProgramCard({ program }: { program: Program }) {
  return <Link to={`/programs/${program.id}`} className="rounded-lg border border-border bg-slate-950/30 p-4 transition hover:border-accent-blue"><div className="flex items-start gap-3"><GraduationCap className="mt-0.5 h-5 w-5 text-accent-cyan" /><div className="min-w-0"><div className="font-medium text-text-primary">{program.programName}</div><div className="mt-1 text-xs text-text-secondary">{[program.degreeLevel, program.applicationStyle, formatDate(program.deadline)].filter(Boolean).join(" · ")}</div><p className="mt-2 line-clamp-2 text-xs text-text-secondary">{program.requirements || program.notes || "No technical details saved yet."}</p></div></div></Link>;
}

export function LabCard({ lab }: { lab: Lab }) {
  return <Link to={`/labs/${lab.id}`} className="rounded-lg border border-border bg-slate-950/30 p-4 transition hover:border-accent-blue"><div className="flex items-start gap-3"><FlaskConical className="mt-0.5 h-5 w-5 text-accent-cyan" /><div className="min-w-0"><div className="font-medium text-text-primary">{lab.labName}</div><div className="mt-1 text-xs text-text-secondary">{lab.directorName || "Director not recorded"}</div><p className="mt-2 line-clamp-2 text-xs text-text-secondary">{lab.researchAreas || lab.currentProjects || "No lab details saved yet."}</p></div></div></Link>;
}

export function FolderRow({ folder }: { folder: ApplicationFolder }) {
  return <Link to={`/applications/${folder.id}`} className="block rounded-lg border border-border bg-slate-950/30 p-4 transition hover:border-accent-blue"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="font-medium text-text-primary">{folder.title || folder.programmeName || folder.programName || folder.universityName}</div><div className="mt-1 text-xs text-text-secondary">{[folder.programmeName || folder.programName, folder.primaryProfessorName, folder.researchTopic].filter(Boolean).join(" · ") || "No application details yet"}</div></div><div className="flex flex-wrap gap-2"><StatusBadge value={folder.status} /><PriorityBadge value={folder.priority} /><FitScoreBadge value={folder.fitScore} /></div></div><div className="mt-3 text-xs text-text-secondary">Next: {folder.nextAction || "Review next best action"}</div></Link>;
}

export function LocationCard({ university }: { university: University }) {
  const rows = [
    ["Country", university.countryName || "Unknown"],
    ["State / Province", university.state || "Not recorded"],
    ["City", university.city || "Not recorded"],
  ];
  return <Card><CardHeader><CardTitle className="flex items-center gap-2"><MapPin className="h-4 w-4 text-accent-cyan" />Location</CardTitle></CardHeader><CardContent className="space-y-2">{rows.map(([label, value]) => <div key={label} className="flex items-center justify-between gap-3 border-b border-border pb-2 text-sm last:border-b-0 last:pb-0"><span className="text-text-secondary">{label}</span><span className="truncate text-text-primary">{value}</span></div>)}</CardContent></Card>;
}

export function LinksCard({ university }: { university: University }) {
  const links = [
    ["Official website", university.officialUrl],
    ["Graduate research", university.graduateResearchUrl],
    ["Scholarships", university.scholarshipUrl],
    ["Application portal", university.applicationPortalUrl],
  ].filter(([, url]) => Boolean(url));
  return <Card><CardHeader><CardTitle>Official links</CardTitle></CardHeader><CardContent className="space-y-2">{links.length ? links.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-md border border-border bg-slate-950/30 p-3 text-sm text-accent-blue hover:underline"><span className="flex items-center gap-2"><LinkIcon className="h-4 w-4" />{label}</span><ExternalLink className="h-4 w-4" /></a>) : <Empty text="No links saved." />}</CardContent></Card>;
}

export function InfoCard({ title, rows, empty }: { title: string; rows: { title: string; meta: string }[]; empty: string }) {
  return <Card><CardHeader><CardTitle>{title}</CardTitle></CardHeader><CardContent className="space-y-2">{rows.length ? rows.map((row) => <div key={`${row.title}-${row.meta}`} className="rounded-md border border-border bg-slate-950/30 p-3"><div className="text-sm font-medium text-text-primary">{row.title}</div><div className="mt-1 text-xs text-text-secondary">{row.meta}</div></div>) : <Empty text={empty} />}</CardContent></Card>;
}

export function Empty({ text }: { text: string }) {
  return <div className="rounded-md border border-border bg-slate-950/30 p-4 text-sm text-text-secondary">{text}</div>;
}

export function ImageField({ label, value, onChange, onPick }: { label: string; value: string; onChange: (value: string) => void; onPick: () => void }) {
  return <label><span className="mb-1 block text-xs font-medium text-text-secondary">{label}</span><div className="flex gap-2"><Input value={value} onChange={(event) => onChange(event.target.value)} placeholder="URL or local file path" /><Button type="button" variant="secondary" onClick={onPick}><Camera className="h-4 w-4" /> Upload</Button></div></label>;
}
