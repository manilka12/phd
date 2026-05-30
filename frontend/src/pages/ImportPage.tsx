import * as React from "react";
import { Link } from "react-router-dom";
import { FileJson, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import type { PromptTemplate } from "@/lib/types";

const importTargets = [
  { label: "Application", href: "/applications", required: "universityName" },
  { label: "University", href: "/universities", required: "name" },
  { label: "Professor", href: "/professors", required: "fullName" },
  { label: "Lab", href: "/labs", required: "labName" },
  { label: "Paper", href: "/papers", required: "title" },
];

export function ImportPage() {
  const [templates, setTemplates] = React.useState<PromptTemplate[]>([]);

  React.useEffect(() => {
    void api.listPromptTemplates().then(setTemplates);
  }, []);

  return (
    <div className="space-y-5 p-5">
      <div>
        <h1 className="text-2xl font-semibold text-text-primary">Smart JSON Import</h1>
        <p className="text-sm text-text-secondary">Paste AI JSON into the target form, validate it, preview it, then save manually.</p>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {importTargets.map((target) => (
          <Link key={target.label} to={target.href} className="rounded-lg border border-border bg-surface/84 p-4 transition hover:border-accent-blue">
            <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
              <FileJson className="h-4 w-4 text-accent-cyan" />
              {target.label}
            </div>
            <div className="mt-2 text-xs text-text-secondary">Open the form, use JSON Import or Smart Fill, then review before saving.</div>
            <Badge tone="blue" className="mt-3">required: {target.required}</Badge>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-accent-purple" />Prompt Library Backing</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {templates.length ? templates.map((template) => (
            <div key={template.id} className="rounded-md border border-border bg-slate-950/30 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-medium text-text-primary">{template.name}</div>
                <Badge tone={template.isDefault ? "green" : "gray"}>v{template.version}</Badge>
              </div>
              <div className="mt-1 text-xs text-text-secondary">{template.entityType} - {template.description}</div>
            </div>
          )) : (
            <div className="rounded-md border border-border bg-slate-950/30 p-4 text-sm text-text-secondary">
              No prompt templates are loaded yet.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
