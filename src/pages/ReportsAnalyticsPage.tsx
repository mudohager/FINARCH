/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useArchive } from '../context/ArchiveContext';
import { 
  PieChart, 
  BarChart3, 
  Download, 
  FileText, 
  TrendingUp, 
  Building, 
  ShieldCheck, 
  Layers 
} from 'lucide-react';

export const ReportsAnalyticsPage: React.FC = () => {
  const { 
    t, 
    language, 
    theme, 
    activeDocuments, 
    documents, 
    setSelectedDocument 
  } = useArchive();

  // Financial comparative data for 2025
  const periods = [
    { nameAr: 'الربع الأول', nameEn: 'Q1 2025', rev: 6.5, exp: 4.2, profit: 2.3 },
    { nameAr: 'النصف الأول', nameEn: 'H1 2025', rev: 14.0, exp: 9.0, profit: 5.0 },
    { nameAr: 'السنة المالية', nameEn: 'Annual 2025', rev: 32.0, exp: 23.0, profit: 9.0 },
  ];

  // Contracts by partner
  const contractBreakdown = [
    { partnerAr: 'شركة النخبة للتطوير العقاري', partnerEn: 'El Nokhbar Real Estate', val: 12, percent: 42, color: 'bg-emerald-500' },
    { partnerAr: 'شركة التمويل المتقدم', partnerEn: 'Advanced Financing Co.', val: 8, percent: 28, color: 'bg-blue-500' },
    { partnerAr: 'شركة الريادة لإدارة المشروعات', partnerEn: 'El Reyada Project Mgmt', val: 5, percent: 18, color: 'bg-amber-500' },
    { partnerAr: 'شركة المستقبل للتوريدات', partnerEn: 'El Mostaqbal Supplies', val: 3.5, percent: 12, color: 'bg-purple-500' },
  ];

  // Docs by department
  const deptBreakdown = [
    { nameAr: 'الإدارة القانونية', nameEn: 'Legal Department', count: 4, percent: 33 },
    { nameAr: 'الإدارة المالية والمحاسبية', nameEn: 'Finance & Accounting', count: 5, percent: 42 },
    { nameAr: 'مجلس الإدارة', nameEn: 'Board of Directors', count: 2, percent: 17 },
    { nameAr: 'خدمة العملاء ووحدة الأرشيف', nameEn: 'Client & Archive Unit', count: 2, percent: 17 },
  ];

  const exportFullBackupJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(documents, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute('href', dataStr);
    dlAnchorElem.setAttribute('download', `FINARCH_Database_Backup_${new Date().toISOString().split('T')[0]}.json`);
    dlAnchorElem.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <PieChart className="w-5 h-5 text-[#205D4E]" />
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {t.analyticsTitle}
            </h1>
          </div>
          <p className="text-xs text-gray-400">{t.analyticsSubtitle}</p>
        </div>

        <button
          onClick={exportFullBackupJson}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-[#205D4E50] bg-[#205D4E20] text-[#a2e8d7] hover:bg-[#205D4E30] transition-all"
        >
          <Download className="w-4 h-4" />
          <span>{t.exportReportJson}</span>
        </button>
      </div>

      {/* Chart 1: Revenue vs Expenses FY2025 */}
      <div className={`p-6 rounded-3xl border transition-all space-y-6 ${
        theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
      }`}>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#29352E] dark:text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#176B45] dark:text-[#25A66A]" />
            <span>{t.revVsExp}</span>
          </h3>
          <span className="text-xs font-mono text-[#176B45] dark:text-[#25A66A] font-bold bg-[#E5EEE7] dark:bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-[#176B45]/20">
            صافي الربح السنوي: 9,000,000 EGP
          </span>
        </div>

        <div className="space-y-6">
          {periods.map((p, idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#29352E] dark:text-gray-200">
                  {language === 'ar' ? p.nameAr : p.nameEn}
                </span>
                <span className="font-mono text-[#176B45] dark:text-[#25A66A] font-bold">
                  {language === 'ar' ? 'أرباح:' : 'Profit:'} {p.profit}M EGP
                </span>
              </div>

              {/* Stacked comparison bar */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-[11px] font-mono">
                  <span className="w-16 text-[#626D65] dark:text-[#A6B7AC]">{language === 'ar' ? 'إيرادات' : 'Revenue'}</span>
                  <div className="flex-1 h-3 rounded-full bg-slate-200 dark:bg-gray-700/40 overflow-hidden">
                    <div 
                      className="h-full bg-[#176B45]"
                      style={{ width: `${(p.rev / 35) * 100}%` }}
                    ></div>
                  </div>
                  <span className="w-16 text-end text-[#176B45] dark:text-[#25A66A] font-bold">{p.rev}M</span>
                </div>

                <div className="flex items-center gap-2 text-[11px] font-mono">
                  <span className="w-16 text-[#626D65] dark:text-[#A6B7AC]">{language === 'ar' ? 'مصروفات' : 'Expenses'}</span>
                  <div className="flex-1 h-3 rounded-full bg-slate-200 dark:bg-gray-700/40 overflow-hidden">
                    <div 
                      className="h-full bg-rose-600"
                      style={{ width: `${(p.exp / 35) * 100}%` }}
                    ></div>
                  </div>
                  <span className="w-16 text-end text-rose-600 dark:text-rose-400 font-bold">{p.exp}M</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Grid: Contract Valuation Breakdown & Departmental Volume */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contract breakdown */}
        <div className={`p-6 rounded-3xl border transition-all space-y-4 ${
          theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
        }`}>
          <h3 className="text-sm font-bold text-[#29352E] dark:text-white flex items-center gap-2">
            <Building className="w-4 h-4 text-[#176B45] dark:text-[#25A66A]" />
            <span>{t.contractDistribution}</span>
          </h3>

          <div className="space-y-3">
            {contractBreakdown.map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#29352E] dark:text-gray-200 font-medium">
                    {language === 'ar' ? item.partnerAr : item.partnerEn}
                  </span>
                  <span className="font-mono font-bold text-[#176B45] dark:text-[#25A66A]">{item.val}M EGP ({item.percent}%)</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-gray-700/40 overflow-hidden">
                  <div 
                    className={`h-full ${item.color}`}
                    style={{ width: `${item.percent * 2}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dept breakdown */}
        <div className={`p-6 rounded-3xl border transition-all space-y-4 ${
          theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
        }`}>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#1A4E42] dark:text-emerald-400" />
            <span>{t.docsByDepartment}</span>
          </h3>

          <div className="space-y-3">
            {deptBreakdown.map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-800 dark:text-gray-200 font-medium">
                    {language === 'ar' ? item.nameAr : item.nameEn}
                  </span>
                  <span className="font-mono font-bold text-slate-700 dark:text-gray-400">{item.count} {language === 'ar' ? 'وثائق' : 'files'}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-gray-700/40 overflow-hidden">
                  <div 
                    className="h-full bg-emerald-600"
                    style={{ width: `${item.percent * 2}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
