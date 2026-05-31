import * as React from "react";
import { Chrome, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { api } from "@/lib/api";
import type { AppSettings, ChromeProfile } from "@/lib/types";

export function useChatGPTProfileGate() {
  const [open, setOpen] = React.useState(false);
  const [profiles, setProfiles] = React.useState<ChromeProfile[]>([]);
  const [settings, setSettings] = React.useState<AppSettings | null>(null);
  const resolver = React.useRef<((value: boolean) => void) | null>(null);

  const ensureChatGPTProfile = React.useCallback(async () => {
    const currentSettings = await api.getSettings();
    setSettings(currentSettings);
    if (currentSettings.preferredChromeProfileDir) {
      return true;
    }
    const discovered = await api.listChromeProfiles();
    if (!discovered.length) {
      return true;
    }
    setProfiles(discovered);
    setOpen(true);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  async function choose(profile: ChromeProfile) {
    const currentSettings = settings ?? await api.getSettings();
    const next = await api.updateSettings({
      vaultRoot: currentSettings.vaultRoot,
      preferredChromeProfileDir: profile.profileDir,
      preferredChromeProfileName: profile.name,
      preferredChromeProfileEmail: profile.email,
    });
    setSettings(next);
    setOpen(false);
    resolver.current?.(true);
    resolver.current = null;
  }

  function useDefaultBrowser() {
    setOpen(false);
    resolver.current?.(true);
    resolver.current = null;
  }

  const profileDialog = (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          resolver.current?.(true);
          resolver.current = null;
        }
      }}
      title="Choose Chrome Profile"
      maxWidthClassName="max-w-xl"
      footer={<Button variant="secondary" onClick={useDefaultBrowser}>Use Default Browser</Button>}
    >
      <div className="space-y-3">
        <div className="flex items-start gap-2 rounded-md border border-sky-400/30 bg-sky-400/10 p-3 text-sm text-sky-100">
          <Chrome className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Select the Chrome profile ChatGPT should open in. This is saved and can be changed later in Settings.</span>
        </div>
        <div className="grid gap-2">
          {profiles.map((profile) => (
            <button
              key={profile.profileDir}
              type="button"
              onClick={() => void choose(profile)}
              className="flex items-center justify-between gap-3 rounded-md border border-border bg-slate-950/40 p-3 text-left transition hover:border-sky-400/50"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-text-primary">{profile.name || profile.profileDir}</span>
                <span className="mt-0.5 block truncate text-xs text-text-secondary">{profile.email || profile.profileDir}</span>
              </span>
              <UserCheck className="h-4 w-4 shrink-0 text-accent-cyan" />
            </button>
          ))}
        </div>
      </div>
    </Dialog>
  );

  return { ensureChatGPTProfile, profileDialog };
}
