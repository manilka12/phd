import * as React from "react";
import { Mail, RefreshCw, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/shared/FormFields";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { MailSyncResult, MailSyncSettings, MailSyncSettingsInput } from "@/lib/types";

const initialSettings: MailSyncSettingsInput = {
  provider: "imap",
  emailAddress: "",
  gmailClientId: "",
  gmailClientSecret: "",
  imapHost: "imap.gmail.com",
  imapPort: 993,
  imapUsername: "",
  imapPassword: "",
  syncEnabled: true,
  syncIntervalMinutes: 15,
  professorMatchMode: "known_contacts",
};

function formFromSettings(settings: MailSyncSettings): MailSyncSettingsInput {
  return {
    provider: settings.provider || "imap",
    emailAddress: settings.emailAddress,
    gmailClientId: settings.gmailClientId,
    gmailClientSecret: "",
    imapHost: settings.imapHost || "imap.gmail.com",
    imapPort: settings.imapPort || 993,
    imapUsername: settings.imapUsername,
    imapPassword: "",
    syncEnabled: settings.syncEnabled,
    syncIntervalMinutes: settings.syncIntervalMinutes || 15,
    professorMatchMode: settings.professorMatchMode || "known_contacts",
  };
}

export function MailSyncPage() {
  const [settings, setSettings] = React.useState<MailSyncSettings | null>(null);
  const [form, setForm] = React.useState<MailSyncSettingsInput>(initialSettings);
  const [result, setResult] = React.useState<MailSyncResult | null>(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    void api.getMailSyncSettings().then((loaded) => {
      setSettings(loaded);
      setForm(formFromSettings(loaded));
    });
  }, []);

  function update<K extends keyof MailSyncSettingsInput>(key: K, value: MailSyncSettingsInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateEmailAddress(value: string) {
    setForm((current) => ({
      ...current,
      emailAddress: value,
      imapUsername: !current.imapUsername || current.imapUsername === current.emailAddress ? value : current.imapUsername,
    }));
  }

  async function save() {
    setSaving(true);
    try {
      const updated = await api.updateMailSyncSettings(form);
      setSettings(updated);
      setForm(formFromSettings(updated));
    } finally {
      setSaving(false);
    }
  }

  async function pullNow() {
    setSaving(true);
    try {
      setResult(await api.pullMailNow());
      setSettings(await api.getMailSyncSettings());
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Mail Sync</h1>
          <p className="text-sm text-text-secondary">Configure read-only IMAP matching for professor and university mail. Gmail API OAuth remains optional.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" disabled={saving} onClick={() => void pullNow()}><RefreshCw className="h-4 w-4" />Check / Pull</Button>
          <Button disabled={saving} onClick={() => void save()}><Save className="h-4 w-4" />Save Settings</Button>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader><CardTitle>Connection Method</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <label>
              <span className="mb-1 block text-xs font-medium text-text-secondary">Provider</span>
              <Select value={form.provider} onChange={(event) => update("provider", event.target.value)}>
                <option value="imap">Gmail IMAP</option>
                <option value="gmail_api">Gmail API OAuth</option>
              </Select>
            </label>
            <Field label="Gmail Address" value={form.emailAddress ?? ""} onChange={updateEmailAddress} />
            <label>
              <span className="mb-1 block text-xs font-medium text-text-secondary">Automatic Matching Scope</span>
              <Select value={form.professorMatchMode} onChange={(event) => update("professorMatchMode", event.target.value)}>
                <option value="known_contacts">Professor emails + university domains</option>
                <option value="professors_only">Professor emails only</option>
                <option value="universities_only">University domains only</option>
              </Select>
            </label>
            <label className="flex items-center gap-2 rounded-md border border-border bg-slate-950/30 p-3 text-sm text-text-secondary">
              <input type="checkbox" checked={Boolean(form.syncEnabled)} onChange={(event) => update("syncEnabled", event.target.checked)} />
              Enable scheduled mail polling when the desktop app is running
            </label>
            <Field label="Check / pull interval (minutes)" type="number" value={String(form.syncIntervalMinutes ?? 15)} onChange={(value) => update("syncIntervalMinutes", Math.max(1, Math.min(1440, Number(value) || 15)))} />

            {form.provider === "gmail_api" ? (
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Google OAuth Client ID" value={form.gmailClientId ?? ""} onChange={(value) => update("gmailClientId", value)} />
                <label>
                  <span className="mb-1 block text-xs font-medium text-text-secondary">Google OAuth Client Secret</span>
                  <Input type="password" value={form.gmailClientSecret ?? ""} placeholder={settings?.gmailClientSecretSet ? "Saved; leave blank to keep" : "Not saved"} onChange={(event) => update("gmailClientSecret", event.target.value)} />
                </label>
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="IMAP Host" value={form.imapHost ?? "imap.gmail.com"} onChange={(value) => update("imapHost", value)} />
                <Field label="IMAP Port" type="number" value={String(form.imapPort ?? 993)} onChange={(value) => update("imapPort", Number(value))} />
                <Field label="IMAP Username" value={form.imapUsername ?? ""} onChange={(value) => update("imapUsername", value)} />
                <label>
                  <span className="mb-1 block text-xs font-medium text-text-secondary">IMAP App Password</span>
                  <Input type="password" value={form.imapPassword ?? ""} placeholder={settings?.imapPasswordSet ? "Saved; leave blank to keep" : "Not saved"} onChange={(event) => update("imapPassword", event.target.value)} />
                </label>
                <div className="md:col-span-2 rounded-md border border-border bg-slate-950/30 p-3 text-xs leading-relaxed text-text-secondary">
                  For Gmail IMAP, the username is normally the same as the Gmail address. The app imports message bodies and matches conversations by saved professor emails, university contacts, university domains, and university emails found in notes.
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Sync State</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm text-text-secondary">
            <div className="rounded-md border border-border bg-slate-950/30 p-3">
              <div className="mb-1 flex items-center gap-2 text-text-primary"><Mail className="h-4 w-4 text-accent-cyan" />Current Status</div>
              <p>{result?.message || settings?.statusMessage || "Not checked yet."}</p>
            </div>
            <Info label="Last checked" value={formatDate(result?.lastSyncAt || settings?.lastSyncAt || "")} />
            <Info label="Professors with saved email" value={String(result?.matchedProfessors ?? "—")} />
            <Info label="Universities with mail domains" value={String(result?.matchedUniversities ?? "—")} />
            <Info label="Applications matchable by mail rules" value={String(result?.matchedFolders ?? "—")} />
            <div className="rounded-md border border-amber-400/30 bg-amber-400/10 p-3 text-amber-100">
              IMAP needs Gmail IMAP enabled and an app password. Normal Gmail passwords should not be stored. Gmail API OAuth is optional, not the main path. The app does not send mail or use tracking pixels.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between gap-3 border-b border-border pb-2"><span>{label}</span><span className="text-text-primary">{value}</span></div>;
}
