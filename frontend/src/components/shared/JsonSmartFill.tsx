import * as React from "react";
import { CheckCircle2, Clipboard, FileJson, Wand2, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";

type JsonSmartFillProps<T extends object> = {
  entityType: string;
  form: T;
  requiredFields: (keyof T & string)[];
  example: Record<string, unknown>;
  onApply: (payload: Partial<T>) => void;
  promptHint?: string;
};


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
  const entityKey = entityType.toLowerCase().replace(/\s+/g, "");
  const aliases = entityType.toLowerCase() === "paper"
    ? [entityKey, "paper", "publication", "record"]
    : [entityKey, entityType.toLowerCase(), "record"];
  const nestedKey = aliases.find((key) => normalized[key] && typeof normalized[key] === "object" && !Array.isArray(normalized[key]));
  const nested = nestedKey ? normalized[nestedKey] : undefined;
  if (nested && typeof nested === "object" && !Array.isArray(nested)) {
    return {
      ...(normalizeRecord(nested as Record<string, unknown>, entityType) as Record<string, unknown>),
      ...Object.fromEntries(Object.entries(normalized).filter(([key]) => !aliases.includes(key))),
    };
  }
  return normalized;
}

function nonEmptyEntries(value: Record<string, unknown>) {
  return Object.entries(value).filter(([, item]) => item !== undefined && item !== null && String(item).trim() !== "");
}

export function buildJsonPrompt(entityType: string, form: Record<string, unknown>, example: Record<string, unknown>, promptHint = "") {
  const known = nonEmptyEntries(form);
  const knownBlock = known.length
    ? known.map(([key, value]) => `- ${key}: ${String(value)}`).join("\n")
    : "- No reliable known fields yet.";

  return `You are helping me fill structured ${entityType} data for my private PhD application command center.

Known information from my manual form:
${knownBlock}

Rules:
- Return strictly valid JSON only.
- Do not include markdown.
- Do not include explanations.
- Do not include comments.
- Do not invent missing data.
- Use null when information is unknown.
- Keep the exact JSON keys shown in the schema.
- Use official or clearly reliable source URLs where URL fields are requested.
${promptHint ? `- ${promptHint}\n` : ""}

Return one JSON object matching this schema/example:
${JSON.stringify(example, null, 2)}`;
}

export function JsonSmartFill<T extends object>({ entityType, form, requiredFields, example, onApply, promptHint = "" }: JsonSmartFillProps<T>) {
  const [raw, setRaw] = React.useState("");
  const [message, setMessage] = React.useState("Paste JSON here to validate and fill the form automatically.");
  const [copied, setCopied] = React.useState(false);
  const onApplyRef = React.useRef(onApply);
  const requiredFieldsRef = React.useRef(requiredFields);
  const lastAppliedRaw = React.useRef("");
  const prompt = React.useMemo(() => buildJsonPrompt(entityType, form as Record<string, unknown>, example, promptHint), [entityType, example, form, promptHint]);

  React.useEffect(() => {
    onApplyRef.current = onApply;
    requiredFieldsRef.current = requiredFields;
  }, [onApply, requiredFields]);

  React.useEffect(() => {
    if (!raw.trim()) {
      lastAppliedRaw.current = "";
      setMessage("Paste JSON here to validate and fill the form automatically.");
      return;
    }
    try {
      const parsed = normalizeRecord(JSON.parse(raw) as Record<string, unknown>, entityType);
      const missing = requiredFieldsRef.current.filter((field) => parsed[field] === undefined || parsed[field] === null || String(parsed[field]).trim() === "");
      if (missing.length) {
        setMessage(`Valid JSON, but missing required field(s): ${missing.join(", ")}.`);
        return;
      }
      if (lastAppliedRaw.current !== raw) {
        const cleaned = Object.fromEntries(Object.entries(parsed).filter(([, value]) => value !== null)) as Partial<T>;
        onApplyRef.current(cleaned);
        lastAppliedRaw.current = raw;
      }
      setMessage("Valid JSON applied to the form.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Invalid JSON");
    }
  }, [entityType, raw]);

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setRaw(prompt);
      setMessage("Clipboard was unavailable, so the prompt was placed in the text box for manual copy.");
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-border bg-slate-950/30 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
          <FileJson className="h-4 w-4 text-accent-cyan" />
          JSON smart fill
        </div>
        <Button variant="secondary" size="sm" onClick={() => void copyPrompt()}>
          {copied ? <CheckCircle2 className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
          {copied ? "Copied" : "Copy AI Prompt"}
        </Button>
      </div>
      <p className="text-xs leading-relaxed text-text-secondary">
        The prompt includes your current manual fields and tells the AI to return only valid JSON. Paste the result below; valid JSON fills the form immediately.
      </p>
      <Textarea
        value={raw}
        onChange={(event) => setRaw(event.target.value)}
        placeholder={JSON.stringify(example, null, 2)}
        className="min-h-36 font-mono text-xs"
      />
      <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
        {message.startsWith("Valid JSON applied") ? <CheckCircle2 className="h-4 w-4 text-accent-green" /> : null}
        {message.includes("Invalid") || message.includes("missing") ? <AlertTriangle className="h-4 w-4 text-amber-300" /> : null}
        <span>{message}</span>
        {requiredFields.map((field) => (
          <Badge key={field} tone="blue">
            required: {field}
          </Badge>
        ))}
        <Wand2 className="h-4 w-4 text-accent-purple" />
      </div>
    </div>
  );
}
