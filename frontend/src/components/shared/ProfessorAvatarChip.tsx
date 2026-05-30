import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import * as React from "react";
import { ProfessorHoverCard } from "@/components/shared/ProfessorHoverCard";
import { FitScoreBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { cn } from "@/lib/utils";
import type { Professor } from "@/lib/types";

type Props = {
  professor?: Partial<Professor> | null;
  size?: "sm" | "md" | "lg";
  showName?: boolean;
  showStatus?: boolean;
  showEmail?: boolean;
  unreadCount?: number;
  className?: string;
};

const sizeClasses = {
  sm: "h-7 w-7 text-[10px]",
  md: "h-9 w-9 text-xs",
  lg: "h-14 w-14 text-lg",
};

function initials(name?: string) {
  return (name || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";
}

function imageSrc(path?: string) {
  const value = (path ?? "").trim();
  if (!value) return "";
  if (/^(https?:|data:|file:)/i.test(value)) return value;
  return `file://${value.replace(/\\/g, "/")}`;
}

export function ProfessorAvatarChip({ professor, size = "md", showName, showStatus, showEmail, unreadCount = 0, className }: Props) {
  const [hoverOpen, setHoverOpen] = React.useState(false);
  const [imageFailed, setImageFailed] = React.useState(false);
  const hoverTimer = React.useRef<number | null>(null);
  const photo = imageSrc(professor?.profilePhotoPath || professor?.profilePhotoUrl);

  React.useEffect(() => {
    setImageFailed(false);
  }, [photo]);

  function openHover() {
    if (hoverTimer.current) {
      window.clearTimeout(hoverTimer.current);
    }
    hoverTimer.current = window.setTimeout(() => setHoverOpen(true), 400);
  }

  function closeHover() {
    if (hoverTimer.current) {
      window.clearTimeout(hoverTimer.current);
    }
    setHoverOpen(false);
  }

  const avatar = (
    <span className={cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-purple-400/30 bg-gradient-to-br from-purple-500/40 to-sky-500/40 font-semibold text-white", sizeClasses[size])}>
      {photo && !imageFailed ? <img src={photo} alt="" className="h-full w-full object-cover" onError={() => setImageFailed(true)} /> : initials(professor?.fullName)}
      {unreadCount > 0 ? <span className="absolute -right-0.5 -top-0.5 rounded-full border border-slate-950 bg-sky-400 px-1 text-[9px] font-mono text-slate-950">{unreadCount}</span> : null}
    </span>
  );

  const body = showName ? (
    <span className="min-w-0">
      <span className="block truncate text-sm font-medium text-slate-100">{professor?.fullName || "No professor"}</span>
      {showEmail && professor?.email ? <span className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-400"><Mail className="h-3 w-3" />{professor.email}</span> : null}
      {showStatus ? (
        <span className="mt-1 flex flex-wrap items-center gap-1.5">
          {professor?.outreachStatus ? <StatusBadge value={professor.outreachStatus} /> : null}
          {typeof professor?.fitScore === "number" ? <FitScoreBadge value={professor.fitScore} /> : null}
        </span>
      ) : null}
    </span>
  ) : null;

  const content = <span className={cn("inline-flex max-w-full items-center gap-2", className)}>{avatar}{body}</span>;
  const linked = professor?.id ? <Link to={`/professors/${professor.id}`} className="max-w-full hover:opacity-90">{content}</Link> : content;

  return (
    <span className="relative inline-flex max-w-full" onMouseEnter={openHover} onMouseLeave={closeHover} onFocus={openHover} onBlur={closeHover}>
      {linked}
      {hoverOpen ? (
        <span className="absolute left-0 top-full z-50 mt-2">
          <ProfessorHoverCard professor={professor} unreadCount={unreadCount} />
        </span>
      ) : null}
    </span>
  );
}
