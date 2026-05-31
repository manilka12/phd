import {
  CheckSquare,
  DatabaseBackup,
  FileJson,
  FileText,
  FolderKanban,
  GraduationCap,
  HardDrive,
  LayoutDashboard,
  Library,
  Mail,
  Search,
  Settings,
  UserRoundSearch,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const routePaths = {
  dashboard: "/dashboard",
  search: "/search",
  applications: "/applications",
  folders: "/folders",
  universities: "/universities",
  professors: "/professors",
  programs: "/programs",
  labs: "/labs",
  papers: "/papers",
  documents: "/documents",
  documentCV: "/documents/cv",
  documentSOP: "/documents/sop",
  documentProposals: "/documents/proposals",
  emails: "/emails",
  emailThreads: "/emails/threads",
  mailSync: "/mail-sync",
  scholarships: "/scholarships",
  tasks: "/tasks",
  import: "/import",
  promptLibrary: "/prompt-library",
  fileVault: "/file-vault",
  backupRestore: "/backup-restore",
  settings: "/settings",
} as const;

export type NavCounts = {
  applications: number;
  tasks: number;
  professors: number;
  emails: number;
};

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: number;
};

export function buildNavGroups(counts: NavCounts): { label: string; items: NavItem[] }[] {
  return [
    { label: "Work", items: [
      { label: "Dashboard", href: routePaths.dashboard, icon: LayoutDashboard },
      { label: "Applications", href: routePaths.applications, icon: FolderKanban, badge: counts.applications },
      { label: "Tasks", href: routePaths.tasks, icon: CheckSquare, badge: counts.tasks },
    ] },
    { label: "Research", items: [
      { label: "Universities", href: routePaths.universities, icon: GraduationCap },
      { label: "Professors", href: routePaths.professors, icon: UserRoundSearch, badge: counts.professors },
      { label: "Papers", href: routePaths.papers, icon: Library },
    ] },
    { label: "Materials", items: [
      { label: "Documents", href: routePaths.documents, icon: FileText },
      { label: "Emails", href: routePaths.emails, icon: Mail, badge: counts.emails },
      { label: "CV Versions", href: routePaths.documentCV, icon: FileText },
      { label: "SOP Versions", href: routePaths.documentSOP, icon: FileText },
      { label: "Proposals", href: routePaths.documentProposals, icon: FileText },
    ] },
    { label: "System", items: [
      { label: "Search", href: routePaths.search, icon: Search },
      { label: "Smart Import", href: routePaths.import, icon: FileJson },
      { label: "Prompt Library", href: routePaths.promptLibrary, icon: FileJson },
      { label: "File Vault", href: routePaths.fileVault, icon: HardDrive },
      { label: "Backup / Restore", href: routePaths.backupRestore, icon: DatabaseBackup },
      { label: "Mail Sync", href: routePaths.mailSync, icon: Mail },
      { label: "Settings", href: routePaths.settings, icon: Settings },
    ] },
  ];
}

export const quickAdds: NavItem[] = [
  { label: "New Application", href: routePaths.applications, icon: FolderKanban },
  { label: "New University", href: routePaths.universities, icon: GraduationCap },
  { label: "New Professor", href: routePaths.professors, icon: UserRoundSearch },
  { label: "New Paper", href: routePaths.papers, icon: Library },
  { label: "New Document Version", href: routePaths.documents, icon: FileText },
  { label: "New Task", href: routePaths.tasks, icon: CheckSquare },
  { label: "Track Email", href: routePaths.emails, icon: Mail },
  { label: "Paste AI JSON", href: routePaths.import, icon: FileJson },
];
