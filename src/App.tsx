/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shield, LogIn, RefreshCw, AlertCircle, Mail, Lock } from 'lucide-react';
import { ArchiveProvider, useArchive } from './context/ArchiveContext';
import { REQUIRE_LOGIN } from './firebase';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { DocumentDetailModal } from './components/modals/DocumentDetailModal';
import { UploadWizardModal } from './components/modals/UploadWizardModal';
import { SpinningCoinsBackground } from './components/common/SpinningCoinsBackground';
import { FloatingAiChatbot } from './components/common/FloatingAiChatbot';
import { PremiumIntro } from './components/common/PremiumIntro';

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

const LoginGateScreen: React.FC = () => {
  const { signInWithGoogle, signInWithEmail, authError, language, theme, setLanguage } = useArchive();
  const [signingIn, setSigningIn] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [loginMode, setLoginMode] = useState<'google' | 'email'>('email');
  const [formErr, setFormErr] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    setFormErr(null);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setFormErr(err?.message || 'Google sign-in failed');
    } finally {
      setSigningIn(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !passInput) {
      setFormErr(language === 'ar' ? 'يرجى إدخال البريد الإلكتروني وكلمة المرور.' : 'Please enter email and password.');
      return;
    }
    setSigningIn(true);
    setFormErr(null);
    try {
      await signInWithEmail(emailInput, passInput);
    } catch (err: any) {
      setFormErr(err?.message || 'Email sign-in failed. Check credentials.');
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div
      className={`min-h-screen flex items-center justify-center p-6 transition-colors ${
        theme === 'dark' ? 'bg-[#080D0B] text-[#E6ECE8]' : 'bg-[#F5F7F5] text-[#29352E]'
      }`}
    >
      <div
        className={`max-w-md w-full rounded-3xl border p-8 shadow-2xl space-y-6 text-center ${
          theme === 'dark' ? 'bg-[#111916] border-[#D4AF37]/30' : 'bg-white border-[#DCE3DC]'
        }`}
      >
        <div className="flex justify-end">
          <button
            onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
            className="text-xs font-bold px-3 py-1 rounded-lg border border-[#D4AF37]/30 hover:bg-[#D4AF37]/10 cursor-pointer"
          >
            {language === 'ar' ? 'English' : 'العربية'}
          </button>
        </div>

        <div className="w-20 h-20 mx-auto rounded-full overflow-hidden border-2 border-[#D4AF37] shadow-lg bg-[#0B1410]">
          <img
            src="/assets/aistudio/Gemini_Generated_Image_ivtzjfivtzjfivtz_03db5d79.jpg"
            alt="FINARCH"
            className="w-full h-full object-cover object-[50.46%_49.87%] scale-[1.38]"
          />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4AF37]">
            <Shield className="w-4 h-4" />
            <span>FINARCH ENTERPRISE VAULT</span>
          </div>
          <h1 className="text-2xl font-black">
            {language === 'ar' ? 'تسجيل الدخول إلى الأرشيف' : 'Sign In to FINARCH Archive'}
          </h1>
          <p className={`text-xs leading-relaxed ${theme === 'dark' ? 'text-[#A3B1A9]' : 'text-[#626D65]'}`}>
            {language === 'ar'
              ? 'قم بتسجيل الدخول عبر البريد الإلكتروني وكلمة المرور أو حساب Google للوصول إلى الوثائق والأرشيف المعتمد.'
              : 'Sign in with your email and password or Google account to access the verified archive.'}
          </p>
        </div>

        {(authError || formErr) && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2 text-start">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{formErr || authError}</span>
          </div>
        )}

        <div className="flex rounded-xl p-1 bg-black/10 dark:bg-white/5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setLoginMode('email')}
            className={`flex-1 py-2 rounded-lg transition-all cursor-pointer ${
              loginMode === 'email' ? 'bg-[#176B45] text-white shadow-sm' : 'text-gray-400 hover:text-white'
            }`}
          >
            {language === 'ar' ? 'البريد وكلمة المرور' : 'Email & Password'}
          </button>
          <button
            type="button"
            onClick={() => setLoginMode('google')}
            className={`flex-1 py-2 rounded-lg transition-all cursor-pointer ${
              loginMode === 'google' ? 'bg-[#176B45] text-white shadow-sm' : 'text-gray-400 hover:text-white'
            }`}
          >
            Google
          </button>
        </div>

        {loginMode === 'email' ? (
          <form onSubmit={handleEmailLogin} className="space-y-4 text-start text-xs">
            <div>
              <label className="block font-bold mb-1 text-gray-400">
                {language === 'ar' ? 'البريد الإلكتروني للعمل' : 'Work Email'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute top-1/2 -translate-y-1/2 start-3" />
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="name@finarch.investments"
                  className={`w-full ps-9 pe-3 py-2.5 rounded-xl border outline-none font-mono ${
                    theme === 'dark' ? 'bg-[#080D0B] border-[#24382D] text-white' : 'bg-[#F6F8F5] border-[#DCE3DC]'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block font-bold mb-1 text-gray-400">
                {language === 'ar' ? 'كلمة المرور' : 'Password'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute top-1/2 -translate-y-1/2 start-3" />
                <input
                  type="password"
                  required
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full ps-9 pe-3 py-2.5 rounded-xl border outline-none ${
                    theme === 'dark' ? 'bg-[#080D0B] border-[#24382D] text-white' : 'bg-[#F6F8F5] border-[#DCE3DC]'
                  }`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={signingIn}
              className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#176B45] to-[#25A66A] hover:opacity-95 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-60 mt-2"
            >
              {signingIn ? <RefreshCw className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
              <span>{language === 'ar' ? 'تسجيل الدخول' : 'Sign In'}</span>
            </button>
          </form>
        ) : (
          <button
            onClick={handleGoogleLogin}
            disabled={signingIn}
            className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#176B45] to-[#25A66A] hover:opacity-95 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-60"
          >
            {signingIn ? <RefreshCw className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
            <span>{language === 'ar' ? 'المتابعة باستخدام Google' : 'Continue with Google'}</span>
          </button>
        )}
      </div>
    </div>
  );
};

const AppContent: React.FC = () => {
  const { activePage, theme, authError } = useArchive();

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
    <div
      className={`min-h-screen flex w-full transition-colors duration-200 select-none ${
        theme === 'dark' ? 'bg-[#080D0B] text-[#C5CEC8]' : 'bg-[#F5F7F5] text-[#303A34]'
      }`}
    >
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <SpinningCoinsBackground />
        <TopBar />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 relative z-10">
          <div className="max-w-7xl mx-auto">
            {authError && !REQUIRE_LOGIN && (
              <div className="mb-4 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-500 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}
            {renderActivePage()}
          </div>
        </main>
      </div>

      <FloatingAiChatbot />
      <DocumentDetailModal />
      <UploadWizardModal />
    </div>
  );
};

const AppRoot: React.FC = () => {
  const [hasEntered, setHasEntered] = useState(false);
  const { authReady, firebaseUser, currentUser } = useArchive();

  if (!hasEntered) {
    return <PremiumIntro onEnter={() => setHasEntered(true)} />;
  }

  if (REQUIRE_LOGIN) {
    if (!authReady) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#080D0B]">
          <RefreshCw className="w-8 h-8 text-[#25A66A] animate-spin" />
        </div>
      );
    }

    if (!firebaseUser || !currentUser) {
      return <LoginGateScreen />;
    }
  }

  return <AppContent />;
};

export default function App() {
  return (
    <ArchiveProvider>
      <AppRoot />
    </ArchiveProvider>
  );
}
