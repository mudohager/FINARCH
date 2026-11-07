/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useArchive } from '../context/ArchiveContext';
import { 
  Archive, 
  ShieldCheck, 
  FolderLock, 
  FileText, 
  ExternalLink, 
  CheckCircle2, 
  Clock, 
  Layers, 
  Lock 
} from 'lucide-react';

export const ArchiveRegistryPage: React.FC = () => {
  const { 
    t, 
    language, 
    theme, 
    setIsPdfModalOpen, 
    setSelectedPdfPage 
  } = useArchive();

  const inventoryItems = [
    { code: 'AFD-LEG-001', nameAr: 'ملف العقود والاتفاقيات الاستثمارية', nameEn: 'Investment Contracts File', count: 4, pages: '1 – 3', retentionAr: 'طوال مدة العقد وبعد انتهائه طبقاً للمتطلبات القانونية', retentionEn: 'Full contract term + statutory post-termination custody' },
    { code: 'AFD-FIN-002', nameAr: 'ملف التقارير والقوائم المالية', nameEn: 'Financial Statements File', count: 3, pages: '3 – 6', retentionAr: 'وفق المدد القانونية والضريبية والمحاسبية المعمول بها', retentionEn: 'Statutory tax and audit accounting periods' },
    { code: 'AFD-ADM-003', nameAr: 'ملف القرارات الإدارية والمالية', nameEn: 'Board Decisions File', count: 2, pages: '6 – 7', retentionAr: 'حفظ دائم طويل الأجل لقيمتها الإدارية والتاريخية', retentionEn: 'Permanent corporate retention due to administrative value' },
    { code: 'AFD-COR-004', nameAr: 'ملف مراسلات العملاء والشركاء', nameEn: 'Client Correspondence File', count: 2, pages: '8 – 10', retentionAr: 'وفق طبيعة المعاملة والالتزامات المرتبطة بها', retentionEn: 'Per transaction lifecycle and liability duration' },
    { code: 'AFD-ARC-005', nameAr: 'سجل الحصر والفهرسة الأرشيفية', nameEn: 'Master Index & Registry File', count: 1, pages: '10 – 13', retentionAr: 'طوال فترة عمل الشركة (حفظ أبدي دائم)', retentionEn: 'Permanent corporate archive custody' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Archive className="w-5 h-5 text-[#205D4E]" />
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {t.archiveRegistryTitle}
            </h1>
          </div>
          <p className="text-xs text-gray-400">{t.archiveRegistrySubtitle}</p>
        </div>

        <button
          onClick={() => {
            setIsPdfModalOpen(true);
            setSelectedPdfPage(10);
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-[#205D4E50] bg-[#205D4E20] text-[#a2e8d7] hover:bg-[#205D4E30] transition-all"
        >
          <ExternalLink className="w-4 h-4" />
          <span>{language === 'ar' ? 'معاينة صفحات السجل بالـ PDF (ص 10-13)' : 'View Register in PDF (pp 10-13)'}</span>
        </button>
      </div>

      {/* Custody Information Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`p-5 rounded-3xl border ${theme === 'dark' ? 'bg-[#081513] border-[#1d3630]' : 'bg-white border-[#CBD5E1] shadow-sm'}`}>
          <div className="w-9 h-9 rounded-xl bg-[#DCEDE2] dark:bg-[#205D4E20] text-[#14532d] dark:text-[#8ae0ca] flex items-center justify-center mb-3">
            <FolderLock className="w-5 h-5" />
          </div>
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{t.storageCabinet}</h4>
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {language === 'ar' ? 'خزانة رقم 3 – رف رقم 2 – وحدة الأرشيف المركزي' : 'Vault Cabinet #3 – Shelf #2 – Central Archive'}
          </p>
          <p className="text-[11px] text-slate-600 dark:text-gray-400 mt-1">
            {language === 'ar' ? 'خزائن مقاومة للحرارة والرطوبة ومحمية بنظام أمني مزدوج' : 'Fire & humidity rated vault with dual-custody physical access'}
          </p>
        </div>

        <div className={`p-5 rounded-3xl border ${theme === 'dark' ? 'bg-[#081513] border-[#1d3630]' : 'bg-white border-[#CBD5E1] shadow-sm'}`}>
          <div className="w-9 h-9 rounded-xl bg-[#DCEDE2] dark:bg-emerald-500/20 text-[#14532d] dark:text-emerald-400 flex items-center justify-center mb-3">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{t.hashChecksum}</h4>
          <p className="text-xs font-mono font-bold text-[#14532d] dark:text-emerald-400 truncate">
            sha256:fadf7baf892019c43ef1028399120de3018247df
          </p>
          <p className="text-[11px] text-slate-600 dark:text-gray-400 mt-1">
            {language === 'ar' ? 'تشفير رقمي للنسخ الإلكترونية بصيغة PDF' : 'Cryptographic digital hash verified against repository ledger'}
          </p>
        </div>

        <div className={`p-5 rounded-3xl border ${theme === 'dark' ? 'bg-[#081513] border-[#1d3630]' : 'bg-white border-[#CBD5E1] shadow-sm'}`}>
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center mb-3">
            <Clock className="w-5 h-5" />
          </div>
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            {language === 'ar' ? 'تاريخ الإعداد والاعتماد' : 'Certified Date'}
          </h4>
          <p className="text-sm font-bold font-mono text-slate-900 dark:text-white">31 ديسمبر 2025</p>
          <p className="text-[11px] text-slate-600 dark:text-gray-400 mt-1">
            {language === 'ar' ? 'أخصائي الوثائق والأرشيف + اعتماد مدير النظام' : 'Certified by Archival Specialist & System Admin'}
          </p>
        </div>
      </div>

      {/* Official Master Inventory Table */}
      <div className={`p-6 rounded-3xl border transition-all ${
        theme === 'dark' ? 'bg-[#081513] border-[#1d3630]' : 'bg-white border-[#CBD5E1] shadow-sm'
      }`}>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#1A4E42] dark:text-[#8ae0ca]" />
          <span>{language === 'ar' ? 'جدول الحصر والفهرسة الأرشيفية المعتمد لعام 2025' : 'Official Archival Inventory Ledger FY2025'}</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-start">
            <thead className={`border-b uppercase text-[10px] tracking-wider font-bold ${
              theme === 'dark' ? 'border-[#1d3630] text-slate-400' : 'border-[#CBD5E1] text-slate-800'
            }`}>
              <tr>
                <th className="pb-3 text-start font-bold">{t.archivalCode}</th>
                <th className="pb-3 text-start font-bold">{language === 'ar' ? 'اسم الملف الأرشيفي' : 'Archive File Name'}</th>
                <th className="pb-3 text-start font-bold">{t.itemCount}</th>
                <th className="pb-3 text-start font-bold">{language === 'ar' ? 'الصفحات بالـ PDF' : 'PDF Pages'}</th>
                <th className="pb-3 text-start font-bold">{t.retentionPeriod}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#132723]">
              {inventoryItems.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                  <td className="py-3.5 font-mono font-bold text-[#14532d] dark:text-[#80e5cb]">
                    {item.code}
                  </td>
                  <td className="py-3.5 font-bold text-slate-900 dark:text-gray-200">
                    {language === 'ar' ? item.nameAr : item.nameEn}
                  </td>
                  <td className="py-3.5 font-mono text-slate-900 dark:text-white font-bold">
                    {item.count} {language === 'ar' ? 'وثائق' : 'docs'}
                  </td>
                  <td className="py-3.5 font-mono text-slate-600 dark:text-gray-400">
                    {item.pages}
                  </td>
                  <td className="py-3.5 text-slate-600 dark:text-[#8aa2a0] font-medium">
                    {language === 'ar' ? item.retentionAr : item.retentionEn}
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
