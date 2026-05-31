import * as React from "react";
import { AlertTriangle, CheckCircle2, FileJson, ScanSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";


function toCamelKey(key: string) {
  return key.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());
}

function normalizeValue(value: unknown) {
  if (Array.isArray(value)) {
    if (value.some((item) => item && typeof item === "object")) {
      return value;
    }
    return value.map((item) => (typeof item === "object" ? JSON.stringify(item) : String(item))).join(", ");
  }
  return value;
}

function normalizeRecord(record: Record<string, unknown>, entityType: string): Record<string, unknown> {
  const normalized = Object.fromEntries(Object.entries(record).map(([key, value]) => [toCamelKey(key), normalizeValue(value)]));
  const aliases = entityType.toLowerCase() === "paper"
    ? [entityType.toLowerCase().replace(/\s+/g, ""), "paper", "publication", "record"]
    : [entityType.toLowerCase().replace(/\s+/g, ""), entityType.toLowerCase(), "record"];
  const nestedKey = aliases.find((key) => normalized[key] && typeof normalized[key] === "object" && !Array.isArray(normalized[key]));
  if (nestedKey) {
    return {
      ...(normalizeRecord(normalized[nestedKey] as Record<string, unknown>, entityType) as Record<string, unknown>),
      ...Object.fromEntries(Object.entries(normalized).filter(([key]) => !aliases.includes(key))),
    };
  }
  return normalized;
}

type JsonImportModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entityType: string;
  requiredFields: string[];
  onSave: (payload: unknown) => void;
};

export function JsonImportModal({ open, onOpenChange, entityType, requiredFields, onSave }: JsonImportModalProps) {
  const [raw, setRaw] = React.useState("{\n  \n}");
  const [parsed, setParsed] = React.useState<unknown>(null);
  const [error, setError] = React.useState("");
  const [missing, setMissing] = React.useState<string[]>([]);

  const validate = React.useCallback(() => {
    try {
      const next = normalizeRecord(JSON.parse(raw) as Record<string, unknown>, entityType);
      const missingFields = requiredFields.filter((field) => next[field] === undefined || next[field] === "");
      setParsed(next);
      setMissing(missingFields);
      setError("");
    } catch (err) {
      setParsed(null);
      setMissing([]);
      setError(err instanceof Error ? err.message : "Invalid JSON");
    }
  }, [entityType, raw, requiredFields]);

  const canSave = parsed !== null && missing.length === 0 && error === "";

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Import ${entityType} JSON`}
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={!canSave} onClick={() => parsed && onSave(parsed)}>
            Save
          </Button>
        </>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <FileJson className="h-4 w-4 text-accent-cyan" />
            <span>{entityType}</span>
          </div>
          <Textarea value={raw} onChange={(event) => setRaw(event.target.value)} className="min-h-72 font-mono text-xs" />
          <Button variant="secondary" onClick={validate}>
            <ScanSearch className="h-4 w-4" />
            Validate
          </Button>
        </div>
        <div className="space-y-3">
          <div className="text-sm font-medium text-text-primary">Preview</div>
          {error ? (
            <div className="rounded-md border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">
              <div className="mb-1 flex items-center gap-2 font-medium">
                <AlertTriangle className="h-4 w-4" />
                Invalid JSON
              </div>
              {error}
            </div>
          ) : null}
          {missing.length ? (
            <div className="rounded-md border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">
              <div className="mb-2 flex items-center gap-2 font-medium">
                <AlertTriangle className="h-4 w-4" />
                Missing required fields
              </div>
              <div className="flex flex-wrap gap-2">
                {missing.map((field) => (
                  <Badge key={field} tone="orange">
                    {field}
                  </Badge>
                ))}
              </div>
            </div>
          ) : null}
          {parsed && !missing.length ? (
            <div className="rounded-md border border-emerald-400/30 bg-emerald-400/10 p-3 text-sm text-emerald-200">
              <div className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4" />
                Ready to save
              </div>
            </div>
          ) : null}
          <pre className="max-h-72 overflow-auto rounded-md border border-border bg-slate-950/60 p-3 text-xs text-slate-300">
            {parsed ? JSON.stringify(parsed, null, 2) : "No preview"}
          </pre>
        </div>
      </div>
    </Dialog>
  );
}
