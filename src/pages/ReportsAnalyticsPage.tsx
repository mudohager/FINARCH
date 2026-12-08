/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { useArchive } from '../context/ArchiveContext';
import { PieChart, BarChart3, Download, Building, Layers, Shield } from 'lucide-react';
import { DocumentCategory } from '../types';

export const ReportsAnalyticsPage: React.FC = () => {
  const { t, language, theme, approvedDocuments } = useArchive();

  const categoryBreakdown = useMemo(() => {
    const categories: Array<{
      id: DocumentCategory;
      labelAr: string;
      labelEn: string;
      color: string;
    }> = [
      { id: 'contracts', labelAr: 'العقود والاتفاقيات', labelEn: 'Contracts', color: 'bg-emerald-500' },
      { id: 'financial', labelAr: 'التقارير المالية', labelEn: 'Financial Reports', color: 'bg-blue-500' },
      { id: 'invoices', labelAr: 'الفواتير والمدفوعات', labelEn: 'Invoices', color: 'bg-amber-500' },
      { id: 'board_decisions', labelAr: 'قرارات المجلس', labelEn: 'Board Decisions', color: 'bg-purple-500' },
      { id: 'correspondence', labelAr: 'المراسلات', labelEn: 'Correspondence', color: 'bg-teal-500' },
      { id: 'archive_registry', labelAr: 'سجل الحصر', labelEn: 'Archive Register', color: 'bg-indigo-500' },
    ];

    const totalDocs = Math.max(1, approvedDocuments.length);
    return categories.map((cat) => {
      const items = approvedDocuments.filter((d) => d.category === cat.id);
      const val = items.reduce((acc, d) => acc + (d.amount || 0), 0);
      const count = items.length;
      const percent = approvedDocuments.length === 0 ? 0 : Math.round((count / totalDocs) * 100);
      return { ...cat, count, val, percent };
    });
  }, [approvedDocuments]);

  const deptBreakdown = useMemo(() => {
    const map = new Map<string, { nameAr: string; nameEn: string; count: number }>();
    for (const d of approvedDocuments) {
      const existing = map.get(d.departmentKey);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(d.departmentKey, {
          nameAr: d.departmentAr,
          nameEn: d.departmentEn,
          count: 1,
        });
      }
    }
    const total = Math.max(1, approvedDocuments.length);
    return Array.from(map.values()).map((item) => ({
      ...item,
      percent: Math.round((item.count / total) * 100),
    }));
  }, [approvedDocuments]);

  const totalFinancialValue = useMemo(
    () => approvedDocuments.reduce((acc, d) => acc + (d.amount || 0), 0),
    [approvedDocuments]
  );

  const exportFullBackupJson = () => {
    const blob = new Blob([JSON.stringify(approvedDocuments, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.href = url;
    dlAnchorElem.download = `FINARCH_Approved_Archive_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(dlAnchorElem);
    dlAnchorElem.click();
    document.body.removeChild(dlAnchorElem);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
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

        {approvedDocuments.length > 0 && (
          <button
            onClick={exportFullBackupJson}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-[#205D4E50] bg-[#205D4E20] text-[#176B45] dark:text-[#a2e8d7] hover:bg-[#205D4E30] transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t.exportReportJson}</span>
          </button>
        )}
      </div>

      {/* Live Aggregate Overview */}
      <div
        className={`p-6 rounded-3xl border space-y-5 ${
          theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-[#29352E] dark:text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#176B45] dark:text-[#25A66A]" />
            <span>
              {language === 'ar' ? 'توزيع الوثائق المعتمدة حسب التصنيف' : 'Approved Documents by Category'}
            </span>
          </h3>
          <span className="text-xs font-mono text-[#176B45] dark:text-[#25A66A] font-bold bg-[#E5EEE7] dark:bg-emerald-500/10 px-3 py-1 rounded-lg border border-[#176B45]/20">
            {approvedDocuments.length} {language === 'ar' ? 'وثيقة' : 'docs'} •{' '}
            {totalFinancialValue.toLocaleString()} EGP
          </span>
        </div>

        {approvedDocuments.length === 0 ? (
          <p className="text-xs text-center py-8 text-slate-400 font-bold">
            {language === 'ar'
              ? 'لا توجد وثائق معتمدة لعرض الإحصاءات حالياً.'
              : 'No approved documents available to compute analytics yet.'}
          </p>
        ) : (
          <div className="space-y-4">
            {categoryBreakdown.map((item) => (
              <div key={item.id} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-[#29352E] dark:text-gray-200">
                    {language === 'ar' ? item.labelAr : item.labelEn}
                  </span>
                  <span className="font-mono font-bold text-[#176B45] dark:text-[#25A66A]">
                    {item.count} {language === 'ar' ? 'وثيقة' : 'docs'} ({item.percent}%) •{' '}
                    {item.val.toLocaleString()} EGP
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-200 dark:bg-gray-700/40 overflow-hidden">
                  <div className={`h-full ${item.color}`} style={{ width: `${item.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Department & Confidentiality Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          className={`p-6 rounded-3xl border space-y-4 ${
            theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
          }`}
        >
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Building className="w-4 h-4 text-[#1A4E42] dark:text-emerald-400" />
            <span>{language === 'ar' ? 'الوثائق حسب الإدارة المختصة' : 'Documents by Department'}</span>
          </h3>

          {deptBreakdown.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">—</p>
          ) : (
            <div className="space-y-3">
              {deptBreakdown.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-800 dark:text-gray-200 font-medium">
                      {language === 'ar' ? item.nameAr : item.nameEn}
                    </span>
                    <span className="font-mono font-bold text-slate-700 dark:text-gray-400">
                      {item.count} ({item.percent}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-gray-700/40 overflow-hidden">
                    <div className="h-full bg-emerald-600" style={{ width: `${item.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          className={`p-6 rounded-3xl border space-y-4 ${
            theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
          }`}
        >
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#B18A35] dark:text-[#D4AF37]" />
            <span>{t.confidentiality}</span>
          </h3>

          {(['normal', 'confidential', 'top_secret'] as const).map((level) => {
            const count = approvedDocuments.filter((d) => d.confidentiality === level).length;
            const percent =
              approvedDocuments.length === 0
                ? 0
                : Math.round((count / approvedDocuments.length) * 100);
            const label =
              level === 'top_secret'
                ? t.conf_top_secret
                : level === 'confidential'
                  ? t.conf_confidential
                  : t.conf_normal;
            return (
              <div key={level} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-800 dark:text-gray-200 font-medium">{label}</span>
                  <span className="font-mono font-bold text-slate-700 dark:text-gray-400">
                    {count} ({percent}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-gray-700/40 overflow-hidden">
                  <div className="h-full bg-[#B18A35]" style={{ width: `${percent}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
