import { ArrowUpRight, Mail, University } from "lucide-react";
import { Link } from "react-router-dom";
import { EmailBadge } from "@/components/shared/EmailBadge";
import { FitScoreBadge, StatusBadge } from "@/components/shared/StatusBadge";
import type { Professor } from "@/lib/types";

type ProfessorHoverCardProps = {
  professor?: Partial<Professor> | null;
  unreadCount?: number;
};

function initials(name?: string) {
  return (
    (name || "?")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?"
  );
}

function imageSrc(path?: string) {
  const value = (path ?? "").trim();
  if (!value) return "";
  if (/^(https?:|data:|file:)/i.test(value)) return value;
  return `file://${value.replace(/\\/g, "/")}`;
}

export function ProfessorHoverCard({ professor, unreadCount = 0 }: ProfessorHoverCardProps) {
  const photo = imageSrc(professor?.profilePhotoPath || professor?.profilePhotoUrl);

  return (
    <div className="w-80 rounded-xl border border-slate-700 bg-slate-950 p-4 shadow-2xl">
      <div className="flex gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-purple-400/30 bg-gradient-to-br from-purple-500/40 to-sky-500/40 text-sm font-semibold text-white">
          {photo ? <img src={photo} alt="" className="h-full w-full object-cover" /> : initials(professor?.fullName)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-slate-50">{professor?.fullName || "No professor"}</div>
          <div className="mt-0.5 truncate text-xs text-slate-400">
            {[professor?.title, professor?.universityName].filter(Boolean).join(" - ") || "Academic profile"}
          </div>
          {professor?.universityName ? (
            <div className="mt-2 flex items-center gap-1 text-xs text-slate-400">
              <University className="h-3 w-3 text-sky-300" />
              <span className="truncate">{professor.universityName}</span>
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-400">
        {professor?.researchInterests || professor?.biography || "Research interests are not recorded yet."}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {typeof professor?.fitScore === "number" ? <FitScoreBadge value={professor.fitScore} /> : null}
        {professor?.outreachStatus ? <StatusBadge value={professor.outreachStatus} /> : null}
        <EmailBadge count={unreadCount} />
      </div>

      {professor?.email ? (
        <div className="mt-3 flex items-center gap-1.5 truncate font-mono text-xs text-slate-300">
          <Mail className="h-3 w-3 text-sky-300" />
          {professor.email}
        </div>
      ) : null}

      {professor?.id ? (
        <Link to={`/professors/${professor.id}`} className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-sky-300 hover:text-sky-200">
          Full Profile <ArrowUpRight className="h-3 w-3" />
        </Link>
      ) : null}
    </div>
  );
}
