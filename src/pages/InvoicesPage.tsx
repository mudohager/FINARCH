/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useArchive } from '../context/ArchiveContext';
import { 
  Receipt, 
  Plus, 
  Search, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ArrowUpRight,
  DollarSign,
  Building,
  CreditCard
} from 'lucide-react';

export const InvoicesPage: React.FC = () => {
  const { 
    t, 
    language, 
    theme, 
    documents, 
    setSelectedDocument, 
    setIsUploadModalOpen 
  } = useArchive();

  const [filterStatus, setFilterStatus] = useState<'all' | 'paid' | 'pending' | 'overdue'>('all');
  const invoices = documents.filter(d => !d.isDeleted && d.category === 'invoices');

  const filteredInvoices = invoices.filter(inv => {
    if (filterStatus === 'all') return true;
    return inv.invoiceDetails?.paymentStatus === filterStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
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
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#205D4E] hover:bg-[#287563] text-white shadow-md transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>{t.uploadDoc}</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {[
          { id: 'all', label: language === 'ar' ? 'جميع الفواتير' : 'All Invoices' },
          { id: 'paid', label: t.statusPaid },
          { id: 'pending', label: t.statusPending },
          { id: 'overdue', label: t.statusOverdue },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterStatus(tab.id as any)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterStatus === tab.id
                ? 'bg-[#1A4E42] text-white shadow-xs'
                : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-gray-400 hover:bg-slate-200 dark:hover:text-white border border-[#CBD5E1] dark:border-transparent'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Invoices List / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredInvoices.map((doc) => {
          const inv = doc.invoiceDetails;
          return (
            <div
              key={doc.id}
              onClick={() => setSelectedDocument(doc)}
              className={`p-6 rounded-3xl border saas-card cursor-pointer space-y-4 ${
                theme === 'dark' ? 'bg-[#132019] border-[#24382D] hover:border-[#176B45]' : 'bg-white border-[#DCE3DC] hover:border-[#176B45] shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg border ${
                    theme === 'dark' 
                      ? 'bg-[#176B45]/20 text-[#25A66A] border-[#176B45]/40' 
                      : 'bg-[#E5EEE7] text-[#176B45] border-[#176B45]/30'
                  }`}>
                    {inv?.invoiceNumber || doc.referenceNumber}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    inv?.type === 'receivable' 
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30' 
                      : 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30'
                  }`}>
                    {inv?.type === 'receivable' ? t.receivable : t.payable}
                  </span>
                </div>

                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                  {t.statusPaid}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#29352E] dark:text-white mb-1">
                  {language === 'ar' ? doc.titleAr : doc.titleEn}
                </h3>
                <p className="text-xs text-[#626D65] dark:text-[#A6B7AC]">
                  {t.counterparty}: <span className="font-semibold text-[#29352E] dark:text-gray-200">{language === 'ar' ? doc.relatedPartyAr : doc.relatedPartyEn}</span>
                </p>
              </div>

              <div className={`grid grid-cols-3 gap-2 p-3 rounded-2xl border text-xs ${
                theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
              }`}>
                <div>
                  <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] block">{t.grossAmount}</span>
                  <span className="font-mono font-bold text-[#29352E] dark:text-white">{inv?.grossAmount.toLocaleString()} EGP</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] block">{t.taxAmount}</span>
                  <span className="font-mono text-[#626D65] dark:text-slate-300">{inv?.taxAmount ? `${inv.taxAmount.toLocaleString()} EGP` : '0 EGP'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] block">{t.netTotal}</span>
                  <span className="font-mono font-black text-[#14532d] dark:text-emerald-400">{doc.amount?.toLocaleString()} EGP</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-[#132723]">
                <span className="font-mono">{doc.date}</span>
                <span className="text-[#1A4E42] dark:text-[#76d3b4] font-bold flex items-center gap-1">
                  <span>{language === 'ar' ? 'عرض الفاتورة وسند السداد' : 'View Voucher'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
