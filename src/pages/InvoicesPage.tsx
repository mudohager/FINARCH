/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useArchive } from '../context/ArchiveContext';
import { Receipt, Plus, Search, ArrowUpRight, CheckCircle2 } from 'lucide-react';

export const InvoicesPage: React.FC = () => {
  const { t, language, theme, approvedDocuments, setSelectedDocument, setIsUploadModalOpen } =
    useArchive();

  const [searchQuery, setSearchQuery] = useState('');
  const invoices = approvedDocuments.filter((d) => d.category === 'invoices');

  const filteredInvoices = invoices.filter((inv) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      inv.titleAr.toLowerCase().includes(q) ||
      inv.titleEn.toLowerCase().includes(q) ||
      inv.archivalCode.toLowerCase().includes(q) ||
      inv.referenceNumber.toLowerCase().includes(q) ||
      inv.relatedPartyAr.toLowerCase().includes(q) ||
      inv.relatedPartyEn.toLowerCase().includes(q)
    );
  });

  const totalInvoicesVal = invoices.reduce((acc, d) => acc + (d.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Receipt className="w-5 h-5 text-[#205D4E]" />
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {t.invoicesTitle}
            </h1>
          </div>
          <p className="text-xs text-gray-400">{t.invoicesSubtitle}</p>
        </div>

        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#205D4E] hover:bg-[#287563] text-white shadow-md transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t.uploadDoc}</span>
        </button>
      </div>

      {/* Real totals + search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`px-4 py-2.5 rounded-2xl border text-xs font-bold ${
              theme === 'dark' ? 'bg-[#132019] border-[#24382D] text-white' : 'bg-white border-[#DCE3DC]'
            }`}
          >
            <span>{invoices.length}</span>{' '}
            <span className="text-[#626D65] dark:text-[#A6B7AC]">
              {language === 'ar' ? 'فواتير معتمدة' : 'Approved Invoices'}
            </span>
          </div>
          <div
            className={`px-4 py-2.5 rounded-2xl border text-xs font-mono font-bold text-[#176B45] dark:text-[#D4AF37] ${
              theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
            }`}
          >
            {totalInvoicesVal.toLocaleString()} EGP
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'ar' ? 'بحث في الفواتير...' : 'Search invoices...'}
            className={`w-full ps-9 pe-4 py-2 rounded-xl text-xs border outline-none ${
              theme === 'dark'
                ? 'border-[#24382D] bg-[#0E1713] text-white'
                : 'border-[#DCE3DC] bg-white text-[#29352E]'
            }`}
          />
        </div>
      </div>

      {filteredInvoices.length === 0 ? (
        <div
          className={`p-10 rounded-3xl border border-dashed text-center space-y-3 ${
            theme === 'dark' ? 'bg-[#101914] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
          }`}
        >
          <Receipt className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
            {language === 'ar'
              ? 'لا توجد فواتير معتمدة في الأرشيف حتى الآن.'
              : 'No approved invoices in the archive yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredInvoices.map((doc) => (
            <div
              key={doc.id}
              onClick={() => setSelectedDocument(doc)}
              className={`p-6 rounded-3xl border saas-card cursor-pointer space-y-4 ${
                theme === 'dark'
                  ? 'bg-[#132019] border-[#24382D] hover:border-[#176B45]'
                  : 'bg-white border-[#DCE3DC] hover:border-[#176B45] shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg border ${
                      theme === 'dark'
                        ? 'bg-[#176B45]/20 text-[#25A66A] border-[#176B45]/40'
                        : 'bg-[#E5EEE7] text-[#176B45] border-[#176B45]/30'
                    }`}
                  >
                    {doc.archivalCode}
                  </span>
                  {doc.referenceNumber && (
                    <span className="font-mono text-[11px] text-[#626D65] dark:text-[#A6B7AC]">
                      {doc.referenceNumber}
                    </span>
                  )}
                </div>

                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{t.status_approved}</span>
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#29352E] dark:text-white mb-1">
                  {language === 'ar' ? doc.titleAr : doc.titleEn}
                </h3>
                <p className="text-xs text-[#626D65] dark:text-[#A6B7AC]">
                  {t.relatedParty}:{' '}
                  <span className="font-semibold text-[#29352E] dark:text-gray-200">
                    {(language === 'ar' ? doc.relatedPartyAr : doc.relatedPartyEn) || '—'}
                  </span>
                </p>
              </div>

              <div
                className={`flex items-center justify-between p-3 rounded-2xl border text-xs ${
                  theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
                }`}
              >
                <span className="text-[#626D65] dark:text-[#A6B7AC]">{t.amount}:</span>
                <span className="font-mono font-black text-[#14532d] dark:text-emerald-400">
                  {doc.amount > 0 ? `${doc.amount.toLocaleString()} ${doc.currency || 'EGP'}` : '—'}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-[#132723]">
                <span className="font-mono">{doc.date}</span>
                <span className="text-[#1A4E42] dark:text-[#76d3b4] font-bold flex items-center gap-1">
                  <span>{t.view}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
