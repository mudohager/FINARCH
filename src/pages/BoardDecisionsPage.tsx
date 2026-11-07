/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useArchive } from '../context/ArchiveContext';
import { 
  Landmark, 
  Plus, 
  CheckCircle2, 
  Calendar, 
  Users, 
  DollarSign, 
  ArrowUpRight 
} from 'lucide-react';

export const BoardDecisionsPage: React.FC = () => {
  const { 
    t, 
    language, 
    theme, 
    documents, 
    setSelectedDocument, 
    setIsUploadModalOpen 
  } = useArchive();

  const boardDocs = documents.filter(d => !d.isDeleted && d.category === 'board_decisions');

  return (
    <div className="space-y-6">
      {/* Header */}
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
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#205D4E] hover:bg-[#287563] text-white shadow-md transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>{t.uploadDoc}</span>
        </button>
      </div>

      {/* Decisions Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {boardDocs.map((doc) => {
          const bod = doc.boardDecisionDetails;
          return (
            <div
              key={doc.id}
              onClick={() => setSelectedDocument(doc)}
              className={`p-6 rounded-3xl border saas-card cursor-pointer space-y-4 ${
                theme === 'dark' ? 'bg-[#132019] border-[#24382D] hover:border-[#176B45]' : 'bg-white border-[#DCE3DC] hover:border-[#176B45] shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg border ${
                  theme === 'dark'
                    ? 'bg-[#176B45]/20 text-[#25A66A] border-[#176B45]/40'
                    : 'bg-[#E5EEE7] text-[#176B45] border-[#176B45]/30'
                }`}>
                  {bod?.resolutionNumber || doc.referenceNumber}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                  {t.statusCompleted}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#29352E] dark:text-white mb-1">
                  {language === 'ar' ? doc.titleAr : doc.titleEn}
                </h3>
                <span className="text-xs text-[#626D65] dark:text-[#A6B7AC]">
                  {bod?.meetingRef}
                </span>
              </div>

              {/* Text Snippet */}
              <div className={`p-4 rounded-2xl border text-xs leading-relaxed italic line-clamp-3 ${
                theme === 'dark' 
                  ? 'bg-[#0E1713] border-[#24382D] text-slate-200' 
                  : 'bg-[#F6F8F5] border-[#DCE3DC] text-[#29352E]'
              }`}>
                "{language === 'ar' ? bod?.decisionTextAr : bod?.decisionTextEn}"
              </div>

              {/* Responsibilities */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] block">{t.executiveOwner}</span>
                  <span className="font-bold text-[#29352E] dark:text-gray-200">{language === 'ar' ? bod?.executiveOwnerAr : bod?.executiveOwnerEn}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] block">{t.budgetAllocated}</span>
                  <span className="font-mono font-bold text-[#176B45] dark:text-[#25A66A]">
                    {bod?.budgetAllocated ? `${bod.budgetAllocated.toLocaleString()} EGP` : '—'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#626D65] dark:text-[#A6B7AC] pt-2 border-t border-[#DCE3DC] dark:border-[#24382D]">
                <span className="font-mono">{doc.date}</span>
                <span className="text-[#1A4E42] dark:text-[#76d3b4] font-bold flex items-center gap-1">
                  <span>{language === 'ar' ? 'عرض نص القرار والمرفقات' : 'View Full Resolution'}</span>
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
