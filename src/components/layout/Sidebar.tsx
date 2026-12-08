/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useArchive } from '../../context/ArchiveContext';
import {
  LayoutDashboard,
  Files,
  FileSignature,
  BarChart3,
  Receipt,
  Landmark,
  Mail,
  Archive,
  Trash2,
  CheckSquare,
  Search,
  Sparkles,
  PieChart,
  Users,
  Settings as SettingsIcon,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  X,
  Plus,
} from 'lucide-react';

interface NavSubItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
  badge?: number;
  glow?: boolean;
}

interface NavSection {
  header?: string;
  items?: NavSubItem[];
}

export const Sidebar: React.FC = () => {
  const {
    activePage,
    setActivePage,
    t,
    language,
    theme,
    currentUser,
    approvedDocuments,
    pendingReviewDocuments,
    mySubmissions,
    deletedDocuments,
    setIsUploadModalOpen,
    isMobileSidebarOpen,
    setIsMobileSidebarOpen,
    isSidebarCollapsed,
    setIsSidebarCollapsed,
    toggleSidebarCollapsed,
    settings,
  } = useArchive();

  if (!currentUser) return null;

  const collapsed = isSidebarCollapsed;
  const setCollapsed = (val?: boolean) => {
    if (typeof val === 'boolean') {
      setIsSidebarCollapsed(val);
    } else {
      toggleSidebarCollapsed();
    }
  };

  const rejectedCount = mySubmissions.filter((d) => d.status === 'rejected').length;
  const tasksBadgeCount = pendingReviewDocuments.length + rejectedCount;

  const navItems: NavSection[] = [
    {
      header: language === 'ar' ? 'الرئيسية' : 'Home',
      items: [{ id: 'dashboard', label: t.dashboard, icon: LayoutDashboard }],
    },
    {
      header: language === 'ar' ? 'إدارة الأرشيف' : 'Archive Management',
      items: [
        { id: 'all_documents', label: t.allDocuments, icon: Files, count: approvedDocuments.length },
        {
          id: 'contracts',
          label: t.contracts,
          icon: FileSignature,
          count: approvedDocuments.filter((d) => d.category === 'contracts').length,
        },
        {
          id: 'financial',
          label: t.financialReports,
          icon: BarChart3,
          count: approvedDocuments.filter((d) => d.category === 'financial').length,
        },
        {
          id: 'invoices',
          label: t.invoices,
          icon: Receipt,
          count: approvedDocuments.filter((d) => d.category === 'invoices').length,
        },
        {
          id: 'board_decisions',
          label: t.boardDecisions,
          icon: Landmark,
          count: approvedDocuments.filter((d) => d.category === 'board_decisions').length,
        },
        {
          id: 'correspondence',
          label: t.correspondence,
          icon: Mail,
          count: approvedDocuments.filter((d) => d.category === 'correspondence').length,
        },
        {
          id: 'archive_registry',
          label: t.archiveRegistry,
          icon: Archive,
          count: approvedDocuments.filter((d) => d.category === 'archive_registry').length,
        },
        { id: 'trash', label: t.trash, icon: Trash2, count: deletedDocuments.length },
      ],
    },
    {
      header: language === 'ar' ? 'العمل والمهام' : 'Work & Tasks',
      items: [
        {
          id: 'tasks',
          label: t.tasksAndApprovals,
          icon: CheckSquare,
          badge: tasksBadgeCount > 0 ? tasksBadgeCount : undefined,
        },
      ],
    },
    {
      header: language === 'ar' ? 'الذكاء الاصطناعي' : 'Artificial Intelligence',
      items: [
        { id: 'smart_search', label: t.smartSearch, icon: Search },
        { id: 'ai_assistant', label: t.aiAssistant, icon: Sparkles, glow: true },
      ],
    },
    {
      header: language === 'ar' ? 'التقارير' : 'Reports',
      items: [{ id: 'reports_analytics', label: t.reportsAnalytics, icon: PieChart }],
    },
    {
      header: language === 'ar' ? 'إدارة النظام' : 'System Governance',
      items: [
        { id: 'users', label: t.usersPermissions, icon: Users },
        { id: 'settings', label: t.settings, icon: SettingsIcon },
      ],
    },
  ];

  const handleNavClick = (pageId: string) => {
    setActivePage(pageId);
    if (isMobileSidebarOpen) {
      setIsMobileSidebarOpen(false);
    }
  };

  return (
    <>
      {isMobileSidebarOpen && (
        <div
          onClick={() => setIsMobileSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm md:hidden animate-in fade-in duration-200"
        />
      )}

      <aside
        style={{ perspective: '1200px' }}
        className={`flex flex-col shrink-0 transition-all duration-300 ease-in-out select-none border-e z-50 ${
          isMobileSidebarOpen
            ? 'fixed inset-y-0 start-0 w-72 shadow-2xl translate-x-0 pointer-events-auto'
            : 'max-md:fixed max-md:inset-y-0 max-md:start-0 max-md:w-72 max-md:rtl:translate-x-full max-md:ltr:-translate-x-full max-md:pointer-events-none md:static md:translate-x-0 md:transform-none md:pointer-events-auto'
        } ${collapsed ? 'md:w-20' : 'md:w-72'} ${
          theme === 'dark'
            ? 'bg-[#080D0B]/95 backdrop-blur-xl border-[#24382D] text-[#A6B7AC] shadow-[10px_0_30px_rgba(0,0,0,0.6)]'
            : 'bg-[#FFFFFF]/95 backdrop-blur-xl border-[#DCE3DC] text-[#29352E] shadow-[10px_0_30px_rgba(23,107,69,0.08)]'
        }`}
      >
        {/* Brand Header */}
        <div
          className={`flex items-center justify-between p-4 border-b h-20 relative overflow-hidden ${
            theme === 'dark' ? 'border-[#24382D] bg-[#0E1713]/80' : 'border-[#DCE3DC] bg-[#F6F8F5]/80'
          }`}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#176B45]/10 via-[#D4AF37]/10 to-transparent pointer-events-none" />

          {!collapsed ? (
            <div
              className="flex items-center gap-3 overflow-hidden cursor-pointer relative z-10"
              onClick={() => handleNavClick('dashboard')}
            >
              <div className="relative w-11 h-11 shrink-0 rounded-full overflow-hidden shadow-md ring-1 ring-[#B18A35]/40 dark:ring-[#D4AF37]/40 bg-[#0B1410] flex items-center justify-center transform transition-transform hover:scale-105 duration-300">
                <img
                  src="/assets/aistudio/Gemini_Generated_Image_ivtzjfivtzjfivtz_03db5d79.jpg"
                  alt="FINARCH Investments"
                  className="w-full h-full object-cover object-[50.46%_49.87%] scale-[1.38] rounded-full"
                />
              </div>
              <div className="flex flex-col truncate">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-base tracking-wider text-[#29352E] dark:text-white drop-shadow-xs">
                    FINARCH
                  </span>
                  <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-[#176B45]/20 text-[#176B45] dark:text-[#25A66A] border border-[#176B45]/40 shadow-xs">
                    Vault
                  </span>
                </div>
                <span className="text-xs text-[#626D65] dark:text-[#C5CEC8] font-medium truncate">
                  {language === 'ar' ? settings.companyNameAr : settings.companyNameEn}
                </span>
              </div>
            </div>
          ) : (
            <div className="mx-auto cursor-pointer relative z-10" onClick={() => setCollapsed(false)}>
              <div className="w-10 h-10 rounded-full overflow-hidden ring-1 ring-[#B18A35]/40 dark:ring-[#D4AF37]/40 shadow-md bg-[#0B1410] transform hover:scale-110 transition-transform">
                <img
                  src="/assets/aistudio/Gemini_Generated_Image_ivtzjfivtzjfivtz_03db5d79.jpg"
                  alt="FINARCH Investments"
                  className="w-full h-full object-cover object-[50.46%_49.87%] scale-[1.38] rounded-full"
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-1 relative z-10">
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden md:block p-1.5 rounded-lg transition-colors hover:bg-[#176B45]/20 text-slate-400 hover:text-[#176B45] dark:hover:text-[#25A66A] cursor-pointer"
              title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {language === 'ar' ? (
                collapsed ? (
                  <ChevronLeft className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )
              ) : collapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>

            <button
              onClick={() => setIsMobileSidebarOpen(false)}
              className="md:hidden p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:text-gray-400 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick Upload Action Button */}
        {!collapsed && (
          <div className="px-3 pt-3">
            <button
              onClick={() => {
                setIsUploadModalOpen(true);
                if (isMobileSidebarOpen) setIsMobileSidebarOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs rounded-2xl transition-all font-bold shadow-md cursor-pointer bg-gradient-to-r from-[#176B45] to-[#25A66A] hover:brightness-110 text-white active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span className="truncate">{t.uploadDoc}</span>
            </button>
          </div>
        )}

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4 scrollbar-none">
          {navItems.map((section, sIdx) => {
            if ('header' in section && section.items) {
              return (
                <div key={sIdx} className="space-y-1">
                  {!collapsed && (
                    <p className="px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#78847B] dark:text-[#A6B7AC]/70">
                      {section.header}
                    </p>
                  )}
                  {section.items.map((item) => {
                    const isActive = activePage === item.id;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleNavClick(item.id)}
                        title={collapsed ? item.label : undefined}
                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition-all duration-200 group relative cursor-pointer transform hover:translate-x-1 ${
                          isActive
                            ? 'bg-gradient-to-r from-[#176B45] via-[#25A66A] to-[#176B45] text-white font-bold shadow-lg shadow-[#176B45]/30 ring-1 ring-[#D4AF37]/50'
                            : theme === 'dark'
                              ? 'text-[#A6B7AC] hover:bg-[#132019] hover:text-white hover:border-[#24382D] border border-transparent'
                              : 'text-[#29352E] hover:bg-[#F0F3F0] hover:text-[#176B45] hover:border-[#DCE3DC] border border-transparent'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 shadow-xs ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : theme === 'dark'
                                ? 'bg-[#0E1713] text-[#25A66A] border border-[#24382D]'
                                : 'bg-[#E5EEE7] text-[#176B45] border border-[#176B45]/20'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>

                        {!collapsed && <span className="flex-1 text-start truncate">{item.label}</span>}

                        {!collapsed && item.count !== undefined && (
                          <span
                            className={`text-[11px] font-mono px-2 py-0.5 rounded-lg font-bold ${
                              isActive
                                ? 'bg-black/25 text-white'
                                : theme === 'dark'
                                  ? 'bg-[#132019] text-[#A6B7AC] border border-[#24382D]'
                                  : 'bg-[#F0F3F0] text-[#29352E] border border-[#DCE3DC]'
                            }`}
                          >
                            {item.count}
                          </span>
                        )}

                        {!collapsed && item.badge !== undefined && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 animate-pulse shadow-xs">
                            {item.badge}
                          </span>
                        )}

                        {!collapsed && item.glow && !isActive && (
                          <span className="w-2 h-2 rounded-full bg-[#B18A35] dark:bg-[#D4AF37] animate-ping" />
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            }
            return null;
          })}
        </div>

        {/* Authenticated User Card */}
        <div
          className={`p-3 border-t ${
            theme === 'dark' ? 'bg-[#0E1713]/80 border-[#24382D]' : 'bg-[#F6F8F5]/80 border-[#DCE3DC]'
          }`}
        >
          <div
            onClick={() => handleNavClick('users')}
            className={`flex items-center gap-3 p-2.5 rounded-2xl transition-all cursor-pointer group border border-transparent ${
              theme === 'dark'
                ? 'hover:bg-[#132019] hover:border-[#24382D]'
                : 'hover:bg-white hover:border-[#DCE3DC] shadow-xs'
            }`}
            title={language === 'ar' ? currentUser.nameAr : currentUser.nameEn}
          >
            <div className="relative w-10 h-10 shrink-0 rounded-full overflow-hidden border-2 border-[#B18A35] dark:border-[#D4AF37] shadow-md group-hover:scale-105 transition-transform bg-[#176B45] flex items-center justify-center text-white font-black text-xs">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.nameEn}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{(currentUser.nameAr || 'U').slice(0, 2)}</span>
              )}
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-[#080D0B]" />
            </div>

            {!collapsed && (
              <div className="flex-1 truncate">
                <div className="flex items-center gap-1">
                  <span className="font-black text-xs truncate text-[#29352E] dark:text-white">
                    {language === 'ar' ? currentUser.nameAr : currentUser.nameEn}
                  </span>
                  <ShieldCheck className="w-3.5 h-3.5 text-[#B18A35] dark:text-[#D4AF37] shrink-0" />
                </div>
                <p className="text-[10px] text-[#626D65] dark:text-[#C5CEC8] font-semibold truncate">
                  {language === 'ar' ? currentUser.titleAr : currentUser.titleEn}
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
