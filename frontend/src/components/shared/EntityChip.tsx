import { Link } from "react-router-dom";
import { BookOpen, FileText, FlaskConical, FolderKanban, GraduationCap, Landmark, Mail, Search, UserRoundSearch } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type EntityChipType = "folder" | "university" | "professor" | "program" | "lab" | "scholarship" | "paper" | "document" | "email" | "search";

type EntityChipProps = {
  type: EntityChipType;
  id?: string;
  label?: string;
  unverified?: boolean;
  mutedLabel?: string;
  className?: string;
};

const icons: Record<EntityChipType, LucideIcon> = {
  folder: FolderKanban,
  university: GraduationCap,
  professor: UserRoundSearch,
  program: BookOpen,
  lab: FlaskConical,
  scholarship: Landmark,
  paper: BookOpen,
  document: FileText,
  email: Mail,
  search: Search,
};

const paths: Partial<Record<EntityChipType, string>> = {
  folder: "/applications",
  university: "/universities",
  professor: "/professors",
  program: "/programs",
  lab: "/labs",
  scholarship: "/scholarships",
  paper: "/papers",
  document: "/documents",
  email: "/emails/threads",
};

export function EntityChip({ type, id, label, unverified, mutedLabel = "Not linked", className }: EntityChipProps) {
  const Icon = icons[type];
  const content = (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/60 px-2 py-1 text-xs text-slate-300 transition",
        id && label ? "hover:border-sky-400/50 hover:text-sky-300" : "border-slate-800 bg-slate-900/50 text-slate-500",
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span className="truncate">{label || mutedLabel}</span>
      {unverified ? <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" title="Unverified" /> : null}
    </span>
  );

  const basePath = paths[type];
  if (!id || !label || !basePath) {
    return content;
  }
  return <Link to={`${basePath}/${id}`}>{content}</Link>;
}
