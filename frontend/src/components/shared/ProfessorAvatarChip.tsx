import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import * as React from "react";
import { createPortal } from "react-dom";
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
  const [hoverPosition, setHoverPosition] = React.useState({ left: 0, top: 0 });
  const [imageFailed, setImageFailed] = React.useState(false);
  const hoverTimer = React.useRef<number | null>(null);
  const wrapperRef = React.useRef<HTMLSpanElement | null>(null);
  const photo = imageSrc(professor?.profilePhotoPath || professor?.profilePhotoUrl);
  const photoKey = `${photo}-${professor?.updatedAt ?? ""}`;

  React.useEffect(() => {
    setImageFailed(false);
  }, [photoKey]);

  function openHover() {
    if (hoverTimer.current) {
      window.clearTimeout(hoverTimer.current);
    }
    hoverTimer.current = window.setTimeout(() => {
      const rect = wrapperRef.current?.getBoundingClientRect();
      if (rect) {
        setHoverPosition({ left: Math.min(rect.left, window.innerWidth - 340), top: rect.bottom + 8 });
      }
      setHoverOpen(true);
    }, 400);
  }

  function closeHover() {
    if (hoverTimer.current) {
      window.clearTimeout(hoverTimer.current);
    }
    setHoverOpen(false);
  }

  const avatar = (
    <span className={cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-purple-400/30 bg-gradient-to-br from-purple-500/40 to-sky-500/40 font-semibold text-white", sizeClasses[size])}>
      {photo && !imageFailed ? <img key={photoKey} src={photo} alt="" className="h-full w-full object-cover" onError={() => setImageFailed(true)} /> : initials(professor?.fullName)}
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
    <span ref={wrapperRef} className="relative inline-flex max-w-full" onMouseEnter={openHover} onMouseLeave={closeHover} onFocus={openHover} onBlur={closeHover}>
      {linked}
      {hoverOpen ? createPortal(
        <span
          className="fixed z-[70]"
          style={{ left: hoverPosition.left, top: hoverPosition.top }}
          onMouseEnter={openHover}
          onMouseLeave={closeHover}
        >
          <ProfessorHoverCard professor={professor} unreadCount={unreadCount} />
        </span>,
        document.body,
      ) : null}
    </span>
  );
}
