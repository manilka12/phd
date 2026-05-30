import { ReactNode } from "react";
import { Button } from "@/components/ui/button";

export function EmptyState({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-slate-700 bg-slate-950/30 p-8 text-center">
      <div className="text-sm font-medium text-text-primary">{title}</div>
      {action ? (
        <Button variant="secondary" onClick={onAction}>
          {action}
        </Button>
      ) : null}
    </div>
  );
}
