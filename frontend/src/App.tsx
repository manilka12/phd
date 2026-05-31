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
import { routePaths } from "@/lib/navigation";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to={routePaths.dashboard} replace />} />
        <Route path={routePaths.dashboard} element={<DashboardPage />} />
        <Route path={routePaths.search} element={<SearchPage />} />
        <Route path={routePaths.applications} element={<ApplicationFoldersPage />} />
        <Route path={`${routePaths.applications}/:id`} element={<ApplicationFolderDetailPage />} />
        <Route path={routePaths.folders} element={<Navigate to={routePaths.applications} replace />} />
        <Route path={`${routePaths.folders}/:id`} element={<ApplicationFolderDetailRedirect />} />
        <Route path={routePaths.universities} element={<UniversitiesPage />} />
        <Route path={`${routePaths.universities}/:id`} element={<UniversityDetailPage />} />
        <Route path={routePaths.professors} element={<ProfessorsPage />} />
        <Route path={`${routePaths.professors}/:id`} element={<ProfessorDetailPage />} />
        <Route path={routePaths.programs} element={<EntityRecordsPage kind="programs" title="Programs" />} />
        <Route path={`${routePaths.programs}/:id`} element={<ProgramDetailPage />} />
        <Route path={routePaths.labs} element={<EntityRecordsPage kind="labs" title="Labs" />} />
        <Route path={`${routePaths.labs}/:id`} element={<LabDetailPage />} />
        <Route path={routePaths.papers} element={<EntityRecordsPage kind="papers" title="Papers" />} />
        <Route path={`${routePaths.papers}/:id`} element={<PaperDetailPage />} />
        <Route path={routePaths.documents} element={<DocumentsPage />} />
        <Route path={routePaths.documentCV} element={<CVPage />} />
        <Route path={routePaths.documentSOP} element={<SOPPage />} />
        <Route path={routePaths.documentProposals} element={<ProposalPage />} />
        <Route path={`${routePaths.documents}/:id`} element={<DocumentDetailPage />} />
        <Route path={routePaths.emails} element={<EmailsPage />} />
        <Route path={`${routePaths.emailThreads}/:id`} element={<EmailThreadPage />} />
        <Route path={routePaths.mailSync} element={<MailSyncPage />} />
        <Route path={routePaths.scholarships} element={<EntityRecordsPage kind="scholarships" title="Scholarships" />} />
        <Route path={`${routePaths.scholarships}/:id`} element={<ScholarshipDetailPage />} />
        <Route path={routePaths.tasks} element={<TasksPage />} />
        <Route path={routePaths.import} element={<ImportPage />} />
        <Route path={routePaths.promptLibrary} element={<PromptLibraryPage />} />
        <Route path={routePaths.fileVault} element={<FileVaultPage />} />
        <Route path={routePaths.backupRestore} element={<BackupRestorePage />} />
        <Route path={routePaths.settings} element={<SettingsPage />} />
      </Route>
    </Routes>
  );
}

function ApplicationFolderDetailRedirect() {
  return <Navigate to={window.location.pathname.replace(/^\/folders/, routePaths.applications)} replace />;
}
