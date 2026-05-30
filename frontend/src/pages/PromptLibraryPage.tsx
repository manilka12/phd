import * as React from "react";
import { CheckCircle2, Clipboard, Copy, FileJson, Wand2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/api";
import type { PromptTemplate } from "@/lib/types";

function parseVariables(template?: PromptTemplate | null) {
  if (!template?.variablesJson) {
    return [] as string[];
  }
  try {
    const parsed = JSON.parse(template.variablesJson) as unknown;
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function labelForVariable(variable: string) {
  return variable.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function materializePrompt(template: PromptTemplate, values: Record<string, string>) {
  const replaceVars = (text: string) =>
    Object.entries(values).reduce(
      (current, [key, value]) => current.replace(new RegExp(`{{\\s*${escapeRegExp(key)}\\s*}}`, "g"), value.trim() || `{{${key}}}`),
      text,
    );

  return [
    replaceVars(template.systemInstruction),
    "",
    replaceVars(template.userPromptTemplate),
    "",
    "JSON schema:",
    template.jsonSchema,
  ].filter(Boolean).join("\n");
}

export function PromptLibraryPage() {
  const [templates, setTemplates] = React.useState<PromptTemplate[]>([]);
  const [selectedId, setSelectedId] = React.useState("");
  const [values, setValues] = React.useState<Record<string, string>>({});
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    void api.listPromptTemplates().then((loaded) => {
      setTemplates(loaded);
      setSelectedId(loaded[0]?.id ?? "");
    });
  }, []);

  const selected = templates.find((template) => template.id === selectedId) ?? templates[0];
  const variables = parseVariables(selected);
  const prompt = selected ? materializePrompt(selected, values) : "";

  function updateValue(key: string, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function copyPrompt(template = selected) {
    if (!template) {
      return;
    }
    await navigator.clipboard?.writeText(template.id === selected?.id ? materializePrompt(template, values) : materializePrompt(template, {}));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <div className="space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Prompt Library</h1>
          <p className="text-sm text-text-secondary">Build strict-JSON investigation prompts, then paste the returned JSON into Smart Fill or JSON Import.</p>
        </div>
        {selected ? <Badge tone="blue">{selected.entityType}</Badge> : null}
      </div>

      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader className="flex-row items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2"><Wand2 className="h-4 w-4 text-accent-cyan" />Prompt Builder</CardTitle>
            <Button disabled={!selected} onClick={() => void copyPrompt()}>
              {copied ? <CheckCircle2 className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
              {copied ? "Copied" : "Copy Built Prompt"}
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <label>
              <span className="mb-1 block text-xs font-medium text-text-secondary">Template</span>
              <Select value={selectedId} onChange={(event) => { setSelectedId(event.target.value); setValues({}); }}>
                {templates.map((template) => (
                  <option key={template.id} value={template.id}>{template.name}</option>
                ))}
              </Select>
            </label>

            {variables.length ? (
              <div className="grid gap-3 md:grid-cols-2">
                {variables.map((variable) => (
                  <label key={variable} className={variable.includes("url") || variable.includes("interests") ? "md:col-span-2" : ""}>
                    <span className="mb-1 block text-xs font-medium text-text-secondary">{labelForVariable(variable)}</span>
                    <Input value={values[variable] ?? ""} onChange={(event) => updateValue(variable, event.target.value)} />
                  </label>
                ))}
              </div>
            ) : (
              <div className="rounded-md border border-border bg-slate-950/30 p-3 text-sm text-text-secondary">No variables for this template.</div>
            )}

            <Textarea value={prompt} readOnly className="min-h-72 font-mono text-xs" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Templates</CardTitle>
          </CardHeader>
          <CardContent>
            {templates.length ? (
              <Table>
                <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Entity</TableHead><TableHead>Description</TableHead><TableHead>Version</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
                <TableBody>
                  {templates.map((template) => (
                    <TableRow key={template.id}>
                      <TableCell className="font-medium text-text-primary"><FileJson className="mr-2 inline h-4 w-4 text-accent-blue" />{template.name}</TableCell>
                      <TableCell>{template.entityType}</TableCell>
                      <TableCell className="max-w-lg text-text-secondary">{template.description}</TableCell>
                      <TableCell className="font-mono text-xs">v{template.version}</TableCell>
                      <TableCell><Button variant="secondary" size="sm" onClick={() => { setSelectedId(template.id); void copyPrompt(template); }}><Copy className="h-4 w-4" />Copy</Button></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="rounded-md border border-border bg-slate-950/30 p-8 text-center text-sm text-text-secondary">
                No prompt templates found yet. Default templates are inserted by database migration when the app starts.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
