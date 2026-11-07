/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { useArchive } from '../../context/ArchiveContext';
import { 
  Search, 
  Plus, 
  Bell, 
  Sun, 
  Moon, 
  Globe, 
  Check, 
  ChevronDown, 
  X,
  Menu,
  Clock,
  ExternalLink
} from 'lucide-react';

export const TopBar: React.FC = () => {
  const { 
    language, 
    setLanguage, 
    theme, 
    toggleTheme, 
    t, 
    currentUser, 
    users, 
    setCurrentUserById,
    setIsMobileSidebarOpen,
    toggleSidebarCollapsed,
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    globalSearchQuery,
    setGlobalSearchQuery,
    setActivePage,
    setSelectedDocument,
    documents
  } = useArchive();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);

  // Real-time Session usage timer
  const [sessionMinutes, setSessionMinutes] = useState(1);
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
  const roleRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (roleRef.current && !roleRef.current.contains(event.target as Node)) {
        setShowRoleSwitcher(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && globalSearchQuery.trim()) {
      setActivePage('smart_search');
    }
  };

  const formattedHours = Math.floor(sessionMinutes / 60);
  const formattedMins = sessionMinutes % 60;

  return (
    <header className={`h-20 px-4 sm:px-6 flex items-center justify-between border-b select-none relative z-30 transition-colors ${
      theme === 'dark' 
        ? 'bg-[#0E1713] border-[#24382D] text-[#A6B7AC]' 
        : 'bg-[#FFFFFF] border-[#DCE3DC] text-[#29352E] shadow-xs'
    }`}>
      {/* GROUP 1: Mobile Drawer Toggle, Brand Logo & Smart Search */}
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
          <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-[#D4AF37] shadow-xs bg-[#080D0B]">
            <img 
              src="/assets/aistudio/Gemini_Generated_Image_ivtzjfivtzjfivtz_03db5d79.jpg" 
              alt="FINARCH" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Global Smart Search Bar */}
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

      {/* GROUP 2, 3: Session Duration Tracker, Utilities & User Account */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 ms-3 sm:ms-4">
        
        {/* Session Usage Duration Badge */}
        <div 
          className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold shadow-xs ${
            theme === 'dark'
              ? 'bg-[#080D0B] border-[#24382D] text-[#D4AF37]'
              : 'bg-[#F6F8F5] border-[#DCE3DC] text-[#B18A35]'
          }`}
          title={language === 'ar' ? 'مدة جلستك الحالية على النظام' : 'Current active session duration'}
        >
          <Clock className="w-3.5 h-3.5 text-[#25A66A] animate-pulse" />
          <span>
            {formattedHours > 0 ? `${formattedHours}h ` : ''}{formattedMins}m {sessionSeconds}s
          </span>
          <span className="hidden lg:inline text-[10px] text-[#626D65] dark:text-[#A6B7AC] font-sans">
            {language === 'ar' ? 'نشط' : 'Active'}
          </span>
        </div>

        {/* Visual Divider */}
        <div className="h-6 w-px bg-[#DCE3DC] dark:bg-[#24382D] mx-0.5 hidden sm:block"></div>

        {/* Utilities: Language, Theme, Notifications */}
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

          {/* Notifications Popover */}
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
                <span className="absolute top-1 end-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white dark:ring-[#080D0B]"></span>
              )}
            </button>

            {showNotifications && (
              <div className={`absolute end-0 mt-3 w-80 sm:w-96 rounded-2xl shadow-2xl border p-4 z-50 animate-in fade-in zoom-in-95 duration-150 ${
                theme === 'dark'
                  ? 'bg-[#101914] border-[#34443A] text-[#C5CEC8]'
                  : 'bg-white border-[#E1E7E2] text-[#303A34]'
              }`}>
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
                      onClick={markAllNotificationsAsRead}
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
                            const doc = documents.find(d => d.id === notif.documentId);
                            if (doc) setSelectedDocument(doc);
                          }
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
                          <span className="text-[10px] text-gray-400 font-medium">{notif.timestamp}</span>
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

        {/* Visual Divider */}
        <div className="h-6 w-px bg-slate-200 dark:bg-[#34443A] mx-0.5 hidden sm:block"></div>

        {/* User Account / Role Switcher */}
        <div className="relative" ref={roleRef}>
          <button
            onClick={() => setShowRoleSwitcher(!showRoleSwitcher)}
            className={`flex items-center gap-2 p-1.5 pe-3 rounded-xl border transition-all shadow-xs cursor-pointer ${
              theme === 'dark'
                ? 'bg-[#17231C] border-[#34443A] hover:bg-[#1c2c23]'
                : 'bg-white border-[#E1E7E2] hover:bg-[#F5F7F5]'
            }`}
            title={t.switchRole}
          >
            <div className="relative w-8 h-8 rounded-full overflow-hidden border-2 border-[#176B45] shrink-0 shadow-xs">
              <img 
                src={currentUser.avatarUrl} 
                alt={currentUser.nameEn} 
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-0 end-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-white dark:border-[#080D0B]"></span>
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

          {showRoleSwitcher && (
            <div className={`absolute end-0 mt-3 w-80 rounded-2xl shadow-2xl border p-3 z-50 animate-in fade-in zoom-in-95 duration-150 ${
              theme === 'dark'
                ? 'bg-[#101914] border-[#34443A] text-[#C5CEC8]'
                : 'bg-white border-[#E1E7E2] text-[#303A34]'
            }`}>
              <div className="pb-2.5 mb-2 border-b border-gray-100 dark:border-[#34443A]">
                <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                  {t.switchRole}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-[#C5CEC8] leading-snug mt-0.5">
                  {language === 'ar' 
                    ? 'اختر مستخدماً لتجربة الصلاحيات ومسارات الاعتماد والاطلاع على الوثائق السرية' 
                    : 'Switch identity to test RBAC, clearance restrictions, and approval stages'}
                </p>
              </div>

              <div className="space-y-1.5">
                {users.map((u) => {
                  const isCurrent = u.id === currentUser.id;
                  return (
                    <button
                      key={u.id}
                      onClick={() => {
                        setCurrentUserById(u.id);
                        setShowRoleSwitcher(false);
                      }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl text-start transition-all cursor-pointer ${
                        isCurrent 
                          ? 'bg-gradient-to-r from-[#176B45] to-[#25A66A] text-white font-bold shadow-sm' 
                          : 'hover:bg-slate-100 dark:hover:bg-white/5 text-slate-800 dark:text-[#C5CEC8]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <img 
                          src={u.avatarUrl} 
                          alt={u.nameEn} 
                          className="w-8 h-8 rounded-full object-cover border border-white/20 shrink-0"
                        />
                        <div className="truncate">
                          <p className="text-xs truncate font-extrabold">
                            {language === 'ar' ? u.nameAr : u.nameEn}
                          </p>
                          <p className={`text-[10px] truncate ${isCurrent ? 'text-emerald-100' : 'text-slate-500 dark:text-gray-400'}`}>
                            {language === 'ar' ? u.titleAr : u.titleEn}
                          </p>
                        </div>
                      </div>
                      {isCurrent && <Check className="w-4 h-4 text-white shrink-0 ms-2" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
