/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useArchive } from '../context/ArchiveContext';
import { FileSignature, Plus, Search, Building, ArrowUpRight, CheckCircle2 } from 'lucide-react';

export const ContractsPage: React.FC = () => {
  const { t, language, theme, approvedDocuments, setSelectedDocument, setIsUploadModalOpen } =
    useArchive();

  const [searchQuery, setSearchQuery] = useState('');

  const contracts = approvedDocuments.filter((d) => d.category === 'contracts');

  const filteredContracts = contracts.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      c.titleAr.toLowerCase().includes(q) ||
      c.titleEn.toLowerCase().includes(q) ||
      c.archivalCode.toLowerCase().includes(q) ||
      c.referenceNumber.toLowerCase().includes(q) ||
      c.relatedPartyAr.toLowerCase().includes(q) ||
      c.relatedPartyEn.toLowerCase().includes(q)
    );
  });

  const totalContractPortfolio = contracts.reduce((acc, c) => acc + (c.amount || 0), 0);
  const largestContract = contracts.reduce((max, c) => Math.max(max, c.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FileSignature className="w-5 h-5 text-[#205D4E]" />
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {t.contractsTitle}
            </h1>
          </div>
          <p className="text-xs text-gray-400">{t.contractsSubtitle}</p>
        </div>

        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#205D4E] hover:bg-[#287563] text-white shadow-md transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t.uploadDoc}</span>
        </button>
      </div>

      {/* Real KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          className={`p-4 rounded-2xl border saas-card ${
            theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
          }`}
        >
          <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] uppercase font-bold block">
            {t.statContractsCount}
          </span>
          <span className="text-xl font-black font-mono text-[#29352E] dark:text-white">
            {contracts.length}
          </span>
        </div>

        <div
          className={`p-4 rounded-2xl border saas-card ${
            theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
          }`}
        >
          <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] uppercase font-bold block">
            {t.totalContractValue}
          </span>
          <span className="text-xl font-black font-mono text-[#176B45] dark:text-[#25A66A]">
            {totalContractPortfolio.toLocaleString()} EGP
          </span>
        </div>

        <div
          className={`p-4 rounded-2xl border saas-card ${
            theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
          }`}
        >
          <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] uppercase font-bold block">
            {language === 'ar' ? 'أعلى قيمة عقد معتمد' : 'Largest Approved Contract'}
          </span>
          <span className="text-xl font-black font-mono text-[#B18A35] dark:text-[#D4AF37]">
            {largestContract.toLocaleString()} EGP
          </span>
        </div>
      </div>

      {/* Search */}
      <div className="relative w-full sm:w-80">
        <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={language === 'ar' ? 'بحث في العقود المعتمدة...' : 'Search approved contracts...'}
          className={`w-full ps-9 pe-4 py-2 rounded-xl text-xs border outline-none ${
            theme === 'dark'
              ? 'border-[#24382D] bg-[#0E1713] text-white focus:border-[#25A66A]'
              : 'border-[#DCE3DC] bg-white text-[#29352E] focus:border-[#176B45] shadow-xs'
          }`}
        />
      </div>

      {filteredContracts.length === 0 ? (
        <div
          className={`p-10 rounded-3xl border border-dashed text-center space-y-3 ${
            theme === 'dark' ? 'bg-[#101914] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
          }`}
        >
          <FileSignature className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
            {language === 'ar'
              ? 'لا توجد عقود معتمدة في الأرشيف حتى الآن.'
              : 'No approved contracts in the archive yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredContracts.map((c) => (
            <div
              key={c.id}
              onClick={() => setSelectedDocument(c)}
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
                    {c.archivalCode}
                  </span>
                  {c.referenceNumber && (
                    <span className="font-mono text-[11px] text-[#626D65] dark:text-[#A6B7AC]">
                      {c.referenceNumber}
                    </span>
                  )}
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{t.status_approved}</span>
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#29352E] dark:text-white mb-1 leading-snug">
                  {language === 'ar' ? c.titleAr : c.titleEn}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-[#626D65] dark:text-[#A6B7AC]">
                  <Building className="w-3.5 h-3.5 text-[#176B45]" />
                  <span className="font-semibold">
                    {(language === 'ar' ? c.relatedPartyAr : c.relatedPartyEn) || '—'}
                  </span>
                </div>
              </div>

              <div
                className={`grid grid-cols-2 gap-2 p-3 rounded-2xl border ${
                  theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
                }`}
              >
                <div>
                  <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] block">
                    {t.contractValue}
                  </span>
                  <span className="text-xs font-mono font-black text-[#176B45] dark:text-[#25A66A]">
                    {c.amount > 0 ? `${c.amount.toLocaleString()} ${c.currency || 'EGP'}` : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] block">
                    {t.date}
                  </span>
                  <span className="text-xs font-mono font-bold text-[#29352E] dark:text-gray-200">
                    {c.date || '—'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#626D65] dark:text-[#A6B7AC] pt-2 border-t border-[#DCE3DC] dark:border-[#24382D]">
                <span className="font-mono">{c.fileName}</span>
                <span className="text-[#176B45] dark:text-[#25A66A] font-bold flex items-center gap-1">
                  <span>{language === 'ar' ? 'عرض الوثيقة' : 'View Document'}</span>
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
