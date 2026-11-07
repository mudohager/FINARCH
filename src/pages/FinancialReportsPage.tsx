/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useArchive } from '../context/ArchiveContext';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  FileText, 
  Sparkles, 
  ArrowUpRight, 
  Plus, 
  CheckCircle2, 
  Calendar,
  Layers
} from 'lucide-react';

export const FinancialReportsPage: React.FC = () => {
  const { 
    t, 
    language, 
    theme, 
    documents, 
    setSelectedDocument, 
    setIsUploadModalOpen,
    setActivePage 
  } = useArchive();

  const [aiSummaryGenerated, setAiSummaryGenerated] = useState(false);

  const financialDocs = documents.filter(d => !d.isDeleted && d.category === 'financial');

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="w-5 h-5 text-[#205D4E]" />
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {t.financialTitle}
            </h1>
          </div>
          <p className="text-xs text-gray-400">{t.financialSubtitle}</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setAiSummaryGenerated(true)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              theme === 'dark'
                ? 'border-[#205D4E50] bg-[#205D4E15] text-[#a2e8d7] hover:bg-[#205D4E25]'
                : 'border-[#a3d9bc] bg-[#DCEDE2] text-[#0d3b30] hover:bg-[#cae6d2]'
            }`}
          >
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>{t.generateFinancialSummary}</span>
          </button>
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#1A4E42] hover:bg-[#205D4E] text-white shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.uploadDoc}</span>
          </button>
        </div>
      </div>

      {/* AI Executive Summary Card */}
      {aiSummaryGenerated && (
        <div className={`p-6 rounded-3xl border space-y-3 animate-in fade-in duration-300 ${
          theme === 'dark'
            ? 'border-emerald-500/40 bg-gradient-to-r from-emerald-950/40 to-[#061411] text-gray-200'
            : 'border-[#a3d9bc] bg-[#DCEDE2]/70 text-slate-900 shadow-sm'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#14532d] dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>{language === 'ar' ? 'التلخيص والتحليل المالي الذكي (FINARCH AI):' : 'AI Executive Financial Audit Summary:'}</span>
            </div>
            <button 
              onClick={() => setAiSummaryGenerated(false)}
              className="text-xs text-slate-500 hover:text-slate-900 dark:text-gray-400 dark:hover:text-white cursor-pointer"
            >
              ✕
            </button>
          </div>
          <p className="text-xs sm:text-sm text-slate-800 dark:text-gray-200 leading-relaxed">
            {language === 'ar'
              ? 'حققت شركة أفق للاستثمار والتنمية أداءً مالياً استثنائياً خلال السنة المالية 2025 بإجمالي إيرادات 32,000,000 جنيه مصري وصافي أرباح 9,000,000 جنيه مصري (هامش ربح صافي 28.1%). التقرير السنوي FIN-AN/2025 يوصي بإعادة استثمار 60% من صافي الأرباح لتوسيع المحفظة الإنشائية بالقاهرة الجديدة، مع تجنيب احتياطي نظامي للطوارئ بمبلغ 2.5 مليون جنيه لمواجهة استحقاقات التوريد.'
              : 'Ofok Investment & Development achieved outstanding financial performance in FY2025 with gross revenues of 32M EGP and net profit of 9M EGP (28.1% net profit margin). Annual report FIN-AN/2025 recommends reinvesting 60% into expansion while setting aside 2.5M EGP reserves.'}
          </p>
        </div>
      )}

      {/* Financial Reports Comparison Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {financialDocs.map((doc) => {
          const fin = doc.financialDetails;
          if (!fin) return null;
          return (
            <div
              key={doc.id}
              onClick={() => setSelectedDocument(doc)}
              className={`p-6 rounded-3xl border saas-card cursor-pointer space-y-4 ${
                theme === 'dark' ? 'bg-[#132019] border-[#24382D] hover:border-[#176B45]' : 'bg-white border-[#DCE3DC] hover:border-[#176B45] shadow-xs'
              }`}
            >
              {/* Report Header */}
              <div className="flex items-center justify-between">
                <span className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg border ${
                  theme === 'dark' 
                    ? 'bg-[#176B45]/20 text-[#25A66A] border-[#176B45]/40' 
                    : 'bg-[#E5EEE7] text-[#176B45] border-[#176B45]/30'
                }`}>
                  {doc.referenceNumber}
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">
                  {t.conf_top_secret}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                  {language === 'ar' ? doc.titleAr : doc.titleEn}
                </h3>
                <span className="text-xs text-slate-600 dark:text-gray-400 font-medium block">
                  {language === 'ar' ? fin.periodAr : fin.periodEn}
                </span>
              </div>

              {/* Visual Breakdown Cards */}
              <div className={`space-y-2 p-4 rounded-2xl border ${
                theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
              }`}>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#626D65] dark:text-[#A6B7AC]">{t.totalRevenues}:</span>
                  <span className="font-mono font-bold text-[#176B45] dark:text-[#25A66A]">
                    {fin.totalRevenues.toLocaleString()} EGP
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#626D65] dark:text-[#A6B7AC]">{t.totalExpenses}:</span>
                  <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                    {fin.totalExpenses.toLocaleString()} EGP
                  </span>
                </div>
                <div className="pt-2 border-t border-[#DCE3DC] dark:border-[#24382D] flex items-center justify-between text-xs">
                  <span className="font-bold text-[#29352E] dark:text-gray-200">{t.netProfit}:</span>
                  <span className="font-mono font-black text-[#176B45] dark:text-emerald-300 text-sm">
                    {fin.netProfit.toLocaleString()} EGP
                  </span>
                </div>

                {/* Progress bar of margin */}
                <div className="pt-2 space-y-1">
                  <div className="flex justify-between text-[10px] text-[#626D65] dark:text-[#A6B7AC] font-mono">
                    <span>{t.profitMargin}</span>
                    <span className="font-bold text-[#176B45] dark:text-[#25A66A]">{fin.netMarginPercent}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-gray-700/50 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-[#176B45] to-[#25A66A]"
                      style={{ width: `${Math.min(fin.netMarginPercent * 2, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Attached Schedules Count */}
              <div className="flex items-center justify-between text-xs text-[#626D65] dark:text-[#A6B7AC] pt-2 border-t border-[#DCE3DC] dark:border-[#24382D]">
                <div className="flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#176B45]" />
                  <span>{fin.attachmentsListAr?.length || 3} {language === 'ar' ? 'قوائم مرفقة' : 'schedules'}</span>
                </div>
                <span className="text-[#1A4E42] dark:text-[#76d3b4] font-bold flex items-center gap-1">
                  <span>{language === 'ar' ? 'فحص القوائم' : 'Inspect Report'}</span>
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
