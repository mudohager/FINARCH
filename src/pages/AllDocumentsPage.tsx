/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useArchive } from '../context/ArchiveContext';
import {
  Files,
  Plus,
  Search,
  Download,
  FileSignature,
  BarChart3,
  Receipt,
  Landmark,
  Mail,
  Archive,
  Eye,
  Shield,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RotateCcw,
  Trash2,
  SlidersHorizontal,
  Building,
} from 'lucide-react';
import { DocumentCategory, ConfidentialityLevel, DocumentStatus } from '../types';

export const AllDocumentsPage: React.FC = () => {
  const {
    t,
    language,
    theme,
    approvedDocuments,
    setSelectedDocument,
    setIsUploadModalOpen,
    globalSearchQuery,
    setGlobalSearchQuery,
    softDeleteDocument,
    currentUser,
  } = useArchive();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedConf, setSelectedConf] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  if (!currentUser) return null;

  const filteredDocs = approvedDocuments.filter((doc) => {
    const search = globalSearchQuery.toLowerCase().trim();
    const matchesSearch =
      !search ||
      doc.titleAr.toLowerCase().includes(search) ||
      doc.titleEn.toLowerCase().includes(search) ||
      doc.archivalCode.toLowerCase().includes(search) ||
      doc.referenceNumber.toLowerCase().includes(search) ||
      doc.relatedPartyAr.toLowerCase().includes(search) ||
      doc.relatedPartyEn.toLowerCase().includes(search) ||
      (doc.ocrTextAr && doc.ocrTextAr.toLowerCase().includes(search)) ||
      (doc.ocrTextEn && doc.ocrTextEn.toLowerCase().includes(search));

    if (!matchesSearch) return false;
    if (selectedCategory !== 'all' && doc.category !== selectedCategory) return false;
    if (selectedConf !== 'all' && doc.confidentiality !== selectedConf) return false;
    if (selectedStatus !== 'all' && doc.status !== selectedStatus) return false;

    return true;
  });

  const isFiltered =
    !!globalSearchQuery ||
    selectedCategory !== 'all' ||
    selectedConf !== 'all' ||
    selectedStatus !== 'all';

  const resetFilters = () => {
    setGlobalSearchQuery('');
    setSelectedCategory('all');
    setSelectedConf('all');
    setSelectedStatus('all');
  };

  const exportCsv = () => {
    const headers = [
      'ArchivalCode',
      'Reference',
      'Title',
      'Category',
      'Date',
      'RelatedParty',
      'Amount',
      'Currency',
      'Confidentiality',
      'Status',
    ];
    const rows = filteredDocs.map((d) => [
      d.archivalCode,
      d.referenceNumber,
      `"${(language === 'ar' ? d.titleAr : d.titleEn).replace(/"/g, '""')}"`,
      d.category,
      d.date,
      `"${(language === 'ar' ? d.relatedPartyAr : d.relatedPartyEn).replace(/"/g, '""')}"`,
      d.amount || 0,
      d.currency || 'EGP',
      d.confidentiality,
      d.status,
    ]);
    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `FINARCH_Approved_Archive_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getCategoryIcon = (category: DocumentCategory) => {
    switch (category) {
      case 'contracts':
        return FileSignature;
      case 'financial':
        return BarChart3;
      case 'invoices':
        return Receipt;
      case 'board_decisions':
        return Landmark;
      case 'correspondence':
        return Mail;
      case 'archive_registry':
      default:
        return Archive;
    }
  };

  const getConfidentialityBadge = (level: ConfidentialityLevel) => {
    switch (level) {
      case 'top_secret':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 whitespace-nowrap">
            <ShieldAlert className="w-3 h-3 text-rose-500 shrink-0" />
            <span>{t.conf_top_secret}</span>
          </span>
        );
      case 'confidential':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 whitespace-nowrap">
            <Shield className="w-3 h-3 text-amber-500 shrink-0" />
            <span>{t.conf_confidential}</span>
          </span>
        );
      case 'normal':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
            <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" />
            <span>{t.conf_normal}</span>
          </span>
        );
    }
  };

  const getStatusBadge = (status: DocumentStatus) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 text-[#0d3b30] dark:text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
            <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
            <span>{t.status_approved}</span>
          </span>
        );
      case 'pending_review':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 whitespace-nowrap">
            <Clock className="w-3 h-3 text-amber-500 shrink-0" />
            <span>{t.status_pending_review}</span>
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30 whitespace-nowrap">
            <AlertTriangle className="w-3 h-3 text-rose-500 shrink-0" />
            <span>{t.status_rejected}</span>
          </span>
        );
      case 'archived':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 whitespace-nowrap">
            <Archive className="w-3 h-3 text-indigo-500 shrink-0" />
            <span>{t.status_archived}</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 select-none">
      {/* Header */}
      <div
        className={`p-6 rounded-3xl border relative overflow-hidden transition-all shadow-xl ${
          theme === 'dark'
            ? 'bg-gradient-to-br from-[#080D0B] via-[#0E1713] to-[#132019] border-[#24382D]'
            : 'bg-white border-[#DCE3DC] shadow-xs'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#176B45]/20 border border-[#176B45]/40 flex items-center justify-center text-[#176B45] dark:text-emerald-400 shadow-sm">
              <Files className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                {t.allDocuments}
              </h1>
              <p className="text-xs text-gray-500 dark:text-[#A6B7AC]">
                {language === 'ar'
                  ? 'الفهرس الموحد لجميع الوثائق المعتمدة في قاعدة البيانات'
                  : 'Unified registry of all approved archive documents stored in Firestore'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            {filteredDocs.length > 0 && (
              <button
                onClick={exportCsv}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-gray-300 dark:border-[#24382D] bg-white dark:bg-[#101914] text-gray-700 dark:text-gray-200 hover:bg-black/5 dark:hover:bg-white/5 transition-all shadow-xs cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#D4AF37]" />
                <span>{t.export} CSV</span>
              </button>
            )}

            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-[#176B45] to-[#25A66A] hover:brightness-110 text-white shadow-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.uploadDoc}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div
        className={`p-4 sm:p-5 rounded-3xl border transition-all shadow-lg space-y-4 ${
          theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
        }`}
      >
        <div className="flex items-center justify-between gap-3 pb-2 border-b border-gray-100 dark:border-[#1e342a]">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#176B45] dark:text-[#D4AF37]">
            <SlidersHorizontal className="w-4 h-4" />
            <span>{t.filter}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold font-mono px-3 py-1 rounded-full bg-[#176B45]/15 text-[#176B45] dark:text-emerald-400 border border-[#176B45]/30">
              {filteredDocs.length} / {approvedDocuments.length}
            </span>

            {isFiltered && (
              <button
                onClick={resetFilters}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.resetFilters}</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 text-gray-400" />
            <input
              type="text"
              value={globalSearchQuery}
              onChange={(e) => setGlobalSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className={`w-full ps-9 pe-4 py-2.5 rounded-2xl text-xs border outline-none transition-all ${
                theme === 'dark'
                  ? 'bg-[#132019] border-[#24382D] text-white focus:border-[#25A66A]'
                  : 'bg-slate-50 border-[#DCE3DC] text-[#29352E] focus:border-[#176B45]'
              }`}
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className={`w-full px-3.5 py-2.5 rounded-2xl text-xs border outline-none cursor-pointer ${
              theme === 'dark'
                ? 'bg-[#132019] border-[#24382D] text-white'
                : 'bg-slate-50 border-[#DCE3DC] text-[#29352E]'
            }`}
          >
            <option value="all">{t.allCategories}</option>
            <option value="contracts">{t.contracts}</option>
            <option value="financial">{t.financialReports}</option>
            <option value="invoices">{t.invoices}</option>
            <option value="board_decisions">{t.boardDecisions}</option>
            <option value="correspondence">{t.correspondence}</option>
            <option value="archive_registry">{t.archiveRegistry}</option>
          </select>

          <select
            value={selectedConf}
            onChange={(e) => setSelectedConf(e.target.value)}
            className={`w-full px-3.5 py-2.5 rounded-2xl text-xs border outline-none cursor-pointer ${
              theme === 'dark'
                ? 'bg-[#132019] border-[#24382D] text-white'
                : 'bg-slate-50 border-[#DCE3DC] text-[#29352E]'
            }`}
          >
            <option value="all">{t.allConfidentialities}</option>
            <option value="normal">{t.conf_normal}</option>
            <option value="confidential">{t.conf_confidential}</option>
            <option value="top_secret">{t.conf_top_secret}</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className={`w-full px-3.5 py-2.5 rounded-2xl text-xs border outline-none cursor-pointer ${
              theme === 'dark'
                ? 'bg-[#132019] border-[#24382D] text-white'
                : 'bg-slate-50 border-[#DCE3DC] text-[#29352E]'
            }`}
          >
            <option value="all">{t.allStatuses}</option>
            <option value="approved">{t.status_approved}</option>
            <option value="archived">{t.status_archived}</option>
          </select>
        </div>
      </div>

      {/* Table View */}
      <div
        className={`hidden md:block rounded-3xl border overflow-hidden shadow-2xl ${
          theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
        }`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-start border-collapse min-w-[960px]">
            <thead
              className={`border-b uppercase text-[11px] tracking-wider font-extrabold ${
                theme === 'dark'
                  ? 'border-[#24382D] text-[#A6B7AC] bg-[#080D0B]'
                  : 'border-[#DCE3DC] text-[#29352E] bg-[#F6F8F5]'
              }`}
            >
              <tr>
                <th className="py-4 px-5 text-start font-bold">{t.archivalCode}</th>
                <th className="py-4 px-5 text-start font-bold">{t.title}</th>
                <th className="py-4 px-5 text-start font-bold">{t.category}</th>
                <th className="py-4 px-5 text-start font-bold">{t.relatedParty}</th>
                <th className="py-4 px-5 text-start font-bold">{t.amount}</th>
                <th className="py-4 px-5 text-start font-bold">{t.confidentiality}</th>
                <th className="py-4 px-5 text-start font-bold">{t.status}</th>
                <th className="py-4 px-5 text-end font-bold">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-[#1a2d24]">
              {filteredDocs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-14 text-center text-gray-400 font-bold">
                    {language === 'ar'
                      ? 'لا توجد وثائق معتمدة حالياً. يمكنك رفع وثيقة جديدة ثم اعتمادها.'
                      : 'No approved documents found. Upload and approve a document to appear here.'}
                  </td>
                </tr>
              ) : (
                filteredDocs.map((doc) => {
                  const CatIcon = getCategoryIcon(doc.category);
                  return (
                    <tr
                      key={doc.id}
                      onClick={() => setSelectedDocument(doc)}
                      className={`transition-all cursor-pointer ${
                        theme === 'dark' ? 'hover:bg-[#13241b]' : 'hover:bg-[#F2F8F4]'
                      }`}
                    >
                      <td className="py-4 px-5 font-mono font-black text-xs text-[#176B45] dark:text-[#7de3c6] whitespace-nowrap">
                        {doc.archivalCode}
                      </td>
                      <td className="py-4 px-5">
                        <p className="font-extrabold text-slate-900 dark:text-white text-xs line-clamp-2">
                          {language === 'ar' ? doc.titleAr : doc.titleEn}
                        </p>
                        <p className="text-[10px] font-mono text-slate-500">
                          {doc.referenceNumber ? `${doc.referenceNumber} • ` : ''}
                          {doc.date}
                        </p>
                      </td>
                      <td className="py-4 px-5">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-black/5 dark:bg-white/5 text-xs font-bold">
                          <CatIcon className="w-3.5 h-3.5 text-[#176B45] dark:text-emerald-400 shrink-0" />
                          <span>{(t[doc.category as keyof typeof t] as string) || doc.category}</span>
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-[#A6B7AC]">
                          <Building className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span className="truncate max-w-[180px]">
                            {(language === 'ar' ? doc.relatedPartyAr : doc.relatedPartyEn) || '—'}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-5 font-mono font-extrabold text-xs text-[#176B45] dark:text-[#D4AF37] whitespace-nowrap">
                        {doc.amount > 0 ? `${doc.amount.toLocaleString()} ${doc.currency || 'EGP'}` : '—'}
                      </td>
                      <td className="py-4 px-5">{getConfidentialityBadge(doc.confidentiality)}</td>
                      <td className="py-4 px-5">{getStatusBadge(doc.status)}</td>
                      <td className="py-4 px-5 text-end">
                        <div
                          className="flex items-center justify-end gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => setSelectedDocument(doc)}
                            className="p-2 rounded-xl border border-gray-200 dark:border-[#24382D] bg-white dark:bg-[#132019] hover:bg-[#176B45] hover:text-white text-slate-700 dark:text-slate-300 cursor-pointer"
                            title={t.view}
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {(currentUser.role === 'admin' || currentUser.canPermanentlyDelete) && (
                            <button
                              onClick={async () => {
                                if (
                                  window.confirm(
                                    language === 'ar'
                                      ? `نقل الوثيقة ${doc.archivalCode} إلى سلة المحذوفات؟`
                                      : `Move ${doc.archivalCode} to Trash?`
                                  )
                                ) {
                                  await softDeleteDocument(doc.id);
                                }
                              }}
                              className="p-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white cursor-pointer"
                              title={t.delete}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile View */}
      <div className="block md:hidden space-y-4">
        {filteredDocs.length === 0 ? (
          <div className="p-8 text-center text-xs font-bold text-gray-400 bg-white dark:bg-[#0E1713] rounded-3xl border border-gray-200 dark:border-[#24382D]">
            {language === 'ar' ? 'لا توجد وثائق معتمدة' : 'No approved documents found'}
          </div>
        ) : (
          filteredDocs.map((doc) => (
            <div
              key={doc.id}
              onClick={() => setSelectedDocument(doc)}
              className={`p-5 rounded-3xl border cursor-pointer space-y-3 shadow-lg ${
                theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-[#176B45]/15 text-xs font-mono font-bold text-[#176B45] dark:text-[#7de3c6]">
                  {doc.archivalCode}
                </span>
                {getConfidentialityBadge(doc.confidentiality)}
              </div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {language === 'ar' ? doc.titleAr : doc.titleEn}
              </h3>
              <div className="pt-2 border-t border-gray-100 dark:border-[#1a2d24] flex items-center justify-between">
                <span className="font-mono font-bold text-xs text-[#176B45] dark:text-[#D4AF37]">
                  {doc.amount > 0 ? `${doc.amount.toLocaleString()} ${doc.currency || 'EGP'}` : '—'}
                </span>
                {getStatusBadge(doc.status)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
