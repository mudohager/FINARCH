/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useArchive } from '../context/ArchiveContext';
import { 
  Settings as SettingsIcon, 
  Building, 
  ShieldCheck, 
  Database, 
  Hash, 
  Save, 
  CheckCircle2, 
  History,
  Lock
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { 
    t, 
    language, 
    theme, 
    settings, 
    updateSettings, 
    auditLogs 
  } = useArchive();

  const [companyNameAr, setCompanyNameAr] = useState(settings.companyNameAr);
  const [companyLocationAr, setCompanyLocationAr] = useState(settings.companyLocationAr);
  const [capitalEgp, setCapitalEgp] = useState(settings.companyCapitalEgp);
  const [archivalPrefix, setArchivalPrefix] = useState(settings.archivalPrefix);
  const [twoFactor, setTwoFactor] = useState(settings.twoFactorEnabled);
  const [retentionYears, setRetentionYears] = useState(settings.storageRetentionPolicyYears);
  const [successSaved, setSuccessSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      companyNameAr,
      companyLocationAr,
      companyCapitalEgp: Number(capitalEgp),
      archivalPrefix,
      twoFactorEnabled: twoFactor,
      storageRetentionPolicyYears: Number(retentionYears),
    });
    setSuccessSaved(true);
    setTimeout(() => setSuccessSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <SettingsIcon className="w-5 h-5 text-[#205D4E]" />
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {t.settingsTitle}
            </h1>
          </div>
          <p className="text-xs text-gray-400">{t.settingsSubtitle}</p>
        </div>
      </div>

      {successSaved && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{language === 'ar' ? 'تم حفظ وتطبيق كافة الإعدادات بنجاح وتوثيقها في سجل العمليات.' : 'Settings saved successfully and recorded in audit log.'}</span>
        </div>
      )}

      {/* Settings Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Corporate Profile */}
        <div className={`p-6 rounded-3xl border transition-all space-y-4 ${
          theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
        }`}>
          <div className="flex items-center gap-2 pb-3 border-b border-[#DCE3DC] dark:border-[#24382D]">
            <Building className="w-4 h-4 text-[#176B45]" />
            <h3 className="text-sm font-bold text-[#29352E] dark:text-white">{t.orgProfile}</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#29352E] dark:text-slate-300 mb-1">
                {language === 'ar' ? 'اسم المنشأة الاستثمارية:' : 'Corporate Name:'}
              </label>
              <input
                type="text"
                value={companyNameAr}
                onChange={(e) => setCompanyNameAr(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs border outline-none ${
                  theme === 'dark'
                    ? 'border-[#24382D] bg-[#0E1713] text-white focus:border-[#25A66A]'
                    : 'border-[#DCE3DC] bg-white text-[#29352E] focus:border-[#176B45] shadow-xs'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#29352E] dark:text-slate-300 mb-1">
                {language === 'ar' ? 'المقر الرئيسي:' : 'Headquarters:'}
              </label>
              <input
                type="text"
                value={companyLocationAr}
                onChange={(e) => setCompanyLocationAr(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs border outline-none ${
                  theme === 'dark'
                    ? 'border-[#24382D] bg-[#0E1713] text-white focus:border-[#25A66A]'
                    : 'border-[#DCE3DC] bg-white text-[#29352E] focus:border-[#176B45] shadow-xs'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#29352E] dark:text-slate-300 mb-1">
                {language === 'ar' ? 'رأس المال المصرح به (جنيه مصري):' : 'Authorized Capital (EGP):'}
              </label>
              <input
                type="number"
                value={capitalEgp}
                onChange={(e) => setCapitalEgp(Number(e.target.value))}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs border outline-none ${
                  theme === 'dark'
                    ? 'border-[#24382D] bg-[#0E1713] text-white focus:border-[#25A66A]'
                    : 'border-[#DCE3DC] bg-white text-[#29352E] focus:border-[#176B45] shadow-xs'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#29352E] dark:text-slate-300 mb-1">
                {language === 'ar' ? 'بادئة الترقيم الأرشيفي الموحد:' : 'Archival Code Prefix:'}
              </label>
              <input
                type="text"
                value={archivalPrefix}
                onChange={(e) => setArchivalPrefix(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold border outline-none ${
                  theme === 'dark'
                    ? 'border-[#24382D] bg-[#0E1713] text-[#25A66A] focus:border-[#25A66A]'
                    : 'border-[#DCE3DC] bg-white text-[#176B45] focus:border-[#176B45] shadow-xs'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Section 2: Security & Retention Rules */}
        <div className={`p-6 rounded-3xl border transition-all space-y-4 ${
          theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
        }`}>
          <div className="flex items-center gap-2 pb-3 border-b border-[#DCE3DC] dark:border-[#24382D]">
            <ShieldCheck className="w-4 h-4 text-[#176B45] dark:text-[#25A66A]" />
            <h3 className="text-sm font-bold text-[#29352E] dark:text-white">{t.securityBackup}</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`flex items-center justify-between p-3.5 rounded-2xl border ${
              theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
            }`}>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">المصادقة الثنائية (2FA)</p>
                <p className="text-[10px] text-slate-600 dark:text-gray-400">تأمين تسجيل دخول مديري النظام ومسؤولي الاعتماد</p>
              </div>
              <input
                type="checkbox"
                checked={twoFactor}
                onChange={(e) => setTwoFactor(e.target.checked)}
                className="w-5 h-5 rounded text-[#1A4E42]"
              />
            </div>

            <div className={`flex items-center justify-between p-3.5 rounded-2xl border ${
              theme === 'dark' ? 'bg-black/30 border-white/5' : 'bg-slate-50 border-slate-200'
            }`}>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">سياسة الاستبقاء الإلزامية</p>
                <p className="text-[10px] text-slate-600 dark:text-gray-400">الحد الأدنى لسنوات الحفظ قبل الإتلاف</p>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={retentionYears}
                  onChange={(e) => setRetentionYears(Number(e.target.value))}
                  className={`w-16 px-2 py-1 rounded-lg text-xs font-mono text-center border outline-none ${
                    theme === 'dark'
                      ? 'border-gray-600 bg-transparent text-white'
                      : 'border-[#CBD5E1] bg-white text-slate-900'
                  }`}
                />
                <span className="text-xs text-slate-600 dark:text-gray-400 font-medium">{language === 'ar' ? 'سنوات' : 'years'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-[#1A4E42] hover:bg-[#205D4E] text-white shadow-lg shadow-[#1A4E4230] transition-all active:scale-95 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{t.saveSettings}</span>
          </button>
        </div>
      </form>

      {/* Section 3: Audit Trail Log Table */}
      <div className={`p-6 rounded-3xl border transition-all space-y-4 ${
        theme === 'dark' ? 'bg-[#081513] border-[#1d3630]' : 'bg-white border-[#CBD5E1] shadow-sm'
      }`}>
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-[#1d3630]">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#1A4E42] dark:text-[#8ae0ca]" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {language === 'ar' ? 'سجل العمليات والتدقيق الأمني المباشر (Audit Trail)' : 'Live System Security & Archival Audit Trail'}
            </h3>
          </div>
          <span className="text-[10px] font-mono text-[#14532d] dark:text-emerald-400 font-bold bg-[#DCEDE2] dark:bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-[#a3d9bc] dark:border-transparent">
            {auditLogs.length} {language === 'ar' ? 'عملية مسجلة' : 'events logged'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-start">
            <thead className={`border-b uppercase text-[10px] tracking-wider font-bold ${
              theme === 'dark' ? 'border-[#1d3630] text-slate-400' : 'border-[#CBD5E1] text-slate-800'
            }`}>
              <tr>
                <th className="pb-3 text-start font-bold">الوقت والتاريخ</th>
                <th className="pb-3 text-start font-bold">المستخدم المنفذ</th>
                <th className="pb-3 text-start font-bold">نوع الحركة</th>
                <th className="pb-3 text-start font-bold">تفاصيل العملية</th>
                <th className="pb-3 text-start font-bold">عنوان IP</th>
                <th className="pb-3 text-center font-bold">النتيجة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#132723]">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                  <td className="py-3 font-mono text-slate-500 dark:text-gray-400">{log.timestamp}</td>
                  <td className="py-3 font-bold text-slate-900 dark:text-white">
                    {language === 'ar' ? log.userNameAr : log.userNameEn}
                  </td>
                  <td className="py-3 font-mono text-[#14532d] dark:text-[#a2e8d7] font-semibold">
                    {log.actionType}
                  </td>
                  <td className="py-3 text-slate-700 dark:text-gray-300">
                    {language === 'ar' ? log.detailsAr : log.detailsEn}
                  </td>
                  <td className="py-3 font-mono text-slate-500 dark:text-gray-400">{log.ipAddress}</td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      log.status === 'success' 
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30' 
                        : log.status === 'failed'
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30'
                    }`}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
