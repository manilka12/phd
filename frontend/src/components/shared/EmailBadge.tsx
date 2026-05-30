import { cn } from "@/lib/utils";

type EmailBadgeProps = {
  count?: number;
  className?: string;
  compact?: boolean;
};

export function EmailBadge({ count = 0, className, compact = false }: EmailBadgeProps) {
  if (count <= 0) {
    return null;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-sky-400/30 bg-sky-400/15 px-1.5 py-0.5 text-[10px] font-mono text-sky-300",
        className,
      )}
    >
      {compact ? count : `${count} unread`}
    </span>
  );
}
