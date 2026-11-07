/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useArchive } from '../context/ArchiveContext';
import { 
  Search, 
  Sparkles, 
  Filter, 
  FileText, 
  ArrowUpRight, 
  Building, 
  Calendar,
  Layers,
  CheckCircle2
} from 'lucide-react';

export const SmartSearchPage: React.FC = () => {
  const { 
    t, 
    language, 
    theme, 
    activeDocuments, 
    setSelectedDocument, 
    globalSearchQuery, 
    setGlobalSearchQuery 
  } = useArchive();

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [confFilter, setConfFilter] = useState('all');

  const results = activeDocuments.filter(d => {
    const q = globalSearchQuery.trim().toLowerCase();
    const fullText = `${d.titleAr} ${d.titleEn} ${d.archivalCode} ${d.referenceNumber} ${d.relatedPartyAr} ${d.relatedPartyEn} ${d.ocrTextAr} ${d.ocrTextEn} ${d.summaryAr} ${d.summaryEn} ${d.keywords.join(' ')}`.toLowerCase();

    if (q && !fullText.includes(q)) return false;
    if (categoryFilter !== 'all' && d.category !== categoryFilter) return false;
    if (deptFilter !== 'all' && d.departmentKey !== deptFilter) return false;
    if (confFilter !== 'all' && d.confidentiality !== confFilter) return false;

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Search className="w-5 h-5 text-[#205D4E]" />
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
            {t.smartSearchTitle}
          </h1>
        </div>
        <p className="text-xs text-gray-400">{t.smartSearchSubtitle}</p>
      </div>

      {/* Search Input Hero */}
      <div className={`p-6 rounded-3xl border transition-all ${
        theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
      }`}>
        <div className="relative mb-4">
          <Search className="w-5 h-5 absolute top-1/2 -translate-y-1/2 start-4 text-[#176B45] dark:text-[#25A66A]" />
          <input
            type="text"
            value={globalSearchQuery}
            onChange={(e) => setGlobalSearchQuery(e.target.value)}
            placeholder={t.searchKeywords}
            className={`w-full ps-12 pe-4 py-3.5 rounded-2xl text-sm border outline-none ${
              theme === 'dark'
                ? 'border-[#24382D] bg-[#080D0B] text-white focus:border-[#25A66A] placeholder-slate-500'
                : 'border-[#DCE3DC] bg-[#F0F3F0] focus:bg-white text-[#29352E] focus:border-[#176B45] placeholder-[#78847B] shadow-xs'
            }`}
          />
        </div>

        {/* Filter Badges Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className={`px-3 py-2 rounded-xl text-xs border outline-none cursor-pointer ${
              theme === 'dark'
                ? 'border-[#24382D] bg-[#0E1713] text-white'
                : 'border-[#DCE3DC] bg-white text-[#29352E] shadow-xs'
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
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className={`px-3 py-2 rounded-xl text-xs border outline-none cursor-pointer ${
              theme === 'dark'
                ? 'border-[#24382D] bg-[#0E1713] text-white'
                : 'border-[#DCE3DC] bg-white text-[#29352E] shadow-xs'
            }`}
          >
            <option value="all">{t.allDepartments}</option>
            <option value="legal">الإدارة القانونية</option>
            <option value="finance">الإدارة المالية والمحاسبية</option>
            <option value="board">مجلس الإدارة</option>
            <option value="customer_service">خدمة العملاء</option>
            <option value="archival_unit">وحدة الأرشيف والسجلات</option>
          </select>

          <select
            value={confFilter}
            onChange={(e) => setConfFilter(e.target.value)}
            className={`px-3 py-2 rounded-xl text-xs border outline-none cursor-pointer ${
              theme === 'dark'
                ? 'border-[#24382D] bg-[#0E1713] text-white'
                : 'border-[#DCE3DC] bg-white text-[#29352E] shadow-xs'
            }`}
          >
            <option value="all">{t.allConfidentialities}</option>
            <option value="normal">{t.conf_normal}</option>
            <option value="confidential">{t.conf_confidential}</option>
            <option value="top_secret">{t.conf_top_secret}</option>
          </select>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-600 dark:text-gray-400 font-medium">
        <span>
          {results.length} {t.searchResultsCount}
        </span>
      </div>

      {/* Results List */}
      <div className="space-y-4">
        {results.map((doc, idx) => (
          <div
            key={doc.id}
            onClick={() => setSelectedDocument(doc)}
            className={`p-6 rounded-3xl border transition-all cursor-pointer hover:border-[#1A4E42] hover:-translate-y-0.5 space-y-3 ${
              theme === 'dark' ? 'bg-[#081513] border-[#1d3630]' : 'bg-white border-[#CBD5E1] shadow-sm'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg border ${
                  theme === 'dark'
                    ? 'bg-[#205D4E20] text-[#80e5cb] border-[#205D4E40]'
                    : 'bg-[#DCEDE2] text-[#0d3b30] border-[#a3d9bc]'
                }`}>
                  {doc.archivalCode}
                </span>
                <span className="text-xs text-slate-500 font-mono">({doc.referenceNumber})</span>
              </div>
              <span className="text-[11px] font-mono text-[#14532d] dark:text-emerald-400 font-bold bg-[#DCEDE2] dark:bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-[#a3d9bc] dark:border-transparent">
                {t.relevanceScore}: {Math.max(98 - idx * 4, 82)}%
              </span>
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                {language === 'ar' ? doc.titleAr : doc.titleEn}
              </h3>
              <p className="text-xs text-slate-600 dark:text-gray-400">
                {language === 'ar' ? doc.relatedPartyAr : doc.relatedPartyEn} • <span className="font-mono">{doc.date}</span>
              </p>
            </div>

            {/* OCR snippet found */}
            <div className={`p-3 rounded-2xl border text-xs font-mono line-clamp-2 ${
              theme === 'dark'
                ? 'bg-black/30 border-white/5 text-slate-200'
                : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}>
              <span className="text-[#14532d] dark:text-emerald-400 font-bold block mb-0.5">{t.ocrSnippetFound}</span>
              "{language === 'ar' ? doc.ocrTextAr.slice(0, 200) : doc.ocrTextEn.slice(0, 200)}..."
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
