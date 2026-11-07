/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArchiveProvider, useArchive } from './context/ArchiveContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { DocumentDetailModal } from './components/modals/DocumentDetailModal';
import { UploadWizardModal } from './components/modals/UploadWizardModal';
import { PdfViewerModal } from './components/modals/PdfViewerModal';
import { SpinningCoinsBackground } from './components/common/SpinningCoinsBackground';
import { FloatingAiChatbot } from './components/common/FloatingAiChatbot';

// Pages
import { DashboardPage } from './pages/DashboardPage';
import { AllDocumentsPage } from './pages/AllDocumentsPage';
import { ContractsPage } from './pages/ContractsPage';
import { FinancialReportsPage } from './pages/FinancialReportsPage';
import { InvoicesPage } from './pages/InvoicesPage';
import { BoardDecisionsPage } from './pages/BoardDecisionsPage';
import { CorrespondencePage } from './pages/CorrespondencePage';
import { ArchiveRegistryPage } from './pages/ArchiveRegistryPage';
import { TrashPage } from './pages/TrashPage';
import { TasksApprovalsPage } from './pages/TasksApprovalsPage';
import { SmartSearchPage } from './pages/SmartSearchPage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { ReportsAnalyticsPage } from './pages/ReportsAnalyticsPage';
import { UsersPermissionsPage } from './pages/UsersPermissionsPage';
import { SettingsPage } from './pages/SettingsPage';

const AppContent: React.FC = () => {
  const { activePage, theme } = useArchive();

  const renderActivePage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'all_documents':
        return <AllDocumentsPage />;
      case 'contracts':
        return <ContractsPage />;
      case 'financial':
        return <FinancialReportsPage />;
      case 'invoices':
        return <InvoicesPage />;
      case 'board_decisions':
        return <BoardDecisionsPage />;
      case 'correspondence':
        return <CorrespondencePage />;
      case 'archive_registry':
        return <ArchiveRegistryPage />;
      case 'trash':
        return <TrashPage />;
      case 'tasks':
        return <TasksApprovalsPage />;
      case 'smart_search':
        return <SmartSearchPage />;
      case 'ai_assistant':
        return <AiAssistantPage />;
      case 'reports_analytics':
        return <ReportsAnalyticsPage />;
      case 'users':
        return <UsersPermissionsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className={`min-h-screen flex w-full transition-colors duration-200 select-none ${
      theme === 'dark' 
        ? 'bg-[#080D0B] text-[#C5CEC8]' 
        : 'bg-[#F5F7F5] text-[#303A34]'
    }`}>
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <SpinningCoinsBackground />
        <TopBar />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 relative z-10">
          <div className="max-w-7xl mx-auto">
            {renderActivePage()}
          </div>
        </main>
      </div>

      {/* Floating Smart AI Chatbot */}
      <FloatingAiChatbot />

      {/* Global Interactive Modals */}
      <DocumentDetailModal />
      <UploadWizardModal />
      <PdfViewerModal />
    </div>
  );
};

export default function App() {
  return (
    <ArchiveProvider>
      <AppContent />
    </ArchiveProvider>
  );
}
