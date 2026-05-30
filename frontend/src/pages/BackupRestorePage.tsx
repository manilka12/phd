import * as React from "react";
import { ArchiveRestore, DatabaseBackup, HardDrive, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import type { AppSettings, BackupResult, VaultHealth } from "@/lib/types";

export function BackupRestorePage() {
  const [settings, setSettings] = React.useState<AppSettings | null>(null);
  const [health, setHealth] = React.useState<VaultHealth | null>(null);
  const [lastBackup, setLastBackup] = React.useState<BackupResult | null>(null);

  async function load() {
    const [nextSettings, nextHealth] = await Promise.all([api.getSettings(), api.verifyVaultHealth()]);
    setSettings(nextSettings);
    setHealth(nextHealth);
  }

  React.useEffect(() => {
    void load();
  }, []);

  async function createBackup() {
    const result = await api.backupDatabase();
    setLastBackup(result);
    await load();
  }

  return (
    <div className="space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Backup / Restore</h1>
          <p className="text-sm text-text-secondary">Database backup, vault verification, export readiness, and recovery notes.</p>
        </div>
        <Button onClick={() => void createBackup()}><DatabaseBackup className="h-4 w-4" />Create Backup</Button>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <StatusCard icon={HardDrive} label="Vault Root" value={settings?.vaultRoot || "Unknown"} />
        <StatusCard icon={ShieldCheck} label="Broken Links" value={String(health?.brokenLinks ?? 0)} />
        <StatusCard icon={ArchiveRestore} label="Last Backup" value={lastBackup?.createdAt || health?.databaseBackup || "Not created"} />
      </div>
      <Card>
        <CardHeader><CardTitle>Recovery Checklist</CardTitle></CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          <Info label="Database path" value={settings?.dbPath || "Unknown"} />
          <Info label="Unsynced vault entries" value={String(health?.unsyncedCount ?? 0)} />
          <Info label="Last sync" value={health?.lastSync || "Unknown"} />
          <Info label="Latest backup file" value={lastBackup?.path || "Create a backup to generate a file path."} />
        </CardContent>
      </Card>
    </div>
  );
}

function StatusCard({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return <Card><CardContent className="flex items-start gap-3 pt-5"><div className="rounded-lg border border-border bg-slate-950/30 p-2 text-accent-green"><Icon className="h-5 w-5" /></div><div className="min-w-0"><div className="text-xs font-medium uppercase tracking-wide text-text-secondary">{label}</div><div className="mt-1 break-all text-sm text-text-primary">{value}</div></div></CardContent></Card>;
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="rounded-md border border-border bg-slate-950/30 p-3"><div className="text-xs text-text-secondary">{label}</div><div className="mt-1 break-all text-sm text-text-primary">{value}</div></div>;
}
