import * as React from "react";
import { Chrome, DatabaseBackup, FolderCheck, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api";
import type { AppSettings, BackupResult, ChromeProfile, VaultHealth } from "@/lib/types";

export function SettingsPage() {
  const [settings, setSettings] = React.useState<AppSettings | null>(null);
  const [vaultRoot, setVaultRoot] = React.useState("");
  const [profiles, setProfiles] = React.useState<ChromeProfile[]>([]);
  const [selectedProfileDir, setSelectedProfileDir] = React.useState("");
  const [health, setHealth] = React.useState<VaultHealth | null>(null);
  const [backup, setBackup] = React.useState<BackupResult | null>(null);

  React.useEffect(() => {
    void api.getSettings().then((next) => {
      setSettings(next);
      setVaultRoot(next.vaultRoot);
      setSelectedProfileDir(next.preferredChromeProfileDir);
    });
    void api.verifyVaultHealth().then(setHealth);
    void api.listChromeProfiles().then(setProfiles);
  }, []);

  async function saveSettings() {
    const selectedProfile = profiles.find((profile) => profile.profileDir === selectedProfileDir);
    const next = await api.updateSettings({
      vaultRoot,
      preferredChromeProfileDir: selectedProfile?.profileDir ?? "",
      preferredChromeProfileName: selectedProfile?.name ?? "",
      preferredChromeProfileEmail: selectedProfile?.email ?? "",
    });
    setSettings(next);
    setSelectedProfileDir(next.preferredChromeProfileDir);
    const nextHealth = await api.verifyVaultHealth();
    setHealth(nextHealth);
  }

  async function runBackup() {
    const result = await api.backupDatabase();
    setBackup(result);
    const nextHealth = await api.verifyVaultHealth();
    setHealth(nextHealth);
  }

  return (
    <div className="space-y-5 p-5">
      <div>
        <h1 className="text-2xl font-semibold text-text-primary">Settings</h1>
        <p className="text-sm text-text-secondary">Vault, database, backup, and restore controls</p>
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle>File Vault</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <label>
              <span className="mb-1 block text-xs font-medium text-text-secondary">Vault Root</span>
              <Input value={vaultRoot} onChange={(event) => setVaultRoot(event.target.value)} />
            </label>
            <label>
              <span className="mb-1 block text-xs font-medium text-text-secondary">Preferred Chrome Profile for ChatGPT</span>
              <Select value={selectedProfileDir} onChange={(event) => setSelectedProfileDir(event.target.value)}>
                <option value="">Use default browser / ask on first ChatGPT open</option>
                {profiles.map((profile) => (
                  <option key={profile.profileDir} value={profile.profileDir}>
                    {profile.name || profile.profileDir}{profile.email ? ` - ${profile.email}` : ""}
                  </option>
                ))}
              </Select>
              <div className="mt-1 flex items-center gap-1 text-xs text-text-secondary">
                <Chrome className="h-3.5 w-3.5" />
                {profiles.length ? "The selected profile is saved for email and paper ChatGPT prompts." : "No Chrome profiles were detected on this machine."}
              </div>
            </label>
            <div className="flex gap-2">
              <Button onClick={() => void saveSettings()}>
                <Save className="h-4 w-4" />
                Save
              </Button>
              <Button variant="secondary" onClick={() => void runBackup()}>
                <DatabaseBackup className="h-4 w-4" />
                Backup Database
              </Button>
            </div>
            {backup ? (
              <div className="rounded-md border border-emerald-400/30 bg-emerald-400/10 p-3 text-sm text-emerald-200">
                {backup.path}
              </div>
            ) : null}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Health</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <Health label="Vault" value={health?.folderMirror ?? "Unknown"} />
            <Health label="ChatGPT Chrome Profile" value={settings?.preferredChromeProfileName || settings?.preferredChromeProfileDir || "Not selected"} />
            <Health label="Database Backup" value={health?.databaseBackup ?? "Unknown"} />
            <Health label="Unsynced Changes" value={health?.unsyncedCount ?? 0} />
            <Health label="Broken Links" value={health?.brokenLinks ?? 0} />
            <div className="rounded-md border border-border bg-slate-950/30 p-3 text-xs text-text-secondary">
              {settings?.dbPath ?? ""}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Health({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-slate-950/30 p-3">
      <div className="flex items-center gap-2 text-text-secondary">
        <FolderCheck className="h-4 w-4 text-accent-green" />
        {label}
      </div>
      <span className="text-text-primary">{value}</span>
    </div>
  );
}
