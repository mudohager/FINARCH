/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useArchive } from '../context/ArchiveContext';
import { 
  Users, 
  ShieldCheck, 
  Plus, 
  Check, 
  X, 
  Lock, 
  KeyRound, 
  Mail, 
  Building,
  UserPlus
} from 'lucide-react';
import { User, UserRole } from '../types';

export const UsersPermissionsPage: React.FC = () => {
  const { 
    t, 
    language, 
    theme, 
    users, 
    addUser, 
    currentUser, 
    setCurrentUserById,
    settings 
  } = useArchive();

  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [newNameAr, setNewNameAr] = useState('');
  const [newNameEn, setNewNameEn] = useState('');
  const [newTitleAr, setNewTitleAr] = useState('');
  const [newTitleEn, setNewTitleEn] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('employee');
  const [canTopSecret, setCanTopSecret] = useState(false);

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNameAr.trim()) return;

    const newUser: User = {
      id: `usr_${Date.now()}`,
      nameAr: newNameAr,
      nameEn: newNameEn || newNameAr,
      role: newRole,
      titleAr: newTitleAr || (language === 'ar' ? 'موظف أرشيف' : 'Archival Staff'),
      titleEn: newTitleEn || 'Archival Staff',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      email: newEmail || `user_${Date.now()}@finarch.investments`,
      departmentAr: 'الإدارة العامة للأرشيف',
      departmentEn: 'General Archive Directorate',
      canViewTopSecret: canTopSecret,
      canApproveWorkflows: newRole === 'admin' || newRole === 'board_chair' || newRole === 'accountant' || newRole === 'legal_advisor',
      canManageSettings: newRole === 'admin',
      canManageUsers: newRole === 'admin',
      canPermanentlyDelete: newRole === 'admin',
    };

    addUser(newUser);
    setIsAddUserOpen(false);
    setNewNameAr('');
    setNewNameEn('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-5 h-5 text-[#205D4E]" />
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {t.usersTitle}
            </h1>
          </div>
          <p className="text-xs text-gray-400">{t.usersSubtitle}</p>
        </div>

        <button
          onClick={() => setIsAddUserOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#205D4E] hover:bg-[#287563] text-white shadow-md transition-all active:scale-95"
        >
          <UserPlus className="w-4 h-4" />
          <span>{t.addUser}</span>
        </button>
      </div>

      {/* Founder Spotlight Card */}
      <div className={`p-8 rounded-3xl border relative overflow-hidden transition-all ${
        theme === 'dark' 
          ? 'bg-gradient-to-r from-[#071714] via-[#091f1b] to-[#040A0A] border-[#205D4E40]' 
          : 'bg-gradient-to-r from-[#DCEDE2] via-[#eaf5ee] to-white border-[#c8e5d2] shadow-sm'
      }`}>
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 relative z-10">
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden border-4 border-[#205D4E] shadow-2xl shrink-0">
            <img 
              src="/assets/aistudio/GU__12__82b55052.jpg" 
              alt="Mahmoud Waleed Hagar" 
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-1 right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-[#040A0A]"></span>
          </div>

          <div className="space-y-2 text-center sm:text-start flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold bg-[#205D4E20] text-[#398365] dark:text-[#a2e8d7] border border-[#205D4E40]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#205D4E]" />
              <span>{t.systemFounder}</span>
            </div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white">
              {language === 'ar' ? settings.founderNameAr : settings.founderNameEn}
            </h2>
            <p className="text-xs sm:text-sm text-[#205D4E] dark:text-[#76d3b4] font-semibold">
              {language === 'ar' ? settings.founderTitleAr : settings.founderTitleEn}
            </p>
            <p className="text-xs text-gray-500 dark:text-[#9bb7b4] max-w-2xl leading-relaxed">
              {language === 'ar'
                ? 'مؤسس ومدير نظام الأرشيف المالي والقانوني FINARCH لشركة أفق للاستثمار والتنمية. يمتلك الصلاحية الإدارية الكاملة على السجلات، إعدادات الأمان، مسارات الاعتماد، وفك التشفير الرقمي للوثائق المصنفة.'
                : 'Founder and Lead Archival Architect of FINARCH for Ofok Investment & Development Co. Holds absolute governance privileges over repository rules, encryption keys, and statutory custody schedules.'}
            </p>
          </div>
        </div>
      </div>

      {/* Users & RBAC Permissions Table */}
      <div className={`rounded-3xl border overflow-hidden transition-all ${
        theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-start">
            <thead className={`border-b text-[10px] tracking-wider uppercase font-bold ${
              theme === 'dark' ? 'border-[#24382D] text-[#A6B7AC] bg-[#0E1713]' : 'border-[#DCE3DC] text-[#29352E] bg-[#F6F8F5]'
            }`}>
              <tr>
                <th className="py-3 px-4 text-start">{t.userName}</th>
                <th className="py-3 px-4 text-start">{t.userRole}</th>
                <th className="py-3 px-4 text-start">{t.userDepartment}</th>
                <th className="py-3 px-4 text-center">{t.canViewSecret}</th>
                <th className="py-3 px-4 text-center">{t.canApprove}</th>
                <th className="py-3 px-4 text-center">{t.canDelete}</th>
                <th className="py-3 px-4 text-end">{language === 'ar' ? 'تبديل الدور' : 'Simulate'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-[#132723]">
              {users.map((u) => {
                const isCurrent = u.id === currentUser.id;
                return (
                  <tr key={u.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img 
                          src={u.avatarUrl} 
                          alt={u.nameEn} 
                          className="w-8 h-8 rounded-full object-cover border border-[#205D4E]"
                        />
                        <div>
                          <p className="font-bold text-gray-900 dark:text-gray-100">
                            {language === 'ar' ? u.nameAr : u.nameEn}
                          </p>
                          <span className="text-[10px] text-gray-400 font-mono">{u.email}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-semibold text-gray-800 dark:text-[#a2e8d7]">
                      {language === 'ar' ? u.titleAr : u.titleEn}
                    </td>

                    <td className="py-3.5 px-4 text-gray-500">
                      {language === 'ar' ? u.departmentAr : u.departmentEn}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {u.canViewTopSecret ? (
                        <span className="inline-flex p-1 rounded-md bg-emerald-500/20 text-emerald-400">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="inline-flex p-1 rounded-md bg-gray-500/20 text-gray-500">
                          <X className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {u.canApproveWorkflows ? (
                        <span className="inline-flex p-1 rounded-md bg-emerald-500/20 text-emerald-400">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="inline-flex p-1 rounded-md bg-gray-500/20 text-gray-500">
                          <X className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {u.canPermanentlyDelete ? (
                        <span className="inline-flex p-1 rounded-md bg-emerald-500/20 text-emerald-400">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="inline-flex p-1 rounded-md bg-gray-500/20 text-gray-500">
                          <X className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-end">
                      <button
                        onClick={() => setCurrentUserById(u.id)}
                        disabled={isCurrent}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          isCurrent
                            ? 'bg-[#205D4E] text-white opacity-90'
                            : 'border border-gray-300 dark:border-[#1d3630] hover:bg-[#205D4E20] hover:text-[#205D4E] dark:hover:text-[#a2e8d7]'
                        }`}
                      >
                        {isCurrent ? (language === 'ar' ? 'نشط حالياً' : 'Active') : (language === 'ar' ? 'تقمص الدور' : 'Switch')}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {isAddUserOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl ${
            theme === 'dark' ? 'bg-[#06100e] border-[#1d3630] text-[#B6C8CA]' : 'bg-white border-[#CBD5E1] text-[#0F2922]'
          }`}>
            <div className={`flex items-center justify-between pb-4 border-b mb-4 ${
              theme === 'dark' ? 'border-[#1d3630]' : 'border-[#CBD5E1]'
            }`}>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{t.addUser}</h3>
              <button onClick={() => setIsAddUserOpen(false)} className="text-slate-500 hover:text-slate-800 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{language === 'ar' ? 'الاسم بالكامل (عربي):' : 'Full Name (Arabic):'}</label>
                <input
                  type="text"
                  required
                  value={newNameAr}
                  onChange={(e) => setNewNameAr(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${
                    theme === 'dark'
                      ? 'border-[#1d3630] bg-[#081513] text-white focus:border-[#205D4E]'
                      : 'border-[#CBD5E1] bg-white text-slate-900 focus:border-[#1A4E42]'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{language === 'ar' ? 'المسمى الوظيفي:' : 'Job Title:'}</label>
                <input
                  type="text"
                  value={newTitleAr}
                  onChange={(e) => setNewTitleAr(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${
                    theme === 'dark'
                      ? 'border-[#1d3630] bg-[#081513] text-white focus:border-[#205D4E]'
                      : 'border-[#CBD5E1] bg-white text-slate-900 focus:border-[#1A4E42]'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{t.userRole}:</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${
                    theme === 'dark'
                      ? 'border-[#1d3630] bg-[#081513] text-white'
                      : 'border-[#CBD5E1] bg-white text-slate-900'
                  }`}
                >
                  <option value="employee">{t.role_employee}</option>
                  <option value="accountant">{t.role_accountant}</option>
                  <option value="legal_advisor">{t.role_legal_advisor}</option>
                  <option value="board_chair">{t.role_board_chair}</option>
                  <option value="admin">{t.role_admin}</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="topSecretCheck"
                  checked={canTopSecret}
                  onChange={(e) => setCanTopSecret(e.target.checked)}
                  className="w-4 h-4 rounded text-[#1A4E42]"
                />
                <label htmlFor="topSecretCheck" className="text-xs text-slate-700 dark:text-slate-300 font-medium">{t.canViewSecret}</label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-200 dark:border-[#1d3630]">
                <button
                  type="button"
                  onClick={() => setIsAddUserOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs text-gray-400"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-[#205D4E] text-white shadow-md"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
