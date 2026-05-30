import { cn } from "@/lib/utils";

export function Progress({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("h-2 overflow-hidden rounded-full bg-slate-800", className)}>
      <div className="h-full rounded-full bg-accent-green transition-all" style={{ width: `${value}%` }} />
    </div>
  );
}
