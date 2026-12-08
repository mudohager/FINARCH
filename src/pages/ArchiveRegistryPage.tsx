/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useArchive } from '../context/ArchiveContext';
import { Archive, ShieldCheck, Layers, Plus, Eye, FileText } from 'lucide-react';
import { formatFileSize } from '../utils/fileProcessing';

export const ArchiveRegistryPage: React.FC = () => {
  const { t, language, theme, approvedDocuments, setSelectedDocument, setIsUploadModalOpen } =
    useArchive();

  const [scope, setScope] = useState<'all_approved' | 'arc_only'>('all_approved');

  const arcOnlyDocs = approvedDocuments.filter((d) => d.category === 'archive_registry');
  const displayDocs = scope === 'arc_only' ? arcOnlyDocs : approvedDocuments;

  return (
    <div className="space-y-6">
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
          onClick={() => setIsUploadModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#176B45] hover:bg-[#25A66A] text-white shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t.uploadDoc}</span>
        </button>
      </div>

      {/* Live Custody Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          className={`p-5 rounded-3xl border ${
            theme === 'dark' ? 'bg-[#081513] border-[#1d3630]' : 'bg-white border-[#CBD5E1] shadow-sm'
          }`}
        >
          <div className="w-9 h-9 rounded-xl bg-[#DCEDE2] dark:bg-[#205D4E20] text-[#14532d] dark:text-[#8ae0ca] flex items-center justify-center mb-3">
            <Layers className="w-5 h-5" />
          </div>
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            {language === 'ar' ? 'إجمالي السجلات المعتمدة' : 'Approved Registry Count'}
          </h4>
          <p className="text-2xl font-black font-mono text-slate-900 dark:text-white">
            {approvedDocuments.length}
          </p>
        </div>

        <div
          className={`p-5 rounded-3xl border ${
            theme === 'dark' ? 'bg-[#081513] border-[#1d3630]' : 'bg-white border-[#CBD5E1] shadow-sm'
          }`}
        >
          <div className="w-9 h-9 rounded-xl bg-[#DCEDE2] dark:bg-emerald-500/20 text-[#14532d] dark:text-emerald-400 flex items-center justify-center mb-3">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            {t.hashChecksum}
          </h4>
          <p className="text-xs font-mono font-bold text-[#14532d] dark:text-emerald-400">
            {approvedDocuments.length > 0
              ? `SHA-256 (${approvedDocuments.filter((d) => !!d.fileHash).length}/${approvedDocuments.length})`
              : 'SHA-256 Ready'}
          </p>
        </div>

        <div
          className={`p-5 rounded-3xl border ${
            theme === 'dark' ? 'bg-[#081513] border-[#1d3630]' : 'bg-white border-[#CBD5E1] shadow-sm'
          }`}
        >
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center mb-3">
            <FileText className="w-5 h-5" />
          </div>
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            {language === 'ar' ? 'سجلات تصنيف الحصر (ARC)' : 'ARC Category Records'}
          </h4>
          <p className="text-2xl font-black font-mono text-slate-900 dark:text-white">
            {arcOnlyDocs.length}
          </p>
        </div>
      </div>

      {/* Scope Toggle */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setScope('all_approved')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
            scope === 'all_approved'
              ? 'bg-[#176B45] text-white'
              : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-gray-300'
          }`}
        >
          {language === 'ar' ? 'الفهرس الموحد لجميع الوثائق المعتمدة' : 'All Approved Registry'}
        </button>
        <button
          onClick={() => setScope('arc_only')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
            scope === 'arc_only'
              ? 'bg-[#176B45] text-white'
              : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-gray-300'
          }`}
        >
          {language === 'ar' ? 'سجلات تصنيف ARC فقط' : 'ARC Category Only'}
        </button>
      </div>

      {/* Live Inventory Table */}
      <div
        className={`p-6 rounded-3xl border transition-all ${
          theme === 'dark' ? 'bg-[#081513] border-[#1d3630]' : 'bg-white border-[#CBD5E1] shadow-sm'
        }`}
      >
        {displayDocs.length === 0 ? (
          <div className="py-10 text-center text-xs font-bold text-slate-400">
            {language === 'ar'
              ? 'لا توجد سجلات أرشيفية معتمدة حالياً.'
              : 'No approved archive registry records yet.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead
                className={`border-b uppercase text-[10px] tracking-wider font-bold ${
                  theme === 'dark' ? 'border-[#1d3630] text-slate-400' : 'border-[#CBD5E1] text-slate-800'
                }`}
              >
                <tr>
                  <th className="pb-3 text-start font-bold">{t.archivalCode}</th>
                  <th className="pb-3 text-start font-bold">{t.title}</th>
                  <th className="pb-3 text-start font-bold">{t.category}</th>
                  <th className="pb-3 text-start font-bold">{language === 'ar' ? 'الملف والحجم' : 'File & Size'}</th>
                  <th className="pb-3 text-start font-bold">SHA-256</th>
                  <th className="pb-3 text-end font-bold">{t.view}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#132723]">
                {displayDocs.map((doc) => (
                  <tr
                    key={doc.id}
                    onClick={() => setSelectedDocument(doc)}
                    className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 font-mono font-bold text-[#14532d] dark:text-[#80e5cb] whitespace-nowrap">
                      {doc.archivalCode}
                    </td>
                    <td className="py-3.5 font-bold text-slate-900 dark:text-gray-200">
                      {language === 'ar' ? doc.titleAr : doc.titleEn}
                    </td>
                    <td className="py-3.5 text-slate-600 dark:text-gray-300">
                      {(t[doc.category as keyof typeof t] as string) || doc.category}
                    </td>
                    <td className="py-3.5 font-mono text-slate-600 dark:text-gray-400">
                      {doc.fileName} ({formatFileSize(doc.fileSize)})
                    </td>
                    <td className="py-3.5 font-mono text-[11px] text-slate-500">
                      {doc.fileHash ? `${doc.fileHash.slice(0, 16)}…` : '—'}
                    </td>
                    <td className="py-3.5 text-end">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDocument(doc);
                        }}
                        className="p-1.5 rounded-lg border border-[#176B45]/30 text-[#176B45] dark:text-emerald-400 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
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
