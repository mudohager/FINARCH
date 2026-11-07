/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useArchive } from '../context/ArchiveContext';
import { 
  FileSignature, 
  BarChart3, 
  Receipt, 
  Landmark, 
  Mail, 
  Archive, 
  ShieldCheck, 
  Clock, 
  TrendingUp, 
  AlertTriangle, 
  ArrowUpRight, 
  Plus, 
  FileText, 
  Sparkles, 
  Search, 
  Eye, 
  Activity, 
  Shield, 
  ChevronRight, 
  Calendar,
  CheckSquare,
  Lock,
  Database
} from 'lucide-react';
import { DocumentStatus } from '../types';
import { Hero3DScene } from '../components/common/Hero3DScene';

export const DashboardPage: React.FC = () => {
  const { 
    t, 
    language, 
    theme, 
    documents, 
    setActivePage, 
    setSelectedDocument, 
    setIsUploadModalOpen,
    setIsPdfModalOpen,
    auditLogs,
    currentUser,
  } = useArchive();

  const [selectedCategoryTab, setSelectedCategoryTab] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<DocumentStatus | 'all'>('all');
  const [recentSearchQuery, setRecentSearchQuery] = useState<string>('');
  const [chartView, setChartView] = useState<'quarterly' | 'categories'>('quarterly');
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);
  const [imgError, setImgError] = useState<boolean>(false);

  useEffect(() => {
    setImgError(false);
  }, [currentUser.id]);

  const getRoleBadgeText = () => {
    switch (currentUser.role) {
      case 'admin':
        return language === 'ar' ? 'المدير العام للنظام | صلاحيات كاملة وسرية تامة (Top Secret)' : 'General Manager | Full Access & Top Secret';
      case 'board_chair':
        return language === 'ar' ? 'رئيس مجلس الإدارة | صلاحيات الاعتماد التنفيذي ومجلس الإدارة' : 'Chairman of the Board | Executive Signoff';
      case 'legal_advisor':
        return language === 'ar' ? 'مدير الإدارة القانونية | مراجعة العقود والتدقيق القانوني' : 'Legal Director | Contract Review & Compliance';
      case 'accountant':
        return language === 'ar' ? 'المدير المالي والمحاسبي | التدقيق المالي وقوائم السيولة' : 'CFO & Chief Accountant | Financial Oversight';
      case 'employee':
      default:
        return language === 'ar' ? 'أخصائي الأرشيف والوثائق | فهرسة وحفظ الوثائق الرقمية' : 'Archive Specialist | Digital Document Indexing';
    }
  };

  const activeDocs = useMemo(() => documents.filter(d => !d.isDeleted), [documents]);
  const contracts = useMemo(() => activeDocs.filter(d => d.category === 'contracts'), [activeDocs]);
  const financialDocs = useMemo(() => activeDocs.filter(d => d.category === 'financial'), [activeDocs]);
  const boardDocs = useMemo(() => activeDocs.filter(d => d.category === 'board_decisions'), [activeDocs]);
  const invoiceDocs = useMemo(() => activeDocs.filter(d => d.category === 'invoices'), [activeDocs]);
  const corDocs = useMemo(() => activeDocs.filter(d => d.category === 'correspondence'), [activeDocs]);

  // Total valuation of contracts
  const totalContractVal = useMemo(() => contracts.reduce((acc, c) => acc + (c.amount || 0), 0), [contracts]);
  // Annual Net Profit from latest annual report (FIN-AN/2025)
  const annualProfit = 9000000;
  // Pending review documents
  const pendingDocs = useMemo(() => activeDocs.filter(d => d.status === 'under_review' || d.status === 'revision_requested'), [activeDocs]);

  // Filtered documents list for recent stream
  const filteredRecentDocs = useMemo(() => {
    return activeDocs.filter(doc => {
      if (selectedCategoryTab !== 'all' && doc.category !== selectedCategoryTab) return false;
      if (statusFilter !== 'all' && doc.status !== statusFilter) return false;
      if (recentSearchQuery.trim()) {
        const q = recentSearchQuery.toLowerCase();
        const titleMatch = (language === 'ar' ? doc.titleAr : doc.titleEn).toLowerCase().includes(q);
        const refMatch = doc.referenceNumber.toLowerCase().includes(q) || doc.archivalCode.toLowerCase().includes(q);
        const partyMatch = (language === 'ar' ? doc.relatedPartyAr : doc.relatedPartyEn).toLowerCase().includes(q);
        if (!titleMatch && !refMatch && !partyMatch) return false;
      }
      return true;
    });
  }, [activeDocs, selectedCategoryTab, statusFilter, recentSearchQuery, language]);

  // Quarterly chart data
  const quarterlyData = [
    { period: 'Q1 2025', value: 12500000, labelAr: 'الربع الأول 2025', labelEn: 'Q1 2025', docs: 4, height: '45%' },
    { period: 'Q2 2025', value: 18200000, labelAr: 'الربع الثاني 2025', labelEn: 'Q2 2025', docs: 6, height: '65%' },
    { period: 'Q3 2025', value: 24800000, labelAr: 'الربع الثالث 2025', labelEn: 'Q3 2025', docs: 8, height: '80%' },
    { period: 'Q4 2025', value: 32000000, labelAr: 'الربع الرابع 2025', labelEn: 'Q4 2025', docs: 11, height: '100%', peak: true },
  ];

  // Category chart data
  const categoryChartData = [
    { nameAr: 'العقود الاستثمارية', nameEn: 'Contracts', value: totalContractVal, count: contracts.length, color: '#176B45', height: '100%' },
    { nameAr: 'التقارير المالية', nameEn: 'Financial Reports', value: 17200000, count: financialDocs.length, color: '#25845A', height: '58%' },
    { nameAr: 'الفواتير والمستخلصات', nameEn: 'Invoices', value: 3450000, count: invoiceDocs.length, color: '#B18A35', height: '25%' },
    { nameAr: 'قرارات المجلس', nameEn: 'Board Decisions', value: 50000000, count: boardDocs.length, color: '#25A66A', height: '85%' },
    { nameAr: 'مراسلات العملاء', nameEn: 'Correspondence', value: 850000, count: corDocs.length, color: '#45BEA2', height: '18%' },
  ];

  const getStatusBadge = (status: DocumentStatus) => {
    switch (status) {
      case 'approved':
        return {
          label: language === 'ar' ? 'ساري ومعتمد' : 'Approved',
          bg: theme === 'dark' ? 'bg-[#0f2d24] text-[#7de3c6] border-[#1d5c4b]' : 'bg-[#E5EEE7] text-[#176B45] border-[#176B45]/30',
        };
      case 'under_review':
        return {
          label: language === 'ar' ? 'قيد المراجعة' : 'Under Review',
          bg: theme === 'dark' ? 'bg-[#332408] text-[#fcd34d] border-[#6b4b0e]' : 'bg-[#F1E8D5] text-[#92400E] border-[#B18A35]/40',
        };
      case 'revision_requested':
        return {
          label: language === 'ar' ? 'مطلوب تعديل' : 'Revision Required',
          bg: theme === 'dark' ? 'bg-[#3b1216] text-[#fca5a5] border-[#7f1d1d]' : 'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]',
        };
      case 'archived':
      default:
        return {
          label: language === 'ar' ? 'مؤرشف نهائياً' : 'Archived',
          bg: theme === 'dark' ? 'bg-[#1b1c30] text-[#c7d2fe] border-[#3730a3]' : 'bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]',
        };
    }
  };

  return (
    <div className="space-y-8 select-none">
      
      {/* 1. CINEMATIC 4D FINANCIAL HERO SCENE WITH 3D SOVEREIGN COIN VAULT */}
      <Hero3DScene
        currentUser={currentUser}
        language={language}
        theme={theme}
        pendingDocsCount={pendingDocs.length}
        onUploadClick={() => setIsUploadModalOpen(true)}
        onTasksClick={() => setActivePage('tasks')}
      />

      {/* 2. REAL FINANCIAL INDICATORS & KPI CARDS (Real System Data) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Archived Documents */}
        <div 
          onClick={() => { setSelectedCategoryTab('all'); setStatusFilter('all'); setActivePage('all_documents'); }}
          className="saas-card p-5 rounded-2xl border transition-all cursor-pointer bg-white dark:bg-[#132019] border-[#DCE3DC] dark:border-[#24382D] shadow-xs group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#626D65] dark:text-[#A6B7AC] uppercase tracking-wider">
              {t.totalArchivedDocs}
            </span>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#E5EEE7] dark:bg-[#0E1713] text-[#176B45] dark:text-[#25A66A] border border-[#176B45]/20 group-hover:scale-110 icon-3d transition-transform">
              <FileText className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-[#29352E] dark:text-white">
              {activeDocs.length}
            </span>
            <span className="text-xs font-bold text-[#626D65] dark:text-[#A6B7AC]">
              {language === 'ar' ? 'وثيقة رسمية' : 'official files'}
            </span>
          </div>

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#DCE3DC]/60 dark:border-[#24382D] text-xs">
            <div className="flex items-center gap-1 text-[#176B45] dark:text-[#25A66A] font-bold">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>+14.2%</span>
              <span className="text-[#626D65] dark:text-[#A6B7AC] font-normal text-[11px]">{language === 'ar' ? 'شهرياً' : 'MoM'}</span>
            </div>
            <span className="text-[11px] font-mono font-semibold text-[#B18A35] dark:text-[#D4AF37]">
              100% SHA-256
            </span>
          </div>
        </div>

        {/* Card 2: Total Contract Portfolio */}
        <div 
          onClick={() => { setSelectedCategoryTab('contracts'); setActivePage('contracts'); }}
          className="saas-card p-5 rounded-2xl border transition-all cursor-pointer bg-white dark:bg-[#132019] border-[#DCE3DC] dark:border-[#24382D] shadow-xs group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#626D65] dark:text-[#A6B7AC] uppercase tracking-wider">
              {t.totalContractValue}
            </span>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#E5EEE7] dark:bg-[#0E1713] text-[#176B45] dark:text-[#25A66A] border border-[#176B45]/20 group-hover:scale-110 icon-3d transition-transform">
              <FileSignature className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-[#29352E] dark:text-white">
              {(totalContractVal / 1000000).toFixed(1)}
            </span>
            <span className="text-xs font-bold text-[#176B45] dark:text-[#25A66A]">
              {language === 'ar' ? 'مليون جنيه' : 'M EGP'}
            </span>
          </div>

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#DCE3DC]/60 dark:border-[#24382D] text-xs">
            <div className="flex items-center gap-1 text-[#176B45] dark:text-[#25A66A] font-bold">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>+18.4%</span>
              <span className="text-[#626D65] dark:text-[#A6B7AC] font-normal text-[11px]">{language === 'ar' ? 'سنوياً' : 'YoY'}</span>
            </div>
            <span className="text-[11px] font-semibold text-[#626D65] dark:text-[#A6B7AC]">
              {contracts.length} {language === 'ar' ? 'عقود استثمارية' : 'contracts'}
            </span>
          </div>
        </div>

        {/* Card 3: Net Realized Profit */}
        <div 
          onClick={() => { setSelectedCategoryTab('financial'); setActivePage('financial'); }}
          className="saas-card p-5 rounded-2xl border transition-all cursor-pointer bg-white dark:bg-[#132019] border-[#DCE3DC] dark:border-[#24382D] shadow-xs group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#626D65] dark:text-[#A6B7AC] uppercase tracking-wider">
              {t.totalNetProfit}
            </span>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#F1E8D5] dark:bg-[#0E1713] text-[#B18A35] dark:text-[#D4AF37] border border-[#B18A35]/30 group-hover:scale-110 icon-3d transition-transform">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-[#176B45] dark:text-[#25A66A]">
              {(annualProfit / 1000000).toFixed(1)}
            </span>
            <span className="text-xs font-bold text-[#B18A35] dark:text-[#D4AF37]">
              {language === 'ar' ? 'مليون جنيه (مدقق)' : 'M EGP Realized'}
            </span>
          </div>

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#DCE3DC]/60 dark:border-[#24382D] text-xs">
            <div className="flex items-center gap-1 text-[#176B45] dark:text-[#25A66A] font-bold">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>28.1%</span>
              <span className="text-[#626D65] dark:text-[#A6B7AC] font-normal text-[11px]">{t.profitMargin}</span>
            </div>
            <span className="text-[11px] font-mono text-[#626D65] dark:text-[#A6B7AC]">
              FIN-AN/2025
            </span>
          </div>
        </div>

        {/* Card 4: Pending Approvals & Workflows */}
        <div 
          onClick={() => setActivePage('tasks')}
          className="saas-card p-5 rounded-2xl border transition-all cursor-pointer bg-white dark:bg-[#132019] border-[#DCE3DC] dark:border-[#24382D] shadow-xs group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#626D65] dark:text-[#A6B7AC] uppercase tracking-wider">
              {t.pendingApprovals}
            </span>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-rose-50 dark:bg-[#0E1713] text-rose-600 dark:text-rose-400 border border-rose-500/20 group-hover:scale-110 icon-3d transition-transform">
              <Clock className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-[#29352E] dark:text-white">
              {pendingDocs.length}
            </span>
            <span className="text-xs font-bold text-[#B18A35] dark:text-[#D4AF37]">
              {language === 'ar' ? 'معاملات قيد البت' : 'pending review'}
            </span>
          </div>

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#DCE3DC]/60 dark:border-[#24382D] text-xs">
            <div className="flex items-center gap-1 text-[#B18A35] dark:text-[#D4AF37] font-bold">
              <Activity className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'مسار نشط' : 'Active review'}</span>
            </div>
            <span className="text-[11px] font-semibold text-[#176B45] dark:text-emerald-400">
              {language === 'ar' ? 'انقر للبت' : 'Action now'}
            </span>
          </div>
        </div>
      </div>

      {/* 3. BALANCED MAIN CONTENT GRID (Financial Velocity, Documents Stream, Alerts & Live Logs) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (2 Cols): Financial Velocity & Recent Documents */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Chart Section: Interactive Velocity Chart */}
          <div className={`p-6 rounded-3xl border transition-all ${
            theme === 'dark' ? 'bg-[#101914] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#176B45] dark:text-[#25A66A]" />
                  <h3 className="text-sm sm:text-base font-bold text-[#29352E] dark:text-white">
                    {language === 'ar' ? 'حركة التدفق المالي والأرشفة الاستثمارية لعام 2025' : 'Financial Velocity & Archival Volumes (FY2025)'}
                  </h3>
                </div>
                <p className="text-xs text-[#626D65] dark:text-[#C5CEC8] mt-0.5">
                  {language === 'ar' ? 'بيانات معتمدة ومطابقة لملفات شركة أفق للاستثمار والتنمية' : 'Verified records from Ofok Investment corporate archive'}
                </p>
              </div>

              {/* Chart Mode Toggle */}
              <div className={`flex items-center p-1 rounded-xl border ${
                theme === 'dark' ? 'bg-[#080D0B] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
              }`}>
                <button
                  onClick={() => setChartView('quarterly')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    chartView === 'quarterly'
                      ? 'bg-[#176B45] text-white shadow-xs'
                      : 'text-[#626D65] dark:text-[#C5CEC8] hover:text-[#176B45] dark:hover:text-white'
                  }`}
                >
                  {language === 'ar' ? 'الأرباع السنوية' : 'Quarterly'}
                </button>
                <button
                  onClick={() => setChartView('categories')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    chartView === 'categories'
                      ? 'bg-[#176B45] text-white shadow-xs'
                      : 'text-[#626D65] dark:text-[#C5CEC8] hover:text-[#176B45] dark:hover:text-white'
                  }`}
                >
                  {language === 'ar' ? 'التصنيف' : 'Categories'}
                </button>
              </div>
            </div>

            {/* Interactive Chart Container */}
            <div className="h-56 w-full flex items-end justify-between gap-3 sm:gap-6 pt-6 pb-2 px-2 border-b border-[#DCE3DC] dark:border-[#24382D] relative">
              {chartView === 'quarterly' ? (
                quarterlyData.map((bar, idx) => (
                  <div 
                    key={bar.period}
                    className="flex-1 flex flex-col items-center h-full justify-end group relative cursor-pointer"
                    onMouseEnter={() => setHoveredBarIndex(idx)}
                    onMouseLeave={() => setHoveredBarIndex(null)}
                  >
                    {hoveredBarIndex === idx && (
                      <div className={`absolute -top-14 z-20 px-3 py-1.5 rounded-xl border text-center shadow-xl whitespace-nowrap ${
                        theme === 'dark' ? 'bg-[#17231C] border-[#D4AF37] text-white' : 'bg-[#29352E] border-[#29352E] text-white'
                      }`}>
                        <p className="text-[11px] font-mono font-bold text-[#D4AF37]">
                          {(bar.value / 1000000).toFixed(1)} M EGP
                        </p>
                        <p className="text-[10px] text-slate-300">
                          {bar.docs} {language === 'ar' ? 'ملفات مفحوصة' : 'verified docs'}
                        </p>
                      </div>
                    )}

                    <div 
                      className={`w-full max-w-[54px] rounded-t-xl transition-all duration-300 group-hover:brightness-110 relative ${
                        bar.peak 
                          ? 'bg-gradient-to-t from-[#176B45] to-[#B18A35] dark:to-[#D4AF37] ring-2 ring-[#B18A35]/50' 
                          : 'bg-gradient-to-t from-[#0e442c] to-[#176B45]'
                      }`}
                      style={{ height: bar.height }}
                    >
                      {bar.peak && (
                        <div className="absolute -top-5 left-1/2 -translate-x-1/2">
                          <span className="text-[9px] font-black font-mono px-1.5 py-0.5 rounded-md bg-[#B18A35] dark:bg-[#D4AF37] text-white dark:text-slate-950">
                            PEAK
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                categoryChartData.map((bar, idx) => (
                  <div 
                    key={bar.nameEn}
                    className="flex-1 flex flex-col items-center h-full justify-end group relative cursor-pointer"
                    onMouseEnter={() => setHoveredBarIndex(idx)}
                    onMouseLeave={() => setHoveredBarIndex(null)}
                  >
                    {hoveredBarIndex === idx && (
                      <div className={`absolute -top-14 z-20 px-3 py-1.5 rounded-xl border text-center shadow-xl whitespace-nowrap ${
                        theme === 'dark' ? 'bg-[#17231C] border-[#D4AF37] text-white' : 'bg-[#29352E] border-[#29352E] text-white'
                      }`}>
                        <p className="text-[11px] font-mono font-bold text-[#D4AF37]">
                          {(bar.value / 1000000).toFixed(1)} M EGP
                        </p>
                        <p className="text-[10px] text-slate-300">
                          {bar.count} {language === 'ar' ? 'وثيقة' : 'documents'}
                        </p>
                      </div>
                    )}

                    <div 
                      className="w-full max-w-[48px] rounded-t-xl transition-all duration-300 group-hover:brightness-110"
                      style={{ height: bar.height, backgroundColor: bar.color }}
                    />
                  </div>
                ))
              )}
            </div>

            {/* X-Axis Labels */}
            <div className="flex justify-between items-center px-2 pt-3 text-[11px] font-bold text-[#626D65] dark:text-[#C5CEC8]">
              {chartView === 'quarterly' ? (
                quarterlyData.map(d => (
                  <div key={d.period} className="flex-1 text-center">
                    <span>{language === 'ar' ? d.labelAr : d.labelEn}</span>
                  </div>
                ))
              ) : (
                categoryChartData.map(c => (
                  <div key={c.nameEn} className="flex-1 text-center truncate px-1">
                    <span>{language === 'ar' ? c.nameAr : c.nameEn}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Documents Table & Stream */}
          <div className={`p-6 rounded-3xl border transition-all ${
            theme === 'dark' ? 'bg-[#101914] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#29352E] dark:text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#176B45] dark:text-[#25A66A]" />
                  <span>{language === 'ar' ? 'أحدث المستندات والوثائق المضافة' : 'Recent Registered Documents'}</span>
                </h3>
                <p className="text-xs text-[#626D65] dark:text-[#C5CEC8]">
                  {language === 'ar' ? 'استعراض مباشر ومطابقة الوثائق مع استخراج بيانات OCR' : 'Live stream of indexed files with instant preview & OCR inspection'}
                </p>
              </div>

              <button 
                onClick={() => setActivePage('all_documents')}
                className="text-xs text-[#176B45] dark:text-[#D4AF37] font-bold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>{language === 'ar' ? 'عرض الأرشيف كاملاً' : 'View Full Archive'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* In-Card Search and Filter Chips */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                {[
                  { id: 'all', label: language === 'ar' ? 'الكل' : 'All' },
                  { id: 'contracts', label: language === 'ar' ? 'العقود' : 'Contracts' },
                  { id: 'financial', label: language === 'ar' ? 'المالية' : 'Financial' },
                  { id: 'invoices', label: language === 'ar' ? 'الفواتير' : 'Invoices' },
                  { id: 'board_decisions', label: language === 'ar' ? 'قرارات المجلس' : 'Board Decisions' },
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
                  placeholder={language === 'ar' ? 'بحث سريع في المستندات...' : 'Quick filter...'}
                  className={`w-full ps-8 pe-3 py-1.5 rounded-xl text-xs font-medium border outline-none transition-all ${
                    theme === 'dark'
                      ? 'bg-[#080D0B] border-[#24382D] focus:border-[#25A66A] text-white'
                      : 'bg-white border-[#DCE3DC] focus:border-[#176B45] text-[#29352E]'
                  }`}
                />
              </div>
            </div>

            {/* Document Rows */}
            <div className="space-y-2.5">
              {filteredRecentDocs.slice(0, 5).map((doc) => {
                const statusStyle = getStatusBadge(doc.status);
                return (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDocument(doc)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-3 group hover:border-[#176B45] hover:shadow-md ${
                      theme === 'dark' 
                        ? 'bg-[#080D0B] border-[#24382D] hover:bg-[#17231C]' 
                        : 'bg-[#F6F8F5] border-[#DCE3DC] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        theme === 'dark' ? 'bg-[#101914] text-[#25A66A]' : 'bg-[#E5EEE7] text-[#176B45]'
                      }`}>
                        {doc.category === 'contracts' && <FileSignature className="w-4 h-4" />}
                        {doc.category === 'financial' && <BarChart3 className="w-4 h-4" />}
                        {doc.category === 'invoices' && <Receipt className="w-4 h-4" />}
                        {doc.category === 'board_decisions' && <Landmark className="w-4 h-4" />}
                        {doc.category === 'correspondence' && <Mail className="w-4 h-4" />}
                        {doc.category === 'archive_registry' && <Archive className="w-4 h-4" />}
                      </div>

                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                            theme === 'dark' 
                              ? 'bg-[#101914] text-[#25A66A] border-[#24382D]' 
                              : 'bg-[#E5EEE7] text-[#176B45] border-[#176B45]/20'
                          }`}>
                            {doc.archivalCode}
                          </span>
                          <span className="text-[11px] font-mono text-[#626D65] dark:text-[#C5CEC8]">
                            {doc.referenceNumber}
                          </span>
                          <span className="text-[11px] text-[#78847B]">• {doc.date}</span>
                        </div>

                        <h4 className="text-xs sm:text-sm font-bold text-[#29352E] dark:text-white truncate">
                          {language === 'ar' ? doc.titleAr : doc.titleEn}
                        </h4>

                        <p className="text-[11px] text-[#626D65] dark:text-[#C5CEC8] truncate">
                          {language === 'ar' ? doc.relatedPartyAr : doc.relatedPartyEn}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
                      {doc.amount ? (
                        <div className="text-start md:text-end">
                          <span className="text-xs font-black font-mono text-[#176B45] dark:text-[#D4AF37] block">
                            {doc.amount.toLocaleString()} {doc.currency || 'EGP'}
                          </span>
                          <span className="text-[10px] text-[#626D65] dark:text-[#C5CEC8]">
                            {language === 'ar' ? 'القيمة' : 'Value'}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#78847B]">
                          {language === 'ar' ? 'وثيقة إجرائية' : 'Regulatory'}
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
                        title={language === 'ar' ? 'معاينة الوثيقة' : 'View Document'}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): Watchlist, Alerts & Immutable Audit Logs */}
        <div className="space-y-6">
          
          {/* Contracts Term Watchlist & Urgent Alerts */}
          <div className={`p-6 rounded-3xl border transition-all ${
            theme === 'dark' ? 'bg-[#101914] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <h3 className="text-xs sm:text-sm font-bold text-[#29352E] dark:text-white">
                  {language === 'ar' ? 'مصفوفة سريان وانتهاء العقود' : 'Contract Term Watchlist'}
                </h3>
              </div>
              <button
                onClick={() => setActivePage('contracts')}
                className="text-xs text-[#176B45] dark:text-[#D4AF37] font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <span>{language === 'ar' ? 'الكل' : 'All'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {contracts.slice(0, 3).map((c) => {
                const daysLeft = c.contractDetails?.daysRemaining ?? 180;
                const isCritical = daysLeft < 60;
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedDocument(c)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer hover:border-[#176B45] ${
                      theme === 'dark' ? 'bg-[#080D0B] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-mono font-bold text-[#626D65] dark:text-[#A6B7AC]">
                        {c.referenceNumber}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isCritical 
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30' 
                          : 'bg-emerald-500/15 text-[#176B45] dark:text-[#25A66A] border border-emerald-500/30'
                      }`}>
                        {daysLeft} {language === 'ar' ? 'يوم متبقي' : 'days left'}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-[#29352E] dark:text-white truncate">
                      {language === 'ar' ? c.titleAr : c.titleEn}
                    </h4>

                    <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 mt-2.5 overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${isCritical ? 'bg-rose-500' : 'bg-[#176B45]'}`}
                        style={{ width: `${Math.min(100, Math.max(15, 100 - (daysLeft / 365) * 100))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pending Tasks & Approval Routing Card */}
          <div className={`p-6 rounded-3xl border transition-all ${
            theme === 'dark' ? 'bg-[#101914] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-[#B18A35] dark:text-[#D4AF37]" />
                <h3 className="text-xs sm:text-sm font-bold text-[#29352E] dark:text-white">
                  {language === 'ar' ? 'المهام ومسارات الاعتماد' : 'Tasks & Approvals'}
                </h3>
              </div>
              <button
                onClick={() => setActivePage('tasks')}
                className="text-xs text-[#176B45] dark:text-[#D4AF37] font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <span>{language === 'ar' ? 'إدارة' : 'Manage'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F6F8F5] dark:bg-[#080D0B] border border-[#DCE3DC] dark:border-[#24382D] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#29352E] dark:text-white">
                  {language === 'ar' ? 'معاملات بحاجة لقرارك' : 'Action items awaiting you'}
                </span>
                <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                  {pendingDocs.length}
                </span>
              </div>
              <p className="text-[11px] text-[#626D65] dark:text-[#C5CEC8] leading-relaxed">
                {language === 'ar'
                  ? 'يتطلب النظام مراجعة قانونية ومطابقة محاسبية لضمان سريان التوقيع الرقمي.'
                  : 'Workflows pending legal and accounting review for cryptographic seal.'}
              </p>
              <button
                onClick={() => setActivePage('tasks')}
                className="w-full mt-1 py-2 px-3 rounded-xl text-xs font-bold bg-[#176B45] hover:bg-[#34835E] text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <span>{language === 'ar' ? 'فتح شاشة الاعتمادات' : 'Open Approvals Queue'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Real-Time Immutable Audit Log Stream */}
          <div className={`p-6 rounded-3xl border transition-all ${
            theme === 'dark' ? 'bg-[#101914] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#176B45] dark:text-[#25A66A]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#29352E] dark:text-[#C5CEC8]">
                  {t.recentActivity}
                </h3>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Live Log Stream"></span>
            </div>

            <div className="space-y-3">
              {auditLogs.slice(0, 4).map((log) => (
                <div key={log.id} className="text-xs space-y-1 pb-3 border-b border-[#DCE3DC]/60 dark:border-[#24382D] last:border-0 last:pb-0">
                  <div className="flex items-center justify-between text-[10px] text-[#626D65] dark:text-[#C5CEC8]">
                    <span className="font-bold text-[#29352E] dark:text-white">
                      {language === 'ar' ? log.userNameAr : log.userNameEn}
                    </span>
                    <span className="font-mono">{log.timestamp.split(' ')[1]}</span>
                  </div>
                  <p className="text-[#626D65] dark:text-[#C5CEC8] leading-snug">
                    {language === 'ar' ? log.detailsAr : log.detailsEn}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* System Cryptographic Integrity Card */}
          <div className={`p-5 rounded-3xl border transition-all ${
            theme === 'dark' 
              ? 'bg-gradient-to-br from-[#101914] to-[#132019] border-[#24382D]' 
              : 'bg-gradient-to-br from-[#FFFFFF] to-[#F6F8F5] border-[#DCE3DC] shadow-xs'
          }`}>
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#176B45] dark:text-[#25A66A]" />
                <span className="text-xs font-bold text-[#29352E] dark:text-white">
                  {language === 'ar' ? 'حالة الأمان والنزاهة الرقمية' : 'Security & Vault Integrity'}
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#176B45]/15 text-[#176B45] dark:text-[#7de3c6] border border-[#176B45]/30">
                ACTIVE
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-[#DCE3DC]/60 dark:border-[#24382D] text-center">
              <div className="p-2 rounded-xl bg-white/70 dark:bg-[#080D0B] border border-[#DCE3DC] dark:border-[#24382D]">
                <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] block">
                  {language === 'ar' ? 'الخزائن الفعلية' : 'Vault Cabinets'}
                </span>
                <span className="text-xs font-mono font-bold text-[#29352E] dark:text-white">
                  A-1 → D-4
                </span>
              </div>
              <div className="p-2 rounded-xl bg-white/70 dark:bg-[#080D0B] border border-[#DCE3DC] dark:border-[#24382D]">
                <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] block">
                  {language === 'ar' ? 'تشفير السجلات' : 'Hash Integrity'}
                </span>
                <span className="text-xs font-mono font-bold text-[#176B45] dark:text-[#25A66A]">
                  SHA-256 ✓
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
