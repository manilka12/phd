import * as React from "react";
import { CheckCircle2, Clipboard, ExternalLink, FileArchive, Save, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useChatGPTProfileGate } from "@/components/shared/ChatGPTProfileGate";
import { api } from "@/lib/api";
import type {
  ApplicationFolder,
  EmailAttachmentOption,
  EmailContextResult,
  EmailPreviewResult,
  Professor,
  University,
  UniversityContact,
  ValidatedEmailDraft,
} from "@/lib/types";

type EmailComposerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folders: ApplicationFolder[];
  professors: Professor[];
  universities: University[];
  contacts: UniversityContact[];
  onSaved: () => void;
};

const emailStages = [
  "First professor contact",
  "Follow-up after no reply",
  "Positive professor reply",
  "University/admin email",
] as const;

type ComposerState = {
  folderId: string;
  professorId: string;
  universityId: string;
  universityContactId: string;
  stage: string;
  fromEmail: string;
  to: string;
  cc: string;
  subject: string;
  bodyMarkdown: string;
  bodyPlainText: string;
  extraInstructions: string;
  aiJson: string;
};

const emptyComposer: ComposerState = {
  folderId: "",
  professorId: "",
  universityId: "",
  universityContactId: "",
  stage: "First professor contact",
  fromEmail: "",
  to: "",
  cc: "",
  subject: "",
  bodyMarkdown: "",
  bodyPlainText: "",
  extraInstructions: "",
  aiJson: "",
};

export function EmailComposerDialog({ open, onOpenChange, folders, professors, universities, contacts, onSaved }: EmailComposerDialogProps) {
  const [form, setForm] = React.useState<ComposerState>(emptyComposer);
  const [context, setContext] = React.useState<EmailContextResult | null>(null);
  const [selectedAiAttachments, setSelectedAiAttachments] = React.useState<string[]>([]);
  const [selectedOutgoingAttachments, setSelectedOutgoingAttachments] = React.useState<string[]>([]);
  const [prompt, setPrompt] = React.useState("");
  const [preview, setPreview] = React.useState<EmailPreviewResult | null>(null);
  const [notice, setNotice] = React.useState("");
  const [busyAction, setBusyAction] = React.useState("");
  const [validatedDraft, setValidatedDraft] = React.useState<ValidatedEmailDraft | null>(null);
  const { ensureChatGPTProfile, profileDialog } = useChatGPTProfileGate();

  const folderById = React.useMemo(() => new Map(folders.map((folder) => [folder.id, folder])), [folders]);
  const professorById = React.useMemo(() => new Map(professors.map((professor) => [professor.id, professor])), [professors]);
  const contactById = React.useMemo(() => new Map(contacts.map((contact) => [contact.id, contact])), [contacts]);

  React.useEffect(() => {
    if (!open) {
      return;
    }
    setNotice("");
    setPrompt("");
    setValidatedDraft(null);
    setPreview(null);
    setForm((current) => {
      if (current.folderId || current.professorId || current.universityId || current.universityContactId) {
        return current;
      }
      const folder = folders[0];
      return {
        ...current,
        folderId: folder?.id ?? "",
        professorId: folder?.primaryProfessorId ?? "",
        universityId: folder?.universityId ?? "",
      };
    });
  }, [folders, open]);

  React.useEffect(() => {
    if (!open) {
      return;
    }
    let cancelled = false;
    async function loadContext() {
      const nextContext = await api.prepareEmailContext({
        folderId: form.folderId,
        professorId: form.professorId,
        universityId: form.universityId,
        universityContactId: form.universityContactId,
        stage: form.stage,
      });
      if (cancelled) {
        return;
      }
      setContext(nextContext);
      setSelectedAiAttachments(nextContext.aiAnalysisAttachments.filter((item) => item.defaultSelected).map((item) => item.id));
      setSelectedOutgoingAttachments(nextContext.outgoingAttachments.filter((item) => item.defaultSelected).map((item) => item.id));
      setForm((current) => ({
        ...current,
        to: current.to || nextContext.defaultTo.join(", "),
      }));
    }
    void loadContext().catch((error) => setNotice(error instanceof Error ? error.message : String(error)));
    return () => {
      cancelled = true;
    };
  }, [form.folderId, form.professorId, form.stage, form.universityContactId, form.universityId, open]);

  React.useEffect(() => {
    if (!open || !form.bodyMarkdown.trim()) {
      setPreview(null);
      return;
    }
    let cancelled = false;
    async function loadPreview() {
      const nextPreview = await api.buildEmailPreview({ subject: form.subject, bodyMarkdown: form.bodyMarkdown });
      if (!cancelled) {
        setPreview(nextPreview);
      }
    }
    void loadPreview();
    return () => {
      cancelled = true;
    };
  }, [form.bodyMarkdown, form.subject, open]);

  function update<K extends keyof ComposerState>(key: K, value: ComposerState[K]) {
    setForm((current) => {
      const next = { ...current, [key]: value };
      if (key === "folderId") {
        const folder = folderById.get(String(value));
        next.professorId = folder?.primaryProfessorId || next.professorId;
        next.universityId = folder?.universityId || next.universityId;
        next.universityContactId = contacts.some((contact) => contact.universityId === next.universityId && contact.id === next.universityContactId) ? next.universityContactId : "";
      }
      if (key === "professorId") {
        const professor = professorById.get(String(value));
        next.universityId = professor?.universityId || next.universityId;
        if (!next.to && professor?.email) {
          next.to = professor.email;
        }
      }
      if (key === "universityContactId") {
        const contact = contactById.get(String(value));
        next.universityId = contact?.universityId || next.universityId;
        if (contact?.email) {
          next.to = contact.email;
        }
      }
      return next;
    });
  }

  async function buildPrompt() {
    const result = await api.buildAIPrompt({
      folderId: form.folderId,
      professorId: form.professorId,
      universityId: form.universityId,
      universityContactId: form.universityContactId,
      stage: form.stage,
      selectedAiAnalysisAttachmentIds: selectedAiAttachments,
      selectedOutgoingAttachmentIds: selectedOutgoingAttachments,
      extraInstructions: form.extraInstructions,
    });
    setPrompt(result.prompt);
    return result.prompt;
  }

  async function runAction(action: string, fn: () => Promise<void>) {
    setBusyAction(action);
    setNotice("");
    try {
      await fn();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : String(error));
    } finally {
      setBusyAction("");
    }
  }

  async function copyPrompt() {
    await runAction("copy-prompt", async () => {
      const nextPrompt = await buildPrompt();
      await api.copyEmailPromptToClipboard(nextPrompt);
      setNotice(selectedAiAttachments.length ? "Prompt copied. Open ChatGPT, paste the prompt using Ctrl+V, then return here and click Copy Attachments." : "Prompt copied. Open ChatGPT and paste using Ctrl+V.");
    });
  }

  async function openChatGPT() {
    await runAction("open-chatgpt", async () => {
      const canOpen = await ensureChatGPTProfile();
      if (!canOpen) {
        return;
      }
      const nextPrompt = await buildPrompt();
      const result = await api.openChatGPTWithPrompt(nextPrompt);
      setNotice(result.message || "ChatGPT will open in your browser. If attachments are selected, return here and click Copy Attachments.");
    });
  }

  async function copyAttachments() {
    await runAction("copy-attachments", async () => {
      const result = await api.copyAttachmentsToClipboard({
        folderId: form.folderId,
        professorId: form.professorId,
        universityId: form.universityId,
        universityContactId: form.universityContactId,
        stage: form.stage,
        selectedAttachmentIds: selectedAiAttachments,
      });
      setNotice(result.message || "Attachments copied. Go to ChatGPT and paste using Ctrl+V.");
    });
  }

  async function validateAndFill() {
    await runAction("validate-json", async () => {
      const draft = await api.validateAIEmailJSON(form.aiJson);
      setValidatedDraft(draft);
      setForm((current) => ({
        ...current,
        subject: draft.subject,
        to: draft.to.length ? draft.to.join(", ") : current.to,
        cc: draft.cc.join(", "),
        bodyMarkdown: draft.bodyMarkdown,
        bodyPlainText: draft.bodyPlainText,
      }));
      const suggested = draft.suggestedAttachments.map((value) => value.toLowerCase());
      if (suggested.length && context) {
        setSelectedOutgoingAttachments((current) => Array.from(new Set([
          ...current,
          ...context.outgoingAttachments.filter((item) => suggested.some((value) => item.label.toLowerCase().includes(value) || item.displayName.toLowerCase().includes(value))).map((item) => item.id),
        ])));
      }
      setNotice("Email filled from AI JSON. Review before saving or sending.");
    });
  }

  function draftPayload() {
    return {
      folderId: form.folderId,
      professorId: form.professorId,
      universityId: form.universityId,
      universityContactId: form.universityContactId,
      stage: form.stage,
      fromEmail: form.fromEmail,
      to: splitEmails(form.to),
      cc: splitEmails(form.cc),
      subject: form.subject,
      bodyMarkdown: form.bodyMarkdown,
      bodyPlainText: form.bodyPlainText,
      aiPrompt: prompt,
      aiResponseJson: form.aiJson,
      selectedOutgoingAttachmentIds: selectedOutgoingAttachments,
    };
  }

  async function saveLocalDraft() {
    await runAction("save-local", async () => {
      await api.saveLocalEmailDraft(draftPayload());
      setNotice("Local draft saved.");
      onSaved();
      onOpenChange(false);
    });
  }

  async function saveGmailDraft() {
    await runAction("save-gmail", async () => {
      setNotice("Gmail draft saving is not wired yet. Use Save Local Draft to keep this message.");
    });
  }

  async function sendNow() {
    await runAction("send-now", async () => {
      setNotice("SMTP sending is not wired yet. Use Save Local Draft to keep this message.");
    });
  }

  const contactOptions = contacts.filter((contact) => !form.universityId || contact.universityId === form.universityId);
  const canSave = Boolean(form.subject.trim() && form.bodyMarkdown.trim());

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="New Outreach Email"
      maxWidthClassName="max-w-6xl"
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="secondary" disabled={!canSave || busyAction === "save-gmail"} onClick={() => void saveGmailDraft()}>
            <Save className="h-4 w-4" />
            Save Gmail Draft
          </Button>
          <Button variant="secondary" disabled={!canSave || busyAction === "send-now"} onClick={() => void sendNow()}>
            <Send className="h-4 w-4" />
            Send Now
          </Button>
          <Button disabled={!canSave || busyAction === "save-local"} onClick={() => void saveLocalDraft()}>
            <Save className="h-4 w-4" />
            Save Local Draft
          </Button>
        </>
      }
    >
      {profileDialog}
      <div className="space-y-4">
        {notice ? (
          <div className="flex items-start gap-2 rounded-md border border-sky-400/30 bg-sky-400/10 p-3 text-sm text-sky-100">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        ) : null}

        <section className="grid gap-3 md:grid-cols-4">
          <LabeledSelect label="Application" value={form.folderId} onChange={(value) => update("folderId", value)}>
            <option value="">Not linked</option>
            {folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.title || folder.programmeName || folder.universityName}</option>)}
          </LabeledSelect>
          <LabeledSelect label="Professor" value={form.professorId} onChange={(value) => update("professorId", value)}>
            <option value="">Not linked</option>
            {professors.map((professor) => <option key={professor.id} value={professor.id}>{professor.fullName}</option>)}
          </LabeledSelect>
          <LabeledSelect label="University Contact" value={form.universityContactId} onChange={(value) => update("universityContactId", value)}>
            <option value="">Not linked</option>
            {contactOptions.map((contact) => <option key={contact.id} value={contact.id}>{contact.label || contact.email} - {contact.email}</option>)}
          </LabeledSelect>
          <LabeledSelect label="Email Stage" value={form.stage} onChange={(value) => update("stage", value)}>
            {emailStages.map((stage) => <option key={stage} value={stage}>{stage}</option>)}
          </LabeledSelect>
          <LabeledSelect label="University" value={form.universityId} onChange={(value) => update("universityId", value)}>
            <option value="">Not linked</option>
            {universities.map((university) => <option key={university.id} value={university.id}>{university.name}</option>)}
          </LabeledSelect>
          <label className="md:col-span-3">
            <span className="mb-1 block text-xs font-medium text-text-secondary">Extra Instructions</span>
            <Input value={form.extraInstructions} onChange={(event) => update("extraInstructions", event.target.value)} placeholder="Optional tone, constraints, or missing context" />
          </label>
        </section>

        <section className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-3 rounded-md border border-border bg-slate-950/30 p-3">
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void copyPrompt()} disabled={busyAction === "copy-prompt"}>
                <Clipboard className="h-4 w-4" />
                Copy Prompt
              </Button>
              <Button variant="secondary" onClick={() => void openChatGPT()} disabled={busyAction === "open-chatgpt"}>
                <ExternalLink className="h-4 w-4" />
                Open in ChatGPT
              </Button>
              <Button variant="secondary" onClick={() => void copyAttachments()} disabled={!selectedAiAttachments.length || busyAction === "copy-attachments"}>
                <FileArchive className="h-4 w-4" />
                Copy Attachments
              </Button>
            </div>
            <AttachmentChecklist
              title="AI Analysis Attachments"
              emptyText="No files available for this opportunity."
              options={context?.aiAnalysisAttachments ?? []}
              selected={selectedAiAttachments}
              onToggle={(id) => setSelectedAiAttachments((current) => toggleValue(current, id))}
            />
            {prompt ? (
              <Textarea className="min-h-40 font-mono text-xs" value={prompt} onChange={(event) => setPrompt(event.target.value)} />
            ) : null}
          </div>

          <div className="space-y-3 rounded-md border border-border bg-slate-950/30 p-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
              <Sparkles className="h-4 w-4 text-accent-blue" />
              Paste ChatGPT JSON
            </div>
            <Textarea className="min-h-40 font-mono text-xs" value={form.aiJson} onChange={(event) => update("aiJson", event.target.value)} placeholder='{"subject":"","to":[],"cc":[],"bodyMarkdown":""}' />
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" disabled={!form.aiJson.trim() || busyAction === "validate-json"} onClick={() => void validateAndFill()}>
                Validate & Fill Email
              </Button>
              {validatedDraft?.missingInfo.length ? <span className="text-xs text-amber-100">{validatedDraft.missingInfo.length} missing item(s)</span> : null}
            </div>
          </div>
        </section>

        <section className="grid gap-3 md:grid-cols-2">
          <label>
            <span className="mb-1 block text-xs font-medium text-text-secondary">From</span>
            <Input value={form.fromEmail} onChange={(event) => update("fromEmail", event.target.value)} />
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-text-secondary">To</span>
            <Input value={form.to} onChange={(event) => update("to", event.target.value)} />
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-text-secondary">CC</span>
            <Input value={form.cc} onChange={(event) => update("cc", event.target.value)} />
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-text-secondary">Subject</span>
            <Input value={form.subject} onChange={(event) => update("subject", event.target.value)} />
          </label>
          <label className="md:col-span-2">
            <span className="mb-1 block text-xs font-medium text-text-secondary">Body Markdown</span>
            <Textarea className="min-h-56" value={form.bodyMarkdown} onChange={(event) => update("bodyMarkdown", event.target.value)} />
          </label>
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-md border border-border bg-slate-950/30 p-3">
            <AttachmentChecklist
              title="Outgoing Email Attachments"
              emptyText="No outgoing document files are available for this opportunity."
              options={context?.outgoingAttachments ?? []}
              selected={selectedOutgoingAttachments}
              onToggle={(id) => setSelectedOutgoingAttachments((current) => toggleValue(current, id))}
            />
          </div>
          <div className="rounded-md border border-border bg-slate-950/30 p-3">
            <div className="mb-2 text-sm font-semibold text-text-primary">Gmail-Style Preview</div>
            {preview ? (
              <div className="space-y-3">
                <div className="rounded-md border border-border/70 bg-slate-950/50 p-3 text-sm text-text-primary">{preview.subject || "No subject"}</div>
                <div className="min-h-40 rounded-md border border-border/70 bg-white p-4 text-sm leading-6 text-slate-950" dangerouslySetInnerHTML={{ __html: preview.bodyHtml }} />
              </div>
            ) : (
              <div className="rounded-md border border-border/70 bg-slate-950/40 p-4 text-sm text-text-secondary">Fill the email body to preview Gmail-style output.</div>
            )}
          </div>
        </section>
      </div>
    </Dialog>
  );
}

function LabeledSelect({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: React.ReactNode }) {
  return (
    <label>
      <span className="mb-1 block text-xs font-medium text-text-secondary">{label}</span>
      <Select value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </Select>
    </label>
  );
}

function AttachmentChecklist({ title, emptyText, options, selected, onToggle }: { title: string; emptyText: string; options: EmailAttachmentOption[]; selected: string[]; onToggle: (id: string) => void }) {
  const grouped = options.reduce<Record<string, EmailAttachmentOption[]>>((acc, option) => {
    acc[option.category] = [...(acc[option.category] ?? []), option];
    return acc;
  }, {});
  return (
    <div className="space-y-2">
      <div className="text-sm font-semibold text-text-primary">{title}</div>
      {options.length ? Object.entries(grouped).map(([category, items]) => (
        <div key={category} className="space-y-1">
          <div className="text-[11px] font-medium uppercase text-text-secondary">{category}</div>
          {items.map((item) => (
            <label key={item.id} className="flex items-start gap-2 rounded-md border border-border/70 bg-slate-950/40 p-2 text-sm text-text-primary">
              <input
                className="mt-1"
                type="checkbox"
                checked={selected.includes(item.id)}
                onChange={() => onToggle(item.id)}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate">{item.label}</span>
                <span className="block truncate text-[11px] text-text-secondary">{item.displayName || item.kind}</span>
              </span>
            </label>
          ))}
        </div>
      )) : <div className="rounded-md border border-border/70 bg-slate-950/40 p-3 text-sm text-text-secondary">{emptyText}</div>}
    </div>
  );
}

function toggleValue(values: string[], value: string) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

function splitEmails(value: string) {
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}
