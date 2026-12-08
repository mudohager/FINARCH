/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { useArchive } from '../../context/ArchiveContext';
import {
  Search,
  Bell,
  Sun,
  Moon,
  Globe,
  ChevronDown,
  X,
  Menu,
  Clock,
  LogOut,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';

export const TopBar: React.FC = () => {
  const {
    language,
    setLanguage,
    theme,
    toggleTheme,
    t,
    requireLogin,
    currentUser,
    switchTestRole,
    signOutUser,
    setIsMobileSidebarOpen,
    toggleSidebarCollapsed,
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    globalSearchQuery,
    setGlobalSearchQuery,
    setActivePage,
    setSelectedDocument,
    documents,
  } = useArchive();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [switchingRole, setSwitchingRole] = useState(false);
  const [sessionMinutes, setSessionMinutes] = useState(0);
  const [sessionSeconds, setSessionSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSessionSeconds((sec) => {
        if (sec >= 59) {
          setSessionMinutes((min) => min + 1);
          return 0;
        }
        return sec + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const notifRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setShowAccountMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!currentUser) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && globalSearchQuery.trim()) {
      setActivePage('smart_search');
    }
  };

  const formattedHours = Math.floor(sessionMinutes / 60);
  const formattedMins = sessionMinutes % 60;

  return (
    <header
      className={`h-20 px-4 sm:px-6 flex items-center justify-between border-b select-none relative z-30 transition-colors ${
        theme === 'dark'
          ? 'bg-[#0E1713] border-[#24382D] text-[#A6B7AC]'
          : 'bg-[#FFFFFF] border-[#DCE3DC] text-[#29352E] shadow-xs'
      }`}
    >
      {/* Left: Drawer Toggle & Smart Search */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 max-w-xl">
        <button
          onClick={() => {
            if (window.innerWidth < 768) {
              setIsMobileSidebarOpen(true);
            } else {
              toggleSidebarCollapsed();
            }
          }}
          className={`p-2 rounded-xl border transition-all cursor-pointer shrink-0 ${
            theme === 'dark'
              ? 'bg-[#132019] border-[#24382D] text-white hover:bg-[#182820] hover:border-emerald-500/50'
              : 'bg-[#F0F3F0] border-[#DCE3DC] text-[#29352E] hover:bg-[#E5EEE7]'
          }`}
          title={language === 'ar' ? 'إظهار / طي القائمة الجانبية' : 'Toggle Navigation Sidebar'}
          aria-label="Toggle Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div
          onClick={() => setActivePage('dashboard')}
          className="md:hidden flex items-center gap-1.5 cursor-pointer shrink-0"
          title="FINARCH Investments"
        >
          <div className="w-9 h-9 rounded-full overflow-hidden ring-1 ring-[#B18A35]/40 dark:ring-[#D4AF37]/40 shadow-xs bg-[#0B1410]">
            <img
              src="/assets/aistudio/Gemini_Generated_Image_ivtzjfivtzjfivtz_03db5d79.jpg"
              alt="FINARCH"
              className="w-full h-full object-cover object-[50.46%_49.87%] scale-[1.38]"
            />
          </div>
        </div>

        <div className="relative group flex-1 min-w-0">
          <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 text-slate-400 group-focus-within:text-[#25A66A] transition-colors" />
          <input
            type="text"
            value={globalSearchQuery}
            onChange={(e) => setGlobalSearchQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder={t.searchPlaceholder}
            className={`w-full ps-9 pe-8 py-2 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-medium transition-all outline-none border ${
              theme === 'dark'
                ? 'bg-[#080D0B] border-[#24382D] focus:border-[#25A66A] text-white placeholder-slate-500'
                : 'bg-[#F0F3F0] border-[#DCE3DC] focus:border-[#176B45] text-[#29352E] placeholder-[#78847B] focus:bg-white shadow-xs'
            }`}
          />
          {globalSearchQuery && (
            <button
              onClick={() => setGlobalSearchQuery('')}
              className="absolute top-1/2 -translate-y-1/2 end-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Right: Utilities & Account */}
      <div className="flex items-center gap-2 sm:gap-3 ms-2 sm:ms-4">
        {/* Test Mode Role Switcher (only visible while REQUIRE_LOGIN is false) */}
        {!requireLogin && (
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs shadow-xs ${
              theme === 'dark'
                ? 'bg-[#132019] border-[#D4AF37]/40 text-white'
                : 'bg-[#FFFDF5] border-[#B18A35]/40 text-[#29352E]'
            }`}
            title={language === 'ar' ? 'وضع الاختبار: تبديل دور الجلسة' : 'Test mode: switch active role'}
          >
            <span className="hidden xl:inline text-[10px] font-extrabold uppercase tracking-wide text-[#B18A35] dark:text-[#D4AF37]">
              {language === 'ar' ? 'وضع الاختبار:' : 'Test mode:'}
            </span>
            <select
              aria-label={language === 'ar' ? 'تبديل دور الاختبار' : 'Test mode role switcher'}
              value={currentUser.role}
              disabled={switchingRole}
              onChange={async (e) => {
                const nextRole = e.target.value as any;
                setSwitchingRole(true);
                try {
                  await switchTestRole(nextRole);
                } finally {
                  setSwitchingRole(false);
                }
              }}
              className={`text-xs font-bold bg-transparent outline-none cursor-pointer ${
                theme === 'dark' ? 'text-white' : 'text-[#29352E]'
              }`}
            >
              <option value="admin" className={theme === 'dark' ? 'bg-[#0E1713] text-white' : 'bg-white text-[#29352E]'}>
                {language === 'ar' ? 'مدير النظام' : 'System Admin'}
              </option>
              <option value="board_chair" className={theme === 'dark' ? 'bg-[#0E1713] text-white' : 'bg-white text-[#29352E]'}>
                {language === 'ar' ? 'رئيس مجلس الإدارة' : 'Chairman'}
              </option>
              <option value="accountant" className={theme === 'dark' ? 'bg-[#0E1713] text-white' : 'bg-white text-[#29352E]'}>
                {language === 'ar' ? 'المحاسب المالي' : 'Accountant'}
              </option>
              <option value="legal_advisor" className={theme === 'dark' ? 'bg-[#0E1713] text-white' : 'bg-white text-[#29352E]'}>
                {language === 'ar' ? 'المستشار القانوني' : 'Legal Counsel'}
              </option>
              <option value="employee" className={theme === 'dark' ? 'bg-[#0E1713] text-white' : 'bg-white text-[#29352E]'}>
                {language === 'ar' ? 'موظف' : 'Employee'}
              </option>
            </select>
          </div>
        )}

        {/* Session Timer */}
        <div
          className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold shadow-xs ${
            theme === 'dark'
              ? 'bg-[#080D0B] border-[#24382D] text-[#D4AF37]'
              : 'bg-[#F6F8F5] border-[#DCE3DC] text-[#B18A35]'
          }`}
          title={language === 'ar' ? 'مدة الجلسة الحالية' : 'Current session duration'}
        >
          <Clock className="w-3.5 h-3.5 text-[#25A66A]" />
          <span>
            {formattedHours > 0 ? `${formattedHours}h ` : ''}
            {formattedMins}m {sessionSeconds}s
          </span>
        </div>

        <div className="h-6 w-px bg-[#DCE3DC] dark:bg-[#24382D] mx-0.5 hidden sm:block" />

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Language Switcher */}
          <button
            onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
            className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold transition-all border shadow-xs cursor-pointer ${
              theme === 'dark'
                ? 'bg-[#132019] border-[#24382D] hover:bg-[#182820] text-white'
                : 'bg-white border-[#DCE3DC] hover:bg-[#F6F8F5] text-[#29352E]'
            }`}
            title={language === 'ar' ? 'Switch to English' : 'التحويل إلى العربية'}
          >
            <Globe className="w-3.5 h-3.5 text-[#176B45] dark:text-[#25A66A]" />
            <span>{language === 'ar' ? 'EN' : 'عربي'}</span>
          </button>

          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-xl transition-all border shadow-xs cursor-pointer ${
              theme === 'dark'
                ? 'bg-[#132019] border-[#24382D] hover:bg-[#182820] text-amber-400'
                : 'bg-white border-[#DCE3DC] hover:bg-[#F6F8F5] text-[#29352E]'
            }`}
            title={theme === 'dark' ? t.lightMode : t.darkMode}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className={`relative p-2 rounded-xl transition-all border shadow-xs cursor-pointer ${
                theme === 'dark'
                  ? 'bg-[#132019] border-[#24382D] hover:bg-[#182820] text-[#A6B7AC]'
                  : 'bg-white border-[#DCE3DC] hover:bg-[#F6F8F5] text-[#29352E]'
              }`}
              title={t.notifications}
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 end-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white dark:ring-[#080D0B]" />
              )}
            </button>

            {showNotifications && (
              <div
                className={`absolute end-0 mt-3 w-80 sm:w-96 rounded-2xl shadow-2xl border p-4 z-50 animate-in fade-in zoom-in-95 duration-150 ${
                  theme === 'dark'
                    ? 'bg-[#101914] border-[#34443A] text-[#C5CEC8]'
                    : 'bg-white border-[#E1E7E2] text-[#303A34]'
                }`}
              >
                <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-[#34443A]">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-gray-900 dark:text-white">{t.notifications}</span>
                    {unreadCount > 0 && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 font-extrabold border border-rose-500/20">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={() => markAllNotificationsAsRead()}
                      className="text-xs text-[#176B45] dark:text-[#25A66A] font-bold hover:underline cursor-pointer"
                    >
                      {t.markAllRead}
                    </button>
                  )}
                </div>

                <div className="divide-y divide-gray-100 dark:divide-[#34443A] max-h-80 overflow-y-auto mt-2 space-y-1">
                  {notifications.length === 0 ? (
                    <p className="text-center py-6 text-xs text-gray-400">{t.noNotifications}</p>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => {
                          markNotificationAsRead(notif.id);
                          if (notif.documentId) {
                            const foundDoc = documents.find((d) => d.id === notif.documentId);
                            if (foundDoc) {
                              setSelectedDocument(foundDoc);
                            } else {
                              setActivePage('tasks');
                            }
                          }
                          setShowNotifications(false);
                        }}
                        className={`py-3 px-3 rounded-xl transition-all cursor-pointer ${
                          !notif.read
                            ? theme === 'dark'
                              ? 'bg-[#17231C] border-s-4 border-[#25A66A]'
                              : 'bg-[#E3F0E7] border-s-4 border-[#176B45]'
                            : 'hover:bg-slate-50 dark:hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-extrabold text-gray-900 dark:text-white">
                            {language === 'ar' ? notif.titleAr : notif.titleEn}
                          </span>
                          <span className="text-[10px] text-gray-400 font-medium">
                            {notif.timestamp.split('T')[0]}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 dark:text-[#C5CEC8] leading-relaxed">
                          {language === 'ar' ? notif.messageAr : notif.messageEn}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="h-6 w-px bg-slate-200 dark:bg-[#34443A] mx-0.5 hidden sm:block" />

        {/* Authenticated Account Dropdown */}
        <div className="relative" ref={accountRef}>
          <button
            onClick={() => setShowAccountMenu(!showAccountMenu)}
            className={`flex items-center gap-2 p-1.5 pe-3 rounded-xl border transition-all shadow-xs cursor-pointer ${
              theme === 'dark'
                ? 'bg-[#17231C] border-[#34443A] hover:bg-[#1c2c23]'
                : 'bg-white border-[#E1E7E2] hover:bg-[#F5F7F5]'
            }`}
            title={t.activeUser}
          >
            <div className="relative w-8 h-8 rounded-full overflow-hidden border-2 border-[#176B45] shrink-0 shadow-xs bg-[#176B45] flex items-center justify-center text-white font-bold text-xs">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.nameEn}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{(currentUser.nameAr || 'U').slice(0, 2)}</span>
              )}
              <span className="absolute bottom-0 end-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-white dark:border-[#080D0B]" />
            </div>
            <div className="hidden lg:flex flex-col text-start leading-tight">
              <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                {language === 'ar' ? currentUser.nameAr : currentUser.nameEn}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-[#C5CEC8] font-medium">
                {language === 'ar' ? currentUser.titleAr : currentUser.titleEn}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showAccountMenu && (
            <div
              className={`absolute end-0 mt-3 w-72 rounded-2xl shadow-2xl border p-4 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-3 ${
                theme === 'dark'
                  ? 'bg-[#101914] border-[#34443A] text-[#C5CEC8]'
                  : 'bg-white border-[#E1E7E2] text-[#303A34]'
              }`}
            >
              <div className="pb-3 border-b border-gray-100 dark:border-[#34443A] space-y-1">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#25A66A] shrink-0" />
                  <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                    {language === 'ar' ? currentUser.nameAr : currentUser.nameEn}
                  </span>
                </div>
                {currentUser.email && (
                  <p className="text-[11px] font-mono text-slate-500 truncate">{currentUser.email}</p>
                )}
                <p className="text-[11px] font-semibold text-[#176B45] dark:text-[#25A66A]">
                  {language === 'ar' ? currentUser.titleAr : currentUser.titleEn}
                </p>
              </div>

              <div className="space-y-1.5">
                <button
                  onClick={() => {
                    setShowAccountMenu(false);
                    setActivePage('users');
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <UserIcon className="w-4 h-4 text-[#176B45] dark:text-[#25A66A]" />
                  <span>{t.usersPermissions}</span>
                </button>

                {requireLogin && (
                  <button
                    onClick={async () => {
                      setShowAccountMenu(false);
                      await signOutUser();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t.logout}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
