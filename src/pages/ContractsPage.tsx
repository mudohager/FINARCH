/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useArchive } from '../context/ArchiveContext';
import { 
  FileSignature, 
  Plus, 
  Search, 
  Filter, 
  Calendar, 
  Clock, 
  ShieldCheck, 
  AlertTriangle,
  Building,
  DollarSign,
  ArrowUpRight
} from 'lucide-react';

export const ContractsPage: React.FC = () => {
  const { 
    t, 
    language, 
    theme, 
    documents, 
    setSelectedDocument, 
    setIsUploadModalOpen 
  } = useArchive();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterAlert, setFilterAlert] = useState<'all' | 'active' | 'expiring'>('all');

  const contracts = documents.filter(d => !d.isDeleted && d.category === 'contracts');

  const filteredContracts = contracts.filter(c => {
    const matchesSearch = 
      c.titleAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.relatedPartyAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.relatedPartyEn.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterAlert === 'expiring') {
      return (c.contractDetails?.daysRemaining ?? 100) < 365;
    }
    return true;
  });

  const totalContractPortfolio = contracts.reduce((acc, c) => acc + (c.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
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

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#205D4E] hover:bg-[#287563] text-white shadow-md transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>{t.uploadDoc}</span>
          </button>
        </div>
      </div>

      {/* KPI Highlights Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className={`p-4 rounded-2xl border saas-card ${theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'}`}>
          <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] uppercase font-bold block">{t.statContractsCount}</span>
          <span className="text-xl font-black font-mono text-[#29352E] dark:text-white">{contracts.length}</span>
        </div>
        <div className={`p-4 rounded-2xl border saas-card ${theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'}`}>
          <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] uppercase font-bold block">{t.totalContractValue}</span>
          <span className="text-xl font-black font-mono text-[#176B45] dark:text-[#25A66A]">{(totalContractPortfolio / 1000000).toFixed(1)}M EGP</span>
        </div>
        <div className={`p-4 rounded-2xl border saas-card ${theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'}`}>
          <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] uppercase font-bold block">{language === 'ar' ? 'أكبر عقد استثماري' : 'Largest Contract'}</span>
          <span className="text-xl font-black font-mono text-[#B18A35] dark:text-[#D4AF37]">12,000,000 EGP</span>
        </div>
        <div className={`p-4 rounded-2xl border saas-card ${theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'}`}>
          <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] uppercase font-bold block">{language === 'ar' ? 'التوثيق القانوني' : 'Legal Ratification'}</span>
          <span className="text-xl font-black text-[#176B45] dark:text-[#25A66A]">100% معتمد</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'ar' ? 'بحث في العقود أو الشركاء...' : 'Search contracts or partners...'}
            className={`w-full ps-9 pe-4 py-2 rounded-xl text-xs border outline-none ${
              theme === 'dark' 
                ? 'border-[#24382D] bg-[#0E1713] text-white focus:border-[#25A66A]' 
                : 'border-[#DCE3DC] bg-white text-[#29352E] focus:border-[#176B45] shadow-xs'
            }`}
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setFilterAlert('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterAlert === 'all'
                ? 'bg-[#176B45] text-white shadow-xs'
                : 'bg-white dark:bg-[#132019] text-[#29352E] dark:text-[#A6B7AC] hover:bg-[#F6F8F5] border border-[#DCE3DC] dark:border-[#24382D]'
            }`}
          >
            {language === 'ar' ? 'جميع العقود' : 'All Contracts'}
          </button>
          <button
            onClick={() => setFilterAlert('expiring')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              filterAlert === 'expiring'
                ? 'bg-[#B18A35] text-white shadow-xs'
                : 'bg-white dark:bg-[#132019] text-[#29352E] dark:text-[#A6B7AC] hover:bg-[#F6F8F5] border border-[#DCE3DC] dark:border-[#24382D]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{t.contractsExpiringSoon}</span>
          </button>
        </div>
      </div>

      {/* Contracts Cards Grid */}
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
            {/* Top Badge & Code */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg border ${
                  theme === 'dark'
                    ? 'bg-[#176B45]/20 text-[#25A66A] border-[#176B45]/40'
                    : 'bg-[#E5EEE7] text-[#176B45] border-[#176B45]/30'
                }`}>
                  {c.referenceNumber}
                </span>
                <span className="font-mono text-[11px] text-[#626D65] dark:text-[#A6B7AC]">{c.archivalCode}</span>
              </div>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                c.confidentiality === 'top_secret' 
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30' 
                  : 'bg-amber-500/15 text-[#B18A35] dark:text-[#D4AF37] border-amber-500/30'
              }`}>
                {c.confidentiality === 'top_secret' ? t.conf_top_secret : t.conf_confidential}
              </span>
            </div>

            {/* Title & Counterparty */}
            <div>
              <h3 className="text-sm font-bold text-[#29352E] dark:text-white mb-1 leading-snug">
                {language === 'ar' ? c.titleAr : c.titleEn}
              </h3>
              <div className="flex items-center gap-1.5 text-xs text-[#626D65] dark:text-[#A6B7AC]">
                <Building className="w-3.5 h-3.5 text-[#176B45]" />
                <span className="font-semibold">{language === 'ar' ? c.relatedPartyAr : c.relatedPartyEn}</span>
              </div>
            </div>

            {/* Key Contractual Terms Grid */}
            <div className={`grid grid-cols-3 gap-2 p-3 rounded-2xl border ${
              theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
            }`}>
              <div>
                <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] block">{t.contractValue}</span>
                <span className="text-xs font-mono font-black text-[#176B45] dark:text-[#25A66A]">
                  {c.amount?.toLocaleString()} EGP
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] block">{t.contractDuration}</span>
                <span className="text-xs font-bold text-[#29352E] dark:text-gray-200">
                  {c.contractDetails?.durationMonths ? `${c.contractDetails.durationMonths} ${t.months}` : '—'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC] block">{t.daysRemaining}</span>
                <span className="text-xs font-mono font-bold text-[#B18A35] dark:text-[#D4AF37]">
                  {c.contractDetails?.daysRemaining ?? '—'} {language === 'ar' ? 'يوم' : 'd'}
                </span>
              </div>
            </div>

            {/* Bottom Footer */}
            <div className="flex items-center justify-between text-xs text-[#626D65] dark:text-[#A6B7AC] pt-2 border-t border-[#DCE3DC] dark:border-[#24382D]">
              <span className="font-mono">{c.date}</span>
              <span className="text-[#176B45] dark:text-[#25A66A] font-bold flex items-center gap-1 group-hover:underline">
                <span>{language === 'ar' ? 'فحص بنود العقد' : 'Inspect Clauses'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
