/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useArchive } from '../context/ArchiveContext';
import { BarChart3, Sparkles, ArrowUpRight, Plus, Loader2, AlertCircle } from 'lucide-react';
import { askFinarchAi } from '../services/aiService';
import { AiMarkdownRenderer } from '../components/ai/AiMarkdownRenderer';

export const FinancialReportsPage: React.FC = () => {
  const { t, language, theme, approvedDocuments, currentUser, setSelectedDocument, setIsUploadModalOpen } =
    useArchive();

  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const financialDocs = approvedDocuments.filter((d) => d.category === 'financial');

  const handleAnalyzeWithAi = async () => {
    if (financialDocs.length === 0) {
      setAiError(
        language === 'ar'
          ? 'لا توجد تقارير مالية معتمدة لتحليلها حالياً.'
          : 'No approved financial reports available to analyze.'
      );
      return;
    }

    setAiLoading(true);
    setAiError(null);
    try {
      const prompt =
        language === 'ar'
          ? 'قدم تحليلاً مقتضباً للتقارير المالية المعتمدة الموجودة في الأرشيف مع ذكر أرقامها ومبالغها الفعلية فقط.'
          : 'Provide an executive summary grounded strictly in the approved financial reports currently stored in the archive.';
      const res = await askFinarchAi({
        message: prompt,
        history: [],
        documents: financialDocs,
        userRole: currentUser?.role,
        userName: currentUser?.nameAr,
        language,
      });
      setAiAnalysis(res.answer);
    } catch (err: any) {
      setAiError(
        err?.message ||
          (language === 'ar' ? 'تعذر تشغيل التحليل الذكي حالياً.' : 'Unable to generate AI analysis.')
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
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
            onClick={handleAnalyzeWithAi}
            disabled={aiLoading}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer disabled:opacity-50 ${
              theme === 'dark'
                ? 'border-[#205D4E50] bg-[#205D4E15] text-[#a2e8d7] hover:bg-[#205D4E25]'
                : 'border-[#a3d9bc] bg-[#DCEDE2] text-[#0d3b30] hover:bg-[#cae6d2]'
            }`}
          >
            {aiLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            )}
            <span>{t.generateFinancialSummary}</span>
          </button>

          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#1A4E42] hover:bg-[#205D4E] text-white shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.uploadDoc}</span>
          </button>
        </div>
      </div>

      {aiError && (
        <div className="p-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-rose-500 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{aiError}</span>
        </div>
      )}

      {aiAnalysis && (
        <div
          className={`p-6 rounded-3xl border space-y-3 ${
            theme === 'dark'
              ? 'border-emerald-500/40 bg-gradient-to-r from-emerald-950/40 to-[#061411] text-gray-200'
              : 'border-[#a3d9bc] bg-[#DCEDE2]/70 text-slate-900 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#14532d] dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>{language === 'ar' ? 'التحليل المالي (FINARCH AI):' : 'AI Financial Summary:'}</span>
            </div>
            <button onClick={() => setAiAnalysis(null)} className="text-xs cursor-pointer">
              ✕
            </button>
          </div>
          <AiMarkdownRenderer content={aiAnalysis} />
        </div>
      )}

      {financialDocs.length === 0 ? (
        <div
          className={`p-10 rounded-3xl border border-dashed text-center space-y-3 ${
            theme === 'dark' ? 'bg-[#101914] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
          }`}
        >
          <BarChart3 className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
            {language === 'ar'
              ? 'لا توجد تقارير مالية معتمدة في الأرشيف حتى الآن.'
              : 'No approved financial reports in the archive yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {financialDocs.map((doc) => (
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
                <span
                  className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg border ${
                    theme === 'dark'
                      ? 'bg-[#176B45]/20 text-[#25A66A] border-[#176B45]/40'
                      : 'bg-[#E5EEE7] text-[#176B45] border-[#176B45]/30'
                  }`}
                >
                  {doc.archivalCode}
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30">
                  {t.status_approved}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                  {language === 'ar' ? doc.titleAr : doc.titleEn}
                </h3>
                <span className="text-xs text-slate-600 dark:text-gray-400 font-medium block">
                  {(language === 'ar' ? doc.relatedPartyAr : doc.relatedPartyEn) || doc.date}
                </span>
              </div>

              {(doc.summaryAr || doc.summaryEn) && (
                <p className="text-xs text-[#626D65] dark:text-[#A6B7AC] line-clamp-3">
                  {language === 'ar' ? doc.summaryAr : doc.summaryEn}
                </p>
              )}

              <div className="flex items-center justify-between text-xs text-[#626D65] dark:text-[#A6B7AC] pt-2 border-t border-[#DCE3DC] dark:border-[#24382D]">
                <span className="font-mono font-bold text-[#176B45] dark:text-[#D4AF37]">
                  {doc.amount > 0 ? `${doc.amount.toLocaleString()} ${doc.currency || 'EGP'}` : doc.date}
                </span>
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
