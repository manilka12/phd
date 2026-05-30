import * as React from "react";
import { Archive, DatabaseBackup, FolderOpen, HardDrive, ShieldCheck, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import type { AppSettings, VaultHealth } from "@/lib/types";

export function FileVaultPage() {
  const [settings, setSettings] = React.useState<AppSettings | null>(null);
  const [health, setHealth] = React.useState<VaultHealth | null>(null);
  const [message, setMessage] = React.useState("");

  const refresh = React.useCallback(() => {
    void api.getSettings().then(setSettings);
    void api.verifyVaultHealth().then(setHealth);
  }, []);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  async function runBackup() {
    const backup = await api.backupDatabase();
    setMessage(`Backup created: ${backup.path}`);
    refresh();
  }

  async function openVaultRoot() {
    const path = settings?.vaultRoot || health?.vaultLocation;
    if (!path) {
      setMessage("Vault path is not configured yet. Open Settings to choose a vault root.");
      return;
    }
    await api.openPath(path).catch(() => setMessage("Vault folder was not found on disk."));
  }

  return (
    <div className="space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">File Vault</h1>
          <p className="text-sm text-text-secondary">Vault location, sync status, database backups, and folder mirror health.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={refresh}>
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button variant="secondary" onClick={() => void runBackup()}>
            <DatabaseBackup className="h-4 w-4" />
            Backup Database
          </Button>
          <Button onClick={() => void openVaultRoot()}>
            <FolderOpen className="h-4 w-4" />
            Open Vault
          </Button>
        </div>
      </div>

      {message ? <div className="rounded-md border border-border bg-slate-950/30 p-3 text-sm text-text-secondary">{message}</div> : null}

      <div className="grid gap-5 xl:grid-cols-3">
        <StatusCard icon={HardDrive} label="Vault Root" value={settings?.vaultRoot || health?.vaultLocation || "Not configured"} />
        <StatusCard icon={ShieldCheck} label="Folder Mirror" value={health?.folderMirror || "Unknown"} />
        <StatusCard icon={Archive} label="Database Backup" value={health?.databaseBackup || "Unknown"} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Vault Health Details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          <InfoLine label="Last Sync" value={health?.lastSync || "Unknown"} />
          <InfoLine label="Unsynced Files" value={String(health?.unsyncedCount ?? 0)} />
          <InfoLine label="Broken Links" value={String(health?.brokenLinks ?? 0)} />
          <InfoLine label="Database Path" value={settings?.dbPath || "Unknown"} />
        </CardContent>
      </Card>
    </div>
  );
}

function StatusCard({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <Card>
      <CardContent className="flex items-start gap-3 pt-5">
        <div className="rounded-lg border border-border bg-slate-950/30 p-2 text-accent-blue">
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-medium uppercase tracking-wide text-text-secondary">{label}</div>
          <div className="mt-1 break-all text-sm text-text-primary">{value}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function InfoLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-slate-950/30 p-3">
      <div className="text-xs text-text-secondary">{label}</div>
      <div className="mt-1 break-all text-sm text-text-primary">{value}</div>
    </div>
  );
}
