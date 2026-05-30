import * as React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  ArchiveRestore,
  Bell,
  CheckSquare,
  ChevronDown,
  DatabaseBackup,
  FileJson,
  FileText,
  FolderKanban,
  GraduationCap,
  HardDrive,
  LayoutDashboard,
  Library,
  Mail,
  Plus,
  Search,
  Settings,
  UserRoundSearch,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { EmailUpdate } from "@/lib/types";

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: number;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

type NavCounts = {
  applications: number;
  tasks: number;
  professors: number;
  emails: number;
};

function buildNavGroups(counts: NavCounts): NavGroup[] {
  return [
    {
      label: "Work",
      items: [
        { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        { label: "Applications", href: "/applications", icon: FolderKanban, badge: counts.applications },
        { label: "Tasks", href: "/tasks", icon: CheckSquare, badge: counts.tasks },
      ],
    },
    {
      label: "Research",
      items: [
        { label: "Universities", href: "/universities", icon: GraduationCap },
        { label: "Professors", href: "/professors", icon: UserRoundSearch, badge: counts.professors },
        { label: "Papers", href: "/papers", icon: Library },
      ],
    },
    {
      label: "Materials",
      items: [
        { label: "Documents", href: "/documents", icon: FileText },
        { label: "Emails", href: "/emails", icon: Mail, badge: counts.emails },
        { label: "CV Versions", href: "/documents/cv", icon: FileText },
        { label: "SOP Versions", href: "/documents/sop", icon: FileText },
        { label: "Proposals", href: "/documents/proposals", icon: FileText },
      ],
    },
    {
      label: "System",
      items: [
        { label: "Search", href: "/search", icon: Search },
        { label: "Smart Import", href: "/import", icon: FileJson },
        { label: "Prompt Library", href: "/prompt-library", icon: FileJson },
        { label: "File Vault", href: "/file-vault", icon: HardDrive },
        { label: "Backup / Restore", href: "/backup-restore", icon: DatabaseBackup },
        { label: "Mail Sync", href: "/mail-sync", icon: Mail },
        { label: "Settings", href: "/settings", icon: Settings },
      ],
    },
  ];
}

const quickAdds = [
  { label: "New Application", href: "/applications", icon: FolderKanban },
  { label: "New University", href: "/universities", icon: GraduationCap },
  { label: "New Professor", href: "/professors", icon: UserRoundSearch },
  { label: "New Paper", href: "/papers", icon: Library },
  { label: "New Document Version", href: "/documents", icon: FileText },
  { label: "New Task", href: "/tasks", icon: CheckSquare },
  { label: "Track Email", href: "/emails", icon: Mail },
  { label: "Paste AI JSON", href: "/import", icon: FileJson },
];

export function AppShell() {
  const [query, setQuery] = React.useState("");
  const [quickOpen, setQuickOpen] = React.useState(false);
  const [bellOpen, setBellOpen] = React.useState(false);
  const [emailUpdates, setEmailUpdates] = React.useState<EmailUpdate[]>([]);
  const [counts, setCounts] = React.useState<NavCounts>({ applications: 0, tasks: 0, professors: 0, emails: 0 });
  const navigate = useNavigate();

  React.useEffect(() => {
    async function loadShellData() {
      const [dashboard, folders, tasks, professors, emails] = await Promise.all([
        api.getDashboard(),
        api.listApplicationFolders(),
        api.listTasks(),
        api.listProfessors(),
        api.listEmails(),
      ]);
      setEmailUpdates(dashboard.emailUpdates ?? []);
      setCounts({
        applications: folders.filter((folder) => !["Archived", "Closed"].includes(folder.status)).length,
        tasks: tasks.filter((task) => !["done", "cancelled"].includes((task.status || "").toLowerCase())).length,
        professors: professors.length,
        emails: emails.filter((email) => ["received", "unread"].includes((email.status || "").toLowerCase())).length || (dashboard.emailUpdates ?? []).length,
      });
    }
    void loadShellData();
    const interval = setInterval(() => {
      void loadShellData().catch(() => {
        void api.getDashboard().then((dashboard) => {
          setEmailUpdates(dashboard.emailUpdates ?? []);
        });
      });
    }, 60_000);
    return () => clearInterval(interval);
  }, []);

  const navGroups = React.useMemo(() => buildNavGroups(counts), [counts]);

  React.useEffect(() => {
    function closeMenus(event: MouseEvent) {
      const target = event.target as HTMLElement;
      if (!target.closest("[data-shell-popover]")) {
        setQuickOpen(false);
        setBellOpen(false);
      }
    }
    window.addEventListener("mousedown", closeMenus);
    return () => window.removeEventListener("mousedown", closeMenus);
  }, []);

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/search");
    }
  }

  function goQuickAdd(href: string) {
    setQuickOpen(false);
    navigate(href);
  }

  return (
    <div className="grid h-screen grid-cols-[16rem_1fr] bg-background text-text-primary">
      <aside className="flex min-h-0 flex-col border-r border-border bg-slate-950/80">
        <div className="flex h-16 items-center gap-3 border-b border-border px-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-accent-blue text-slate-950">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">PhD Command Center</div>
            <div className="truncate text-xs text-text-secondary">Local workspace</div>
          </div>
        </div>
        <nav className="min-h-0 flex-1 overflow-y-auto p-2">
          {navGroups.map((group) => (
            <div key={group.label} className="mb-4 last:mb-0">
              <div className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">{group.label}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.href}
                    to={item.href}
                    className={({ isActive }) =>
                      cn(
                        "mb-1 flex h-9 items-center gap-3 rounded-md px-3 text-sm text-text-secondary transition hover:bg-slate-800/80 hover:text-text-primary",
                        isActive && "border-l-2 border-sky-400 bg-slate-800/80 text-text-primary",
                      )
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.badge && item.badge > 0 ? <span className="rounded-full bg-sky-400/20 px-1.5 text-[10px] font-mono text-sky-300">{item.badge}</span> : null}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>
      <div className="grid min-h-0 grid-rows-[4rem_1fr]">
        <header className="relative z-[200] flex items-center gap-3 border-b border-border bg-background/80 px-5 backdrop-blur">
          <form onSubmit={submitSearch} className="relative max-w-2xl flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input
              className="pl-9"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search everything: universities, professors, applications, papers, documents"
            />
          </form>
          <div className="relative" data-shell-popover>
            <button
              type="button"
              onClick={() => setQuickOpen((open) => !open)}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-surface px-3 text-sm text-text-primary transition hover:border-sky-400/50"
            >
              <Plus className="h-4 w-4" /> Quick Add <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {quickOpen ? (
              <div className="absolute right-0 z-[500] mt-2 w-64 rounded-xl border border-border bg-slate-950 p-2 shadow-2xl">
                {quickAdds.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      type="button"
                      key={item.label}
                      onClick={() => goQuickAdd(item.href)}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-slate-300 transition hover:bg-slate-800 hover:text-slate-50"
                    >
                      <Icon className="h-4 w-4" /> {item.label}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
          <div className="relative" data-shell-popover>
            <button
              type="button"
              onClick={() => setBellOpen((open) => !open)}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface text-slate-300 hover:border-sky-400/50"
            >
              <Bell className="h-4 w-4" />
              {emailUpdates.length > 0 ? (
                <span className="absolute -right-1 -top-1 rounded-full bg-sky-400 px-1 text-[10px] font-mono text-slate-950">{emailUpdates.length}</span>
              ) : null}
            </button>
            {bellOpen ? (
              <div className="absolute right-0 z-[500] mt-2 max-h-[26rem] w-80 overflow-y-auto rounded-xl border border-border bg-slate-950 p-2 shadow-2xl">
                <div className="mb-2 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-500">Recent Email Updates</div>
                {emailUpdates.length > 0 ? (
                  emailUpdates.map((update, index) => (
                    <button
                      type="button"
                      key={`${update.title}-${index}`}
                      onClick={() => {
                        setBellOpen(false);
                        if (update.threadId) navigate(`/emails/threads/${update.threadId}`);
                        else if (update.folderId) navigate(`/applications/${update.folderId}`);
                        else if (update.professorId) navigate(`/professors/${update.professorId}`);
                      }}
                      className="flex w-full flex-col gap-0.5 rounded-lg px-3 py-2 text-left transition hover:bg-slate-800"
                    >
                      <span className="truncate text-sm text-text-primary">{update.title}</span>
                      <span className="flex items-center gap-2 text-xs text-text-secondary">
                        <span>{update.context}</span>
                        <span>·</span>
                        <span>{formatDate(update.occurredAt)}</span>
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="px-3 py-4 text-center text-sm text-text-secondary">No email updates yet.</div>
                )}
              </div>
            ) : null}
          </div>
          <div className="hidden items-center gap-2 rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-text-secondary xl:flex">
            <ArchiveRestore className="h-3.5 w-3.5 text-accent-green" /> Vault healthy
          </div>
        </header>
        <main className="min-h-0 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
