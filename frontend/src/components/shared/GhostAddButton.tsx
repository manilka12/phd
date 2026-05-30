import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  label?: string;
  onClick?: () => void;
  className?: string;
};

export function GhostAddButton({ label = "Add", onClick, className }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-md border border-dashed border-slate-600 px-2 text-xs text-slate-400 opacity-100 transition hover:border-sky-400/60 hover:text-sky-300 sm:opacity-0 sm:group-hover:opacity-100",
        className,
      )}
    >
      <Plus className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}
