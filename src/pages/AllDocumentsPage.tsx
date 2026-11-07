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
  Filter, 
  Download, 
  FileText, 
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
  Sparkles,
  Building,
  DollarSign
} from 'lucide-react';
import { DocumentCategory, ConfidentialityLevel, DocumentStatus } from '../types';

export const AllDocumentsPage: React.FC = () => {
  const { 
    t, 
    language, 
    theme, 
    activeDocuments, 
    setSelectedDocument, 
    setIsUploadModalOpen,
    globalSearchQuery,
    setGlobalSearchQuery,
    softDeleteDocument,
    currentUser
  } = useArchive();

  // Filters State
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedConf, setSelectedConf] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [showMobileFilters, setShowMobileFilters] = useState<boolean>(false);

  // Multi-Filter Calculation
  const filteredDocs = activeDocuments.filter((doc) => {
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

  const isFiltered = globalSearchQuery || selectedCategory !== 'all' || selectedConf !== 'all' || selectedStatus !== 'all';

  const resetFilters = () => {
    setGlobalSearchQuery('');
    setSelectedCategory('all');
    setSelectedConf('all');
    setSelectedStatus('all');
  };

  const exportCsv = () => {
    const headers = ['ArchivalCode', 'Reference', 'Title', 'Category', 'Date', 'RelatedParty', 'Amount', 'Confidentiality', 'Status'];
    const rows = filteredDocs.map(d => [
      d.archivalCode,
      d.referenceNumber,
      `"${language === 'ar' ? d.titleAr : d.titleEn}"`,
      d.category,
      d.date,
      `"${language === 'ar' ? d.relatedPartyAr : d.relatedPartyEn}"`,
      d.amount || 0,
      d.confidentiality,
      d.status
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `FINARCH_Master_Archive_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getCategoryIcon = (category: DocumentCategory) => {
    switch (category) {
      case 'contracts': return FileSignature;
      case 'financial': return BarChart3;
      case 'invoices': return Receipt;
      case 'board_decisions': return Landmark;
      case 'correspondence': return Mail;
      case 'archive_registry':
      default: return Archive;
    }
  };

  const getConfidentialityBadge = (level: ConfidentialityLevel) => {
    switch (level) {
      case 'top_secret':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 shadow-xs whitespace-nowrap">
            <ShieldAlert className="w-3 h-3 text-rose-500 shrink-0" />
            <span>{language === 'ar' ? 'سري للغاية' : 'Top Secret'}</span>
          </span>
        );
      case 'confidential':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 shadow-xs whitespace-nowrap">
            <Shield className="w-3 h-3 text-amber-500 shrink-0" />
            <span>{language === 'ar' ? 'سري' : 'Confidential'}</span>
          </span>
        );
      case 'normal':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 shadow-xs whitespace-nowrap">
            <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" />
            <span>{language === 'ar' ? 'عادي' : 'Normal'}</span>
          </span>
        );
    }
  };

  const getStatusBadge = (status: DocumentStatus) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 text-[#0d3b30] dark:text-emerald-300 border border-emerald-500/30 shadow-xs whitespace-nowrap">
            <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
            <span>{language === 'ar' ? 'ساري ومعتمد' : 'Approved'}</span>
          </span>
        );
      case 'under_review':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 shadow-xs whitespace-nowrap">
            <Clock className="w-3 h-3 text-amber-500 shrink-0" />
            <span>{language === 'ar' ? 'قيد المراجعة' : 'Under Review'}</span>
          </span>
        );
      case 'revision_requested':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30 shadow-xs whitespace-nowrap">
            <AlertTriangle className="w-3 h-3 text-rose-500 shrink-0" />
            <span>{language === 'ar' ? 'مطلوب تعديل' : 'Revision Required'}</span>
          </span>
        );
      case 'archived':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 shadow-xs whitespace-nowrap">
            <Archive className="w-3 h-3 text-indigo-500 shrink-0" />
            <span>{language === 'ar' ? 'مؤرشف نهائياً' : 'Archived'}</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 select-none">
      
      {/* Executive Page Header */}
      <div className={`p-6 rounded-3xl border relative overflow-hidden transition-all shadow-xl ${
        theme === 'dark' 
          ? 'bg-gradient-to-br from-[#080D0B] via-[#0E1713] to-[#132019] border-[#24382D]' 
          : 'bg-white border-[#DCE3DC] shadow-xs'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-2xl bg-[#176B45]/20 border border-[#176B45]/40 flex items-center justify-center text-[#176B45] dark:text-emerald-400 shadow-sm">
                <Files className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                  {t.allDocuments}
                </h1>
                <p className="text-xs text-gray-500 dark:text-[#A6B7AC]">
                  {language === 'ar' ? 'الفهرس الموحد لجميع الوثائق المودعة بالأرشيف المالي والقانوني لشركة أفق' : 'Unified master registry of all archived legal and financial records for Ofok Co.'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              onClick={exportCsv}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-gray-300 dark:border-[#24382D] bg-white dark:bg-[#101914] text-gray-700 dark:text-gray-200 hover:bg-black/5 dark:hover:bg-white/5 transition-all shadow-xs cursor-pointer active:scale-95"
            >
              <Download className="w-4 h-4 text-[#D4AF37]" />
              <span>{t.export} CSV</span>
            </button>

            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-[#176B45] to-[#25A66A] hover:brightness-110 text-white shadow-lg shadow-[#176B45]/30 cursor-pointer active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>{t.uploadDoc}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Advanced Filter Toolbar & Multi-Parameter Controls */}
      <div className={`p-4 sm:p-5 rounded-3xl border transition-all shadow-lg space-y-4 ${
        theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
      }`}>
        <div className="flex items-center justify-between gap-3 pb-2 border-b border-gray-100 dark:border-[#1e342a]">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#176B45] dark:text-[#D4AF37]">
            <SlidersHorizontal className="w-4 h-4" />
            <span>{language === 'ar' ? 'أدوات التصفية والبحث المتقدم في البيانات:' : 'Advanced Search & Multi-Filter Pipeline:'}</span>
          </div>

          {/* Results Badge */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold font-mono px-3 py-1 rounded-full bg-[#176B45]/15 text-[#176B45] dark:text-emerald-400 border border-[#176B45]/30">
              {language === 'ar' ? `عرض ${filteredDocs.length} من أصل ${activeDocuments.length} وثيقة` : `Showing ${filteredDocs.length} of ${activeDocuments.length} Records`}
            </span>

            {isFiltered && (
              <button
                onClick={resetFilters}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-500/25 transition-all cursor-pointer"
                title={language === 'ar' ? 'إعادة ضبط الفلاتر' : 'Reset Filters'}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'تصفير الفلاتر' : 'Reset'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Box */}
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

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-2xl text-xs border outline-none cursor-pointer transition-all ${
                theme === 'dark'
                  ? 'bg-[#132019] border-[#24382D] text-white focus:border-[#25A66A]'
                  : 'bg-slate-50 border-[#DCE3DC] text-[#29352E] focus:border-[#176B45]'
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
          </div>

          {/* Confidentiality Filter */}
          <div>
            <select
              value={selectedConf}
              onChange={(e) => setSelectedConf(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-2xl text-xs border outline-none cursor-pointer transition-all ${
                theme === 'dark'
                  ? 'bg-[#132019] border-[#24382D] text-white focus:border-[#25A66A]'
                  : 'bg-slate-50 border-[#DCE3DC] text-[#29352E] focus:border-[#176B45]'
              }`}
            >
              <option value="all">{t.allConfidentialities}</option>
              <option value="normal">{t.conf_normal}</option>
              <option value="confidential">{t.conf_confidential}</option>
              <option value="top_secret">{t.conf_top_secret}</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-2xl text-xs border outline-none cursor-pointer transition-all ${
                theme === 'dark'
                  ? 'bg-[#132019] border-[#24382D] text-white focus:border-[#25A66A]'
                  : 'bg-slate-50 border-[#DCE3DC] text-[#29352E] focus:border-[#176B45]'
              }`}
            >
              <option value="all">{language === 'ar' ? 'جميع الحالات' : 'All Statuses'}</option>
              <option value="approved">{language === 'ar' ? 'ساري ومعتمد' : 'Approved'}</option>
              <option value="under_review">{language === 'ar' ? 'قيد المراجعة' : 'Under Review'}</option>
              <option value="revision_requested">{language === 'ar' ? 'مطلوب تعديل' : 'Revision Required'}</option>
              <option value="archived">{language === 'ar' ? 'مؤرشف نهائياً' : 'Archived'}</option>
            </select>
          </div>
        </div>
      </div>

      {/* HIGH-PRECISION 3D TABLE VIEW (Desktop & Tablet) */}
      <div className={`hidden md:block rounded-3xl border overflow-hidden transition-all shadow-2xl ${
        theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
      }`}>
        <div className="overflow-x-auto" style={{ scrollbarWidth: 'thin' }}>
          <table className="w-full text-xs text-start border-collapse min-w-[1000px]">
            <thead className={`border-b uppercase text-[11px] tracking-wider font-extrabold ${
              theme === 'dark' 
                ? 'border-[#24382D] text-[#A6B7AC] bg-[#080D0B]' 
                : 'border-[#DCE3DC] text-[#29352E] bg-[#F6F8F5]'
            }`}>
              <tr>
                <th className="py-4 px-5 text-start font-bold min-w-[150px]">{t.archivalCode}</th>
                <th className="py-4 px-5 text-start font-bold min-w-[260px]">{t.title}</th>
                <th className="py-4 px-5 text-start font-bold min-w-[160px]">{t.category}</th>
                <th className="py-4 px-5 text-start font-bold min-w-[190px]">{t.relatedParty}</th>
                <th className="py-4 px-5 text-start font-bold min-w-[150px]">{t.amount}</th>
                <th className="py-4 px-5 text-start font-bold min-w-[140px]">{t.confidentiality}</th>
                <th className="py-4 px-5 text-start font-bold min-w-[140px]">{t.status}</th>
                <th className="py-4 px-5 text-end font-bold min-w-[110px]">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-[#1a2d24]">
              {filteredDocs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400 font-bold">
                    {language === 'ar' ? 'لا توجد وثائق تطابق معايير البحث والتصفية المحددة' : 'No archival documents match the specified filter criteria'}
                  </td>
                </tr>
              ) : (
                filteredDocs.map((doc) => {
                  const CatIcon = getCategoryIcon(doc.category);
                  return (
                    <tr 
                      key={doc.id}
                      onClick={() => setSelectedDocument(doc)}
                      className={`transition-all duration-300 cursor-pointer group hover:-translate-y-0.5 hover:shadow-xl ${
                        theme === 'dark' 
                          ? 'hover:bg-[#13241b] hover:border-emerald-500/30' 
                          : 'hover:bg-[#F2F8F4]'
                      }`}
                    >
                      {/* Archival Code */}
                      <td className="py-4 px-5 font-mono font-black text-xs text-[#176B45] dark:text-[#7de3c6] whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#176B45]/10 border border-[#176B45]/20">
                          <span>{doc.archivalCode}</span>
                        </div>
                      </td>

                      {/* Title & Ref */}
                      <td className="py-4 px-5">
                        <div className="space-y-0.5">
                          <p className="font-extrabold text-slate-900 dark:text-white text-xs leading-snug line-clamp-2">
                            {language === 'ar' ? doc.titleAr : doc.titleEn}
                          </p>
                          <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-2">
                            <span>المرجع: {doc.referenceNumber}</span>
                            <span>•</span>
                            <span>{doc.date}</span>
                          </p>
                        </div>
                      </td>

                      {/* Category Badge */}
                      <td className="py-4 px-5">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 text-xs font-bold text-slate-800 dark:text-slate-200">
                          <CatIcon className="w-3.5 h-3.5 text-[#176B45] dark:text-emerald-400 shrink-0" />
                          <span className="truncate">{t[doc.category as keyof typeof t] || doc.category}</span>
                        </div>
                      </td>

                      {/* Related Party */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-[#A6B7AC]">
                          <Building className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span className="truncate max-w-[180px]" title={language === 'ar' ? doc.relatedPartyAr : doc.relatedPartyEn}>
                            {language === 'ar' ? doc.relatedPartyAr : doc.relatedPartyEn}
                          </span>
                        </div>
                      </td>

                      {/* Amount */}
                      <td className="py-4 px-5 font-mono font-extrabold text-xs text-[#176B45] dark:text-[#D4AF37] whitespace-nowrap">
                        {doc.amount ? `${doc.amount.toLocaleString()} EGP` : '—'}
                      </td>

                      {/* Confidentiality Badge */}
                      <td className="py-4 px-5">
                        {getConfidentialityBadge(doc.confidentiality)}
                      </td>

                      {/* Status Badge */}
                      <td className="py-4 px-5">
                        {getStatusBadge(doc.status)}
                      </td>

                      {/* Action Buttons */}
                      <td className="py-4 px-5 text-end">
                        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => setSelectedDocument(doc)}
                            className="p-2 rounded-xl border border-gray-200 dark:border-[#24382D] bg-white dark:bg-[#132019] hover:bg-[#176B45] hover:text-white text-slate-700 dark:text-slate-300 transition-all cursor-pointer shadow-xs"
                            title={language === 'ar' ? 'عرض معاينة المستند الكاملة' : 'View Full Document'}
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {(currentUser.role === 'admin' || currentUser.canPermanentlyDelete) && (
                            <button
                              onClick={() => {
                                if (window.confirm(language === 'ar' ? `هل أنت تأكد من نقل الوثيقة ${doc.archivalCode} إلى سلة المحذوفات؟` : `Move document ${doc.archivalCode} to Recycle Bin?`)) {
                                  softDeleteDocument(doc.id);
                                }
                              }}
                              className="p-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white transition-all cursor-pointer shadow-xs"
                              title={language === 'ar' ? 'حذف الوثيقة' : 'Delete Document'}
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

      {/* MOBILE RESPONSIVE 3D CARD VIEW (For Small Screens) */}
      <div className="block md:hidden space-y-4">
        {filteredDocs.length === 0 ? (
          <div className="p-8 text-center text-xs font-bold text-gray-400 bg-white dark:bg-[#0E1713] rounded-3xl border border-gray-200 dark:border-[#24382D]">
            {language === 'ar' ? 'لا توجد وثائق تطابق الفلاتر' : 'No documents found'}
          </div>
        ) : (
          filteredDocs.map((doc) => {
            const CatIcon = getCategoryIcon(doc.category);
            return (
              <div
                key={doc.id}
                onClick={() => setSelectedDocument(doc)}
                className={`p-5 rounded-3xl border transition-all cursor-pointer space-y-3 relative overflow-hidden shadow-lg active:scale-98 ${
                  theme === 'dark' 
                    ? 'bg-[#0E1713] border-[#24382D] hover:border-[#25A66A]' 
                    : 'bg-white border-[#DCE3DC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#176B45]/15 border border-[#176B45]/30 text-xs font-mono font-bold text-[#176B45] dark:text-[#7de3c6]">
                    <span>{doc.archivalCode}</span>
                  </div>
                  {getConfidentialityBadge(doc.confidentiality)}
                </div>

                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">
                    {language === 'ar' ? doc.titleAr : doc.titleEn}
                  </h3>
                  <p className="text-[11px] text-gray-500 dark:text-[#A6B7AC] mt-0.5 flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-gray-400" />
                    <span>{language === 'ar' ? doc.relatedPartyAr : doc.relatedPartyEn}</span>
                  </p>
                </div>

                <div className="pt-2 border-t border-gray-100 dark:border-[#1a2d24] flex items-center justify-between">
                  <div className="font-mono font-bold text-xs text-[#176B45] dark:text-[#D4AF37]">
                    {doc.amount ? `${doc.amount.toLocaleString()} EGP` : '—'}
                  </div>
                  {getStatusBadge(doc.status)}
                </div>

                <div className="pt-1 flex items-center justify-between">
                  <span className="text-[10px] text-gray-400 font-mono">{doc.date}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDocument(doc);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#176B45] text-white text-xs font-bold shadow-md"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? 'عرض المعاينة' : 'View'}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
