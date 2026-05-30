import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { ApplicationFolderDetailPage } from "@/pages/ApplicationFolderDetailPage";
import { ApplicationFoldersPage } from "@/pages/ApplicationFoldersPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { FileVaultPage } from "@/pages/FileVaultPage";
import { DocumentsPage } from "@/pages/DocumentsPage";
import { BackupRestorePage } from "@/pages/BackupRestorePage";
import { CVPage, DocumentDetailPage, ProposalPage, SOPPage } from "@/pages/DocumentWorkspacePage";
import { MailSyncPage } from "@/pages/MailSyncPage";
import { EmailsPage } from "@/pages/EmailsPage";
import { EmailThreadPage } from "@/pages/EmailThreadPage";
import { ImportPage } from "@/pages/ImportPage";
import { PaperDetailPage } from "@/pages/PaperDetailPage";
import { PromptLibraryPage } from "@/pages/PromptLibraryPage";
import { EntityRecordsPage, UniversitiesPage } from "@/pages/EntityListPage";
import { LabDetailPage } from "@/pages/LabDetailPage";
import { ProfessorDetailPage } from "@/pages/ProfessorDetailPage";
import { ProgramDetailPage } from "@/pages/ProgramDetailPage";
import { ScholarshipDetailPage } from "@/pages/ScholarshipDetailPage";
import { UniversityDetailPage } from "@/pages/UniversityDetailPage";
import { ProfessorsPage } from "@/pages/ProfessorsPage";
import { SearchPage } from "@/pages/SearchPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { TasksPage } from "@/pages/TasksPage";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/applications" element={<ApplicationFoldersPage />} />
        <Route path="/applications/:id" element={<ApplicationFolderDetailPage />} />
        <Route path="/folders" element={<Navigate to="/applications" replace />} />
        <Route path="/folders/:id" element={<ApplicationFolderDetailRedirect />} />
        <Route path="/universities" element={<UniversitiesPage />} />
        <Route path="/universities/:id" element={<UniversityDetailPage />} />
        <Route path="/professors" element={<ProfessorsPage />} />
        <Route path="/professors/:id" element={<ProfessorDetailPage />} />
        <Route path="/programs" element={<EntityRecordsPage kind="programs" title="Programs" />} />
        <Route path="/programs/:id" element={<ProgramDetailPage />} />
        <Route path="/labs" element={<EntityRecordsPage kind="labs" title="Labs" />} />
        <Route path="/labs/:id" element={<LabDetailPage />} />
        <Route path="/papers" element={<EntityRecordsPage kind="papers" title="Papers" />} />
        <Route path="/papers/:id" element={<PaperDetailPage />} />
        <Route path="/documents" element={<DocumentsPage />} />
        <Route path="/documents/cv" element={<CVPage />} />
        <Route path="/documents/sop" element={<SOPPage />} />
        <Route path="/documents/proposals" element={<ProposalPage />} />
        <Route path="/documents/:id" element={<DocumentDetailPage />} />
        <Route path="/emails" element={<EmailsPage />} />
        <Route path="/emails/threads/:id" element={<EmailThreadPage />} />
        <Route path="/mail-sync" element={<MailSyncPage />} />
        <Route path="/scholarships" element={<EntityRecordsPage kind="scholarships" title="Scholarships" />} />
        <Route path="/scholarships/:id" element={<ScholarshipDetailPage />} />
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/import" element={<ImportPage />} />
        <Route path="/prompt-library" element={<PromptLibraryPage />} />
        <Route path="/file-vault" element={<FileVaultPage />} />
        <Route path="/backup-restore" element={<BackupRestorePage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  );
}

function ApplicationFolderDetailRedirect() {
  return <Navigate to={window.location.pathname.replace(/^\/folders/, "/applications")} replace />;
}
