/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useArchive } from '../context/ArchiveContext';
import { Landmark, Plus, ArrowUpRight, CheckCircle2 } from 'lucide-react';

export const BoardDecisionsPage: React.FC = () => {
  const { t, language, theme, approvedDocuments, setSelectedDocument, setIsUploadModalOpen } =
    useArchive();

  const boardDocs = approvedDocuments.filter((d) => d.category === 'board_decisions');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Landmark className="w-5 h-5 text-[#205D4E]" />
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {t.boardTitle}
            </h1>
          </div>
          <p className="text-xs text-gray-400">{t.boardSubtitle}</p>
        </div>

        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#205D4E] hover:bg-[#287563] text-white shadow-md transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t.uploadDoc}</span>
        </button>
      </div>

      {boardDocs.length === 0 ? (
        <div
          className={`p-10 rounded-3xl border border-dashed text-center space-y-3 ${
            theme === 'dark' ? 'bg-[#101914] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
          }`}
        >
          <Landmark className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
            {language === 'ar'
              ? 'لا توجد قرارات مجلس إدارة معتمدة في الأرشيف حتى الآن.'
              : 'No approved board decisions in the archive yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {boardDocs.map((doc) => (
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
                    <span className="font-mono text-xs text-slate-500">{doc.referenceNumber}</span>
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
                {(doc.relatedPartyAr || doc.relatedPartyEn) && (
                  <span className="text-xs text-[#626D65] dark:text-[#A6B7AC]">
                    {language === 'ar' ? doc.relatedPartyAr : doc.relatedPartyEn}
                  </span>
                )}
              </div>

              {(doc.summaryAr || doc.summaryEn) && (
                <div
                  className={`p-4 rounded-2xl border text-xs leading-relaxed line-clamp-3 ${
                    theme === 'dark'
                      ? 'bg-[#0E1713] border-[#24382D] text-slate-200'
                      : 'bg-[#F6F8F5] border-[#DCE3DC] text-[#29352E]'
                  }`}
                >
                  {language === 'ar' ? doc.summaryAr : doc.summaryEn}
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-[#626D65] dark:text-[#A6B7AC] pt-2 border-t border-[#DCE3DC] dark:border-[#24382D]">
                <span className="font-mono">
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
