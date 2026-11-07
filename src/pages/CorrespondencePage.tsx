/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useArchive } from '../context/ArchiveContext';
import { 
  Mail, 
  Plus, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Search, 
  User, 
  Building, 
  Calendar,
  CheckCircle2
} from 'lucide-react';

export const CorrespondencePage: React.FC = () => {
  const { 
    t, 
    language, 
    theme, 
    documents, 
    setSelectedDocument, 
    setIsUploadModalOpen 
  } = useArchive();

  const [filterDir, setFilterDir] = useState<'all' | 'inbound' | 'outbound'>('all');
  const corDocs = documents.filter(d => !d.isDeleted && d.category === 'correspondence');

  const filtered = corDocs.filter(doc => {
    if (filterDir === 'all') return true;
    return doc.correspondenceDetails?.direction === filterDir;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Mail className="w-5 h-5 text-[#205D4E]" />
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {t.correspondenceTitle}
            </h1>
          </div>
          <p className="text-xs text-gray-400">{t.correspondenceSubtitle}</p>
        </div>

        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#205D4E] hover:bg-[#287563] text-white shadow-md transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>{t.uploadDoc}</span>
        </button>
      </div>

      {/* Direction Filters */}
      <div className="flex items-center gap-2">
        {[
          { id: 'all', label: language === 'ar' ? 'جميع المراسلات' : 'All Correspondence' },
          { id: 'inbound', label: t.inbound },
          { id: 'outbound', label: t.outbound },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterDir(tab.id as any)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterDir === tab.id
                ? 'bg-[#1A4E42] text-white shadow-xs'
                : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-gray-400 hover:bg-slate-200 dark:hover:text-white border border-[#CBD5E1] dark:border-transparent'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Correspondence Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((doc) => {
          const cor = doc.correspondenceDetails;
          const isInbound = cor?.direction === 'inbound';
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
                    {cor?.messageNumber || doc.referenceNumber}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border ${
                    isInbound 
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30' 
                      : 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30'
                  }`}>
                    {isInbound ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                    <span>{isInbound ? t.inbound : t.outbound}</span>
                  </span>
                </div>

                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                  {t.status_approved}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#29352E] dark:text-white mb-1">
                  {language === 'ar' ? doc.titleAr : doc.titleEn}
                </h3>
                <div className="flex items-center gap-3 text-xs text-[#626D65] dark:text-[#A6B7AC]">
                  <span>{t.sender}: <b className="text-[#29352E] dark:text-gray-200">{language === 'ar' ? cor?.senderAr : cor?.senderEn}</b></span>
                </div>
              </div>

              <div className={`p-4 rounded-2xl border text-xs leading-relaxed line-clamp-3 ${
                theme === 'dark'
                  ? 'bg-[#0E1713] border-[#24382D] text-slate-200'
                  : 'bg-[#F6F8F5] border-[#DCE3DC] text-[#29352E]'
              }`}>
                "{language === 'ar' ? cor?.letterBodyAr : cor?.letterBodyEn}"
              </div>

              <div className="flex items-center justify-between text-xs text-[#626D65] dark:text-[#A6B7AC] pt-2 border-t border-[#DCE3DC] dark:border-[#24382D]">
                <span className="font-mono">{doc.date}</span>
                <span className="text-[#1A4E42] dark:text-[#76d3b4] font-bold flex items-center gap-1">
                  <span>{language === 'ar' ? 'عرض الرد والإجراء' : 'View Action & Reply'}</span>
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
