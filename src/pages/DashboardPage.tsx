/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { useArchive } from '../context/ArchiveContext';
import {
  FileSignature,
  BarChart3,
  Receipt,
  Landmark,
  Mail,
  Archive,
  Clock,
  TrendingUp,
  ArrowUpRight,
  Plus,
  FileText,
  Search,
  Eye,
  Shield,
  ChevronRight,
  CheckSquare,
  Lock,
} from 'lucide-react';
import { DocumentCategory, DocumentStatus } from '../types';
import { Hero3DScene } from '../components/common/Hero3DScene';

export const DashboardPage: React.FC = () => {
  const {
    t,
    language,
    theme,
    approvedDocuments,
    pendingReviewDocuments,
    mySubmissions,
    setActivePage,
    setSelectedDocument,
    setIsUploadModalOpen,
    auditLogs,
    currentUser,
  } = useArchive();

  const [selectedCategoryTab, setSelectedCategoryTab] = useState<string>('all');
  const [recentSearchQuery, setRecentSearchQuery] = useState<string>('');
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);

  if (!currentUser) return null;

  const contracts = useMemo(
    () => approvedDocuments.filter((d) => d.category === 'contracts'),
    [approvedDocuments]
  );
  const financialDocs = useMemo(
    () => approvedDocuments.filter((d) => d.category === 'financial'),
    [approvedDocuments]
  );
  const invoiceDocs = useMemo(
    () => approvedDocuments.filter((d) => d.category === 'invoices'),
    [approvedDocuments]
  );
  const boardDocs = useMemo(
    () => approvedDocuments.filter((d) => d.category === 'board_decisions'),
    [approvedDocuments]
  );
  const corDocs = useMemo(
    () => approvedDocuments.filter((d) => d.category === 'correspondence'),
    [approvedDocuments]
  );
  const arcDocs = useMemo(
    () => approvedDocuments.filter((d) => d.category === 'archive_registry'),
    [approvedDocuments]
  );

  const totalContractVal = useMemo(
    () => contracts.reduce((acc, c) => acc + (c.amount || 0), 0),
    [contracts]
  );
  const totalFinancialVal = useMemo(
    () => financialDocs.reduce((acc, f) => acc + (f.amount || 0), 0),
    [financialDocs]
  );
  const rejectedMineCount = useMemo(
    () => mySubmissions.filter((d) => d.status === 'rejected').length,
    [mySubmissions]
  );

  const filteredRecentDocs = useMemo(() => {
    return approvedDocuments.filter((doc) => {
      if (selectedCategoryTab !== 'all' && doc.category !== selectedCategoryTab) return false;
      if (recentSearchQuery.trim()) {
        const q = recentSearchQuery.toLowerCase();
        const titleMatch = (language === 'ar' ? doc.titleAr : doc.titleEn).toLowerCase().includes(q);
        const refMatch =
          doc.referenceNumber.toLowerCase().includes(q) ||
          doc.archivalCode.toLowerCase().includes(q);
        const partyMatch = (language === 'ar' ? doc.relatedPartyAr : doc.relatedPartyEn)
          .toLowerCase()
          .includes(q);
        if (!titleMatch && !refMatch && !partyMatch) return false;
      }
      return true;
    });
  }, [approvedDocuments, selectedCategoryTab, recentSearchQuery, language]);

  const categoryChartData = useMemo(() => {
    const raw: Array<{
      id: DocumentCategory;
      nameAr: string;
      nameEn: string;
      value: number;
      count: number;
      color: string;
    }> = [
      {
        id: 'contracts',
        nameAr: 'العقود',
        nameEn: 'Contracts',
        value: totalContractVal,
        count: contracts.length,
        color: '#176B45',
      },
      {
        id: 'financial',
        nameAr: 'المالية',
        nameEn: 'Financial',
        value: totalFinancialVal,
        count: financialDocs.length,
        color: '#25845A',
      },
      {
        id: 'invoices',
        nameAr: 'الفواتير',
        nameEn: 'Invoices',
        value: invoiceDocs.reduce((a, d) => a + (d.amount || 0), 0),
        count: invoiceDocs.length,
        color: '#B18A35',
      },
      {
        id: 'board_decisions',
        nameAr: 'المجلس',
        nameEn: 'Board',
        value: boardDocs.reduce((a, d) => a + (d.amount || 0), 0),
        count: boardDocs.length,
        color: '#25A66A',
      },
      {
        id: 'correspondence',
        nameAr: 'المراسلات',
        nameEn: 'Correspondence',
        value: corDocs.reduce((a, d) => a + (d.amount || 0), 0),
        count: corDocs.length,
        color: '#45BEA2',
      },
      {
        id: 'archive_registry',
        nameAr: 'سجل الحصر',
        nameEn: 'Register',
        value: arcDocs.reduce((a, d) => a + (d.amount || 0), 0),
        count: arcDocs.length,
        color: '#D4AF37',
      },
    ];

    const maxCount = Math.max(1, ...raw.map((r) => r.count));
    return raw.map((r) => ({
      ...r,
      heightPercent: r.count === 0 ? 4 : Math.max(16, Math.round((r.count / maxCount) * 100)),
    }));
  }, [contracts, financialDocs, invoiceDocs, boardDocs, corDocs, arcDocs, totalContractVal, totalFinancialVal]);

  const getStatusBadge = (status: DocumentStatus) => {
    switch (status) {
      case 'approved':
        return {
          label: t.status_approved,
          bg:
            theme === 'dark'
              ? 'bg-[#0f2d24] text-[#7de3c6] border-[#1d5c4b]'
              : 'bg-[#E5EEE7] text-[#176B45] border-[#176B45]/30',
        };
      case 'pending_review':
        return {
          label: t.status_pending_review,
          bg:
            theme === 'dark'
              ? 'bg-[#332408] text-[#fcd34d] border-[#6b4b0e]'
              : 'bg-[#F1E8D5] text-[#92400E] border-[#B18A35]/40',
        };
      case 'rejected':
        return {
          label: t.status_rejected,
          bg:
            theme === 'dark'
              ? 'bg-[#3b1216] text-[#fca5a5] border-[#7f1d1d]'
              : 'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]',
        };
      case 'archived':
      default:
        return {
          label: t.status_archived,
          bg:
            theme === 'dark'
              ? 'bg-[#1b1c30] text-[#c7d2fe] border-[#3730a3]'
              : 'bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]',
        };
    }
  };

  return (
    <div className="space-y-8 select-none">
      {/* 1. Real-Data Hero Scene */}
      <Hero3DScene
        currentUser={currentUser}
        language={language}
        theme={theme}
        approvedDocs={approvedDocuments}
        pendingDocsCount={pendingReviewDocuments.length}
        onUploadClick={() => setIsUploadModalOpen(true)}
        onTasksClick={() => setActivePage('tasks')}
      />

      {/* 2. Real KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => setActivePage('all_documents')}
          className="saas-card p-5 rounded-2xl border transition-all cursor-pointer bg-white dark:bg-[#132019] border-[#DCE3DC] dark:border-[#24382D] shadow-xs group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#626D65] dark:text-[#A6B7AC] uppercase tracking-wider">
              {t.totalArchivedDocs}
            </span>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#E5EEE7] dark:bg-[#0E1713] text-[#176B45] dark:text-[#25A66A] border border-[#176B45]/20">
              <FileText className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-[#29352E] dark:text-white">
              {approvedDocuments.length}
            </span>
            <span className="text-xs font-bold text-[#626D65] dark:text-[#A6B7AC]">
              {language === 'ar' ? 'وثيقة معتمدة' : 'approved docs'}
            </span>
          </div>

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#DCE3DC]/60 dark:border-[#24382D] text-xs">
            <span className="text-[11px] font-mono font-semibold text-[#B18A35] dark:text-[#D4AF37]">
              SHA-256 Verified
            </span>
            <span className="text-[11px] text-[#176B45] dark:text-[#25A66A] font-bold flex items-center gap-0.5">
              <span>{language === 'ar' ? 'الأرشيف' : 'Browse'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>

        <div
          onClick={() => setActivePage('contracts')}
          className="saas-card p-5 rounded-2xl border transition-all cursor-pointer bg-white dark:bg-[#132019] border-[#DCE3DC] dark:border-[#24382D] shadow-xs group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#626D65] dark:text-[#A6B7AC] uppercase tracking-wider">
              {t.totalContractValue}
            </span>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#E5EEE7] dark:bg-[#0E1713] text-[#176B45] dark:text-[#25A66A] border border-[#176B45]/20">
              <FileSignature className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black font-mono text-[#29352E] dark:text-white">
              {totalContractVal.toLocaleString()}
            </span>
            <span className="text-xs font-bold text-[#176B45] dark:text-[#25A66A]">EGP</span>
          </div>

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#DCE3DC]/60 dark:border-[#24382D] text-xs">
            <span className="text-[11px] font-semibold text-[#626D65] dark:text-[#A6B7AC]">
              {contracts.length} {language === 'ar' ? 'عقود معتمدة' : 'approved contracts'}
            </span>
          </div>
        </div>

        <div
          onClick={() => setActivePage('financial')}
          className="saas-card p-5 rounded-2xl border transition-all cursor-pointer bg-white dark:bg-[#132019] border-[#DCE3DC] dark:border-[#24382D] shadow-xs group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#626D65] dark:text-[#A6B7AC] uppercase tracking-wider">
              {t.totalNetProfit}
            </span>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#F1E8D5] dark:bg-[#0E1713] text-[#B18A35] dark:text-[#D4AF37] border border-[#B18A35]/30">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black font-mono text-[#176B45] dark:text-[#25A66A]">
              {totalFinancialVal.toLocaleString()}
            </span>
            <span className="text-xs font-bold text-[#B18A35] dark:text-[#D4AF37]">EGP</span>
          </div>

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#DCE3DC]/60 dark:border-[#24382D] text-xs">
            <span className="text-[11px] font-semibold text-[#626D65] dark:text-[#A6B7AC]">
              {financialDocs.length} {language === 'ar' ? 'تقارير معتمدة' : 'financial reports'}
            </span>
          </div>
        </div>

        <div
          onClick={() => setActivePage('tasks')}
          className="saas-card p-5 rounded-2xl border transition-all cursor-pointer bg-white dark:bg-[#132019] border-[#DCE3DC] dark:border-[#24382D] shadow-xs group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#626D65] dark:text-[#A6B7AC] uppercase tracking-wider">
              {t.pendingApprovals}
            </span>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-rose-50 dark:bg-[#0E1713] text-rose-600 dark:text-rose-400 border border-rose-500/20">
              <Clock className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-[#29352E] dark:text-white">
              {pendingReviewDocuments.length}
            </span>
            <span className="text-xs font-bold text-[#B18A35] dark:text-[#D4AF37]">
              {language === 'ar' ? 'بانتظار البت' : 'pending review'}
            </span>
          </div>

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#DCE3DC]/60 dark:border-[#24382D] text-xs">
            <span className="text-[11px] text-[#626D65] dark:text-[#A6B7AC]">
              {rejectedMineCount > 0
                ? `${rejectedMineCount} ${language === 'ar' ? 'مرفوضة للتعديل' : 'rejected'}`
                : language === 'ar'
                  ? 'مسار المراجعة'
                  : 'Review queue'}
            </span>
            <span className="text-[11px] font-semibold text-[#176B45] dark:text-emerald-400">
              {language === 'ar' ? 'فتح' : 'Open'}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Category Volume Distribution Chart (Real Counts) */}
          <div
            className={`p-6 rounded-3xl border transition-all ${
              theme === 'dark' ? 'bg-[#101914] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#176B45] dark:text-[#25A66A]" />
                  <h3 className="text-sm sm:text-base font-bold text-[#29352E] dark:text-white">
                    {language === 'ar'
                      ? 'توزيع الوثائق المعتمدة حسب التصنيف'
                      : 'Approved Archive Volume by Category'}
                  </h3>
                </div>
                <p className="text-xs text-[#626D65] dark:text-[#C5CEC8] mt-0.5">
                  {language === 'ar'
                    ? 'محسوبة مباشرة من الوثائق المعتمدة في قاعدة البيانات'
                    : 'Computed dynamically from approved Firestore records'}
                </p>
              </div>
            </div>

            <div className="h-52 w-full flex items-end justify-between gap-3 sm:gap-6 pt-6 pb-2 px-2 border-b border-[#DCE3DC] dark:border-[#24382D] relative">
              {categoryChartData.map((bar, idx) => (
                <div
                  key={bar.id}
                  onClick={() => setActivePage(bar.id)}
                  className="flex-1 flex flex-col items-center h-full justify-end group relative cursor-pointer"
                  onMouseEnter={() => setHoveredBarIndex(idx)}
                  onMouseLeave={() => setHoveredBarIndex(null)}
                >
                  {hoveredBarIndex === idx && (
                    <div
                      className={`absolute -top-14 z-20 px-3 py-1.5 rounded-xl border text-center shadow-xl whitespace-nowrap ${
                        theme === 'dark'
                          ? 'bg-[#17231C] border-[#D4AF37] text-white'
                          : 'bg-[#29352E] border-[#29352E] text-white'
                      }`}
                    >
                      <p className="text-[11px] font-mono font-bold text-[#D4AF37]">
                        {bar.count} {language === 'ar' ? 'وثيقة' : 'docs'}
                      </p>
                      <p className="text-[10px] text-slate-300">{bar.value.toLocaleString()} EGP</p>
                    </div>
                  )}

                  <div
                    className="w-full max-w-[48px] rounded-t-xl transition-all duration-300 group-hover:brightness-110"
                    style={{ height: `${bar.heightPercent}%`, backgroundColor: bar.color }}
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center px-2 pt-3 text-[11px] font-bold text-[#626D65] dark:text-[#C5CEC8]">
              {categoryChartData.map((c) => (
                <div key={c.id} className="flex-1 text-center truncate px-1">
                  <span>{language === 'ar' ? c.nameAr : c.nameEn}</span>
                  <span className="block text-[10px] font-mono opacity-75">({c.count})</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Approved Documents */}
          <div
            className={`p-6 rounded-3xl border transition-all ${
              theme === 'dark' ? 'bg-[#101914] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#29352E] dark:text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#176B45] dark:text-[#25A66A]" />
                  <span>
                    {language === 'ar' ? 'أحدث الوثائق المعتمدة' : 'Recent Approved Documents'}
                  </span>
                </h3>
              </div>

              <button
                onClick={() => setActivePage('all_documents')}
                className="text-xs text-[#176B45] dark:text-[#D4AF37] font-bold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>{language === 'ar' ? 'عرض الكل' : 'View All'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                {[
                  { id: 'all', label: language === 'ar' ? 'الكل' : 'All' },
                  { id: 'contracts', label: t.contracts },
                  { id: 'financial', label: t.financialReports },
                  { id: 'invoices', label: t.invoices },
                  { id: 'board_decisions', label: t.boardDecisions },
                ].map((tab) => {
                  const isActive = selectedCategoryTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setSelectedCategoryTab(tab.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-[#176B45] text-white shadow-xs'
                          : theme === 'dark'
                            ? 'bg-[#080D0B] text-[#C5CEC8] hover:bg-[#17231C] border border-[#24382D]'
                            : 'bg-[#F6F8F5] text-[#29352E] hover:bg-[#E5EEE7] border border-[#DCE3DC]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative min-w-[200px]">
                <Search className="w-3.5 h-3.5 absolute top-1/2 -translate-y-1/2 start-3 text-slate-400" />
                <input
                  type="text"
                  value={recentSearchQuery}
                  onChange={(e) => setRecentSearchQuery(e.target.value)}
                  placeholder={language === 'ar' ? 'تصفية سريعة...' : 'Quick filter...'}
                  className={`w-full ps-8 pe-3 py-1.5 rounded-xl text-xs font-medium border outline-none transition-all ${
                    theme === 'dark'
                      ? 'bg-[#080D0B] border-[#24382D] focus:border-[#25A66A] text-white'
                      : 'bg-white border-[#DCE3DC] focus:border-[#176B45] text-[#29352E]'
                  }`}
                />
              </div>
            </div>

            {filteredRecentDocs.length === 0 ? (
              <div className="p-8 rounded-2xl border border-dashed border-[#DCE3DC] dark:border-[#24382D] text-center space-y-3">
                <FileText className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {language === 'ar'
                    ? 'لا توجد وثائق معتمدة في الأرشيف حتى الآن. ارفع وثيقة جديدة واعتمدها للظهور هنا.'
                    : 'No approved documents in the archive yet. Upload and approve a document to display it here.'}
                </p>
                <button
                  onClick={() => setIsUploadModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#176B45] text-white cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.uploadDoc}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredRecentDocs.slice(0, 6).map((doc) => {
                  const statusStyle = getStatusBadge(doc.status);
                  return (
                    <div
                      key={doc.id}
                      onClick={() => setSelectedDocument(doc)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-3 group hover:border-[#176B45] ${
                        theme === 'dark'
                          ? 'bg-[#080D0B] border-[#24382D] hover:bg-[#17231C]'
                          : 'bg-[#F6F8F5] border-[#DCE3DC] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            theme === 'dark'
                              ? 'bg-[#101914] text-[#25A66A]'
                              : 'bg-[#E5EEE7] text-[#176B45]'
                          }`}
                        >
                          {doc.category === 'contracts' && <FileSignature className="w-4 h-4" />}
                          {doc.category === 'financial' && <BarChart3 className="w-4 h-4" />}
                          {doc.category === 'invoices' && <Receipt className="w-4 h-4" />}
                          {doc.category === 'board_decisions' && <Landmark className="w-4 h-4" />}
                          {doc.category === 'correspondence' && <Mail className="w-4 h-4" />}
                          {doc.category === 'archive_registry' && <Archive className="w-4 h-4" />}
                        </div>

                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                                theme === 'dark'
                                  ? 'bg-[#101914] text-[#25A66A] border-[#24382D]'
                                  : 'bg-[#E5EEE7] text-[#176B45] border-[#176B45]/20'
                              }`}
                            >
                              {doc.archivalCode}
                            </span>
                            {doc.referenceNumber && (
                              <span className="text-[11px] font-mono text-[#626D65] dark:text-[#C5CEC8]">
                                {doc.referenceNumber}
                              </span>
                            )}
                            <span className="text-[11px] text-[#78847B]">• {doc.date}</span>
                          </div>

                          <h4 className="text-xs sm:text-sm font-bold text-[#29352E] dark:text-white truncate">
                            {language === 'ar' ? doc.titleAr : doc.titleEn}
                          </h4>

                          {(doc.relatedPartyAr || doc.relatedPartyEn) && (
                            <p className="text-[11px] text-[#626D65] dark:text-[#C5CEC8] truncate">
                              {language === 'ar' ? doc.relatedPartyAr : doc.relatedPartyEn}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
                        {doc.amount > 0 && (
                          <span className="text-xs font-black font-mono text-[#176B45] dark:text-[#D4AF37]">
                            {doc.amount.toLocaleString()} {doc.currency || 'EGP'}
                          </span>
                        )}

                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${statusStyle.bg}`}>
                          {statusStyle.label}
                        </span>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDocument(doc);
                          }}
                          className={`p-2 rounded-xl border transition-colors ${
                            theme === 'dark'
                              ? 'bg-[#101914] border-[#24382D] text-[#25A66A] hover:bg-[#17231C]'
                              : 'bg-white border-[#DCE3DC] text-[#176B45] hover:bg-[#E5EEE7]'
                          }`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Approvals Queue & Audit Log */}
        <div className="space-y-6">
          <div
            className={`p-6 rounded-3xl border transition-all ${
              theme === 'dark' ? 'bg-[#101914] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-[#B18A35] dark:text-[#D4AF37]" />
                <h3 className="text-xs sm:text-sm font-bold text-[#29352E] dark:text-white">
                  {t.tasksAndApprovals}
                </h3>
              </div>
              <button
                onClick={() => setActivePage('tasks')}
                className="text-xs text-[#176B45] dark:text-[#D4AF37] font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <span>{language === 'ar' ? 'فتح' : 'Open'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F6F8F5] dark:bg-[#080D0B] border border-[#DCE3DC] dark:border-[#24382D] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#29352E] dark:text-white">
                  {language === 'ar' ? 'بانتظار مراجعتك' : 'Awaiting Your Review'}
                </span>
                <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                  {pendingReviewDocuments.length}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#626D65] dark:text-[#A6B7AC]">
                  {language === 'ar' ? 'مستنداتي المرفوعة:' : 'My Submissions:'}
                </span>
                <span className="font-mono font-bold text-[#176B45] dark:text-[#25A66A]">
                  {mySubmissions.length}
                </span>
              </div>
              <button
                onClick={() => setActivePage('tasks')}
                className="w-full mt-1 py-2 px-3 rounded-xl text-xs font-bold bg-[#176B45] hover:bg-[#34835E] text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <span>{language === 'ar' ? 'إدارة المهام والاعتمادات' : 'Open Review Queue'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div
            className={`p-6 rounded-3xl border transition-all ${
              theme === 'dark' ? 'bg-[#101914] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#176B45] dark:text-[#25A66A]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#29352E] dark:text-[#C5CEC8]">
                  {t.recentActivity}
                </h3>
              </div>
            </div>

            {auditLogs.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                {language === 'ar' ? 'لا توجد حركات مسجلة بعد.' : 'No activity logs recorded yet.'}
              </p>
            ) : (
              <div className="space-y-3">
                {auditLogs.slice(0, 5).map((log) => (
                  <div
                    key={log.id}
                    className="text-xs space-y-1 pb-3 border-b border-[#DCE3DC]/60 dark:border-[#24382D] last:border-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between text-[10px] text-[#626D65] dark:text-[#C5CEC8]">
                      <span className="font-bold text-[#29352E] dark:text-white">
                        {language === 'ar' ? log.userNameAr : log.userNameEn}{' '}
                        <span className="text-[#176B45] dark:text-[#25A66A] font-semibold">
                          ({(t as any)[`role_${log.userRole}`] || log.userRole})
                        </span>
                      </span>
                      <span className="font-mono">{log.timestamp.split('T')[0]}</span>
                    </div>
                    <p className="text-[#626D65] dark:text-[#C5CEC8] leading-snug">
                      {language === 'ar' ? log.detailsAr : log.detailsEn}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div
            className={`p-5 rounded-3xl border transition-all ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-[#101914] to-[#132019] border-[#24382D]'
                : 'bg-gradient-to-br from-[#FFFFFF] to-[#F6F8F5] border-[#DCE3DC] shadow-xs'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#176B45] dark:text-[#25A66A]" />
                <span className="text-xs font-bold text-[#29352E] dark:text-white">
                  {t.systemIntegrity}
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#176B45]/15 text-[#176B45] dark:text-[#7de3c6] border border-[#176B45]/30">
                FIRESTORE
              </span>
            </div>
            <p className="text-[11px] text-[#626D65] dark:text-[#A6B7AC]">
              {language === 'ar'
                ? 'جميع الوثائق والملفات المرفوعة محمية ببصمة SHA-256 ومتصلة بقاعدة بيانات Firebase.'
                : 'All uploaded files are verified with SHA-256 hashing and persisted in Firebase Firestore & Storage.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
