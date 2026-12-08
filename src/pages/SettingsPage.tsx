/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useArchive } from '../context/ArchiveContext';
import {
  Settings as SettingsIcon,
  Building,
  ShieldCheck,
  Save,
  CheckCircle2,
  History,
  AlertCircle,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { t, language, theme, settings, updateSettings, auditLogs, currentUser } = useArchive();

  const [companyNameAr, setCompanyNameAr] = useState(settings.companyNameAr);
  const [companyLocationAr, setCompanyLocationAr] = useState(settings.companyLocationAr);
  const [capitalEgp, setCapitalEgp] = useState(settings.companyCapitalEgp);
  const [archivalPrefix, setArchivalPrefix] = useState(settings.archivalPrefix);
  const [twoFactor, setTwoFactor] = useState(settings.twoFactorEnabled);
  const [retentionYears, setRetentionYears] = useState(settings.storageRetentionPolicyYears);
  const [successSaved, setSuccessSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setCompanyNameAr(settings.companyNameAr);
    setCompanyLocationAr(settings.companyLocationAr);
    setCapitalEgp(settings.companyCapitalEgp);
    setArchivalPrefix(settings.archivalPrefix);
    setTwoFactor(settings.twoFactorEnabled);
    setRetentionYears(settings.storageRetentionPolicyYears);
  }, [settings]);

  const canManage = currentUser?.role === 'admin' || currentUser?.canManageSettings;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      await updateSettings({
        companyNameAr,
        companyLocationAr,
        companyCapitalEgp: Number(capitalEgp) || 0,
        archivalPrefix: archivalPrefix.trim() || 'FIN',
        twoFactorEnabled: twoFactor,
        storageRetentionPolicyYears: Number(retentionYears) || 10,
      });
      setSuccessSaved(true);
      setTimeout(() => setSuccessSaved(false), 3000);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <SettingsIcon className="w-5 h-5 text-[#205D4E]" />
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
            {t.settingsTitle}
          </h1>
        </div>
        <p className="text-xs text-gray-400">{t.settingsSubtitle}</p>
      </div>

      {successSaved && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            {language === 'ar'
              ? 'تم حفظ الإعدادات في قاعدة البيانات وتوثيقها في سجل العمليات.'
              : 'Settings saved to Firestore and logged.'}
          </span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div
          className={`p-6 rounded-3xl border space-y-4 ${
            theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
          }`}
        >
          <div className="flex items-center gap-2 pb-3 border-b border-[#DCE3DC] dark:border-[#24382D]">
            <Building className="w-4 h-4 text-[#176B45]" />
            <h3 className="text-sm font-bold text-[#29352E] dark:text-white">{t.orgProfile}</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#29352E] dark:text-slate-300 mb-1">
                {language === 'ar' ? 'اسم المنشأة:' : 'Organization Name:'}
              </label>
              <input
                type="text"
                disabled={!canManage}
                value={companyNameAr}
                onChange={(e) => setCompanyNameAr(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs border outline-none ${
                  theme === 'dark'
                    ? 'border-[#24382D] bg-[#0E1713] text-white'
                    : 'border-[#DCE3DC] bg-white text-[#29352E]'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#29352E] dark:text-slate-300 mb-1">
                {language === 'ar' ? 'المقر الرئيسي:' : 'Headquarters:'}
              </label>
              <input
                type="text"
                disabled={!canManage}
                value={companyLocationAr}
                onChange={(e) => setCompanyLocationAr(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs border outline-none ${
                  theme === 'dark'
                    ? 'border-[#24382D] bg-[#0E1713] text-white'
                    : 'border-[#DCE3DC] bg-white text-[#29352E]'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#29352E] dark:text-slate-300 mb-1">
                {language === 'ar' ? 'رأس المال (جنيه مصري):' : 'Capital (EGP):'}
              </label>
              <input
                type="number"
                disabled={!canManage}
                value={capitalEgp}
                onChange={(e) => setCapitalEgp(Number(e.target.value))}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs border outline-none ${
                  theme === 'dark'
                    ? 'border-[#24382D] bg-[#0E1713] text-white'
                    : 'border-[#DCE3DC] bg-white text-[#29352E]'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#29352E] dark:text-slate-300 mb-1">
                {language === 'ar' ? 'بادئة الترقيم الأرشيفي:' : 'Archival Code Prefix:'}
              </label>
              <input
                type="text"
                disabled={!canManage}
                value={archivalPrefix}
                onChange={(e) => setArchivalPrefix(e.target.value.toUpperCase())}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold border outline-none ${
                  theme === 'dark'
                    ? 'border-[#24382D] bg-[#0E1713] text-[#25A66A]'
                    : 'border-[#DCE3DC] bg-white text-[#176B45]'
                }`}
              />
            </div>
          </div>
        </div>

        <div
          className={`p-6 rounded-3xl border space-y-4 ${
            theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
          }`}
        >
          <div className="flex items-center gap-2 pb-3 border-b border-[#DCE3DC] dark:border-[#24382D]">
            <ShieldCheck className="w-4 h-4 text-[#176B45] dark:text-[#25A66A]" />
            <h3 className="text-sm font-bold text-[#29352E] dark:text-white">{t.securityBackup}</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              className={`flex items-center justify-between p-3.5 rounded-2xl border ${
                theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
              }`}
            >
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  {language === 'ar' ? 'التحقق الأمني المعزز' : 'Enhanced Security Check'}
                </p>
              </div>
              <input
                type="checkbox"
                disabled={!canManage}
                checked={twoFactor}
                onChange={(e) => setTwoFactor(e.target.checked)}
                className="w-5 h-5 rounded text-[#1A4E42]"
              />
            </div>

            <div
              className={`flex items-center justify-between p-3.5 rounded-2xl border ${
                theme === 'dark' ? 'bg-black/30 border-white/5' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <p className="text-xs font-bold text-slate-900 dark:text-white">
                {language === 'ar' ? 'سنوات الاستبقاء:' : 'Retention Years:'}
              </p>
              <input
                type="number"
                disabled={!canManage}
                value={retentionYears}
                onChange={(e) => setRetentionYears(Number(e.target.value))}
                className={`w-16 px-2 py-1 rounded-lg text-xs font-mono text-center border outline-none ${
                  theme === 'dark'
                    ? 'border-gray-600 bg-transparent text-white'
                    : 'border-[#CBD5E1] bg-white text-slate-900'
                }`}
              />
            </div>
          </div>
        </div>

        {canManage && (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-[#1A4E42] hover:bg-[#205D4E] text-white shadow-lg cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{t.saveSettings}</span>
            </button>
          </div>
        )}
      </form>

      {/* Audit Trail */}
      <div
        className={`p-6 rounded-3xl border space-y-4 ${
          theme === 'dark' ? 'bg-[#081513] border-[#1d3630]' : 'bg-white border-[#CBD5E1] shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-[#1d3630]">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#1A4E42] dark:text-[#8ae0ca]" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t.auditTrail}</h3>
          </div>
          <span className="text-[10px] font-mono text-[#14532d] dark:text-emerald-400 font-bold">
            {auditLogs.length}
          </span>
        </div>

        {auditLogs.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">
            {language === 'ar' ? 'لا توجد حركات مسجلة حتى الآن.' : 'No audit logs recorded yet.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead
                className={`border-b uppercase text-[10px] tracking-wider font-bold ${
                  theme === 'dark' ? 'border-[#1d3630] text-slate-400' : 'border-[#CBD5E1] text-slate-800'
                }`}
              >
                <tr>
                  <th className="pb-3 text-start">{language === 'ar' ? 'التاريخ' : 'Timestamp'}</th>
                  <th className="pb-3 text-start">{language === 'ar' ? 'المستخدم' : 'Actor'}</th>
                  <th className="pb-3 text-start">{language === 'ar' ? 'النوع' : 'Action'}</th>
                  <th className="pb-3 text-start">{language === 'ar' ? 'التفاصيل' : 'Details'}</th>
                  <th className="pb-3 text-center">{t.status}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#132723]">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-white/5">
                    <td className="py-3 font-mono text-slate-500 dark:text-gray-400">
                      {log.timestamp.replace('T', ' ').slice(0, 19)}
                    </td>
                    <td className="py-3 font-bold text-slate-900 dark:text-white">
                      <div>{language === 'ar' ? log.userNameAr : log.userNameEn}</div>
                      <span className="text-[10px] font-semibold text-[#176B45] dark:text-[#25A66A]">
                        {(t as any)[`role_${log.userRole}`] || log.userRole}
                      </span>
                    </td>
                    <td className="py-3 font-mono text-[#14532d] dark:text-[#a2e8d7] font-semibold">
                      {log.actionType}
                    </td>
                    <td className="py-3 text-slate-700 dark:text-gray-300">
                      {language === 'ar' ? log.detailsAr : log.detailsEn}
                    </td>
                    <td className="py-3 text-center">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
