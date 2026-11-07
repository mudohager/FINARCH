/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useArchive } from '../../context/ArchiveContext';
import { 
  X, 
  Download, 
  ExternalLink, 
  FileText, 
  ChevronRight, 
  ChevronLeft,
  FileSignature,
  BarChart3,
  Landmark,
  Mail,
  Archive
} from 'lucide-react';

export const PdfViewerModal: React.FC = () => {
  const { 
    isPdfModalOpen, 
    setIsPdfModalOpen, 
    language, 
    theme, 
    selectedPdfPage, 
    setSelectedPdfPage 
  } = useArchive();

  const [activeSection, setActiveSection] = useState<number>(1);

  if (!isPdfModalOpen) return null;

  const pdfUrl = '/assets/aistudio/________________1__fadf7baf.pdf';

  const sections = [
    { id: 1, page: 1, titleAr: 'ملف العقود والاستثمارات (AFD-LEG-001)', titleEn: 'Investment Contracts File (AFD-LEG-001)', icon: FileSignature, pagesText: '1 - 3' },
    { id: 2, page: 3, titleAr: 'ملف التقارير المالية (AFD-FIN-002)', titleEn: 'Financial Reports File (AFD-FIN-002)', icon: BarChart3, pagesText: '3 - 6' },
    { id: 3, page: 6, titleAr: 'ملف القرارات الإدارية (AFD-ADM-003)', titleEn: 'Board Resolutions File (AFD-ADM-003)', icon: Landmark, pagesText: '6 - 7' },
    { id: 4, page: 8, titleAr: 'ملف مراسلات العملاء (AFD-COR-004)', titleEn: 'Customer Correspondence (AFD-COR-004)', icon: Mail, pagesText: '8 - 10' },
    { id: 5, page: 10, titleAr: 'سجل الحصر والفهرسة (AFD-ARC-005)', titleEn: 'Master Index Registry (AFD-ARC-005)', icon: Archive, pagesText: '10 - 13' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className={`w-full max-w-6xl h-[92vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden border ${
        theme === 'dark' 
          ? 'bg-[#0E1713] border-[#24382D] text-[#A6B7AC]' 
          : 'bg-white border-[#DCE3DC] text-[#29352E]'
      }`}>
        {/* Modal Header */}
        <div className={`flex items-center justify-between px-6 py-4 border-b ${
          theme === 'dark' ? 'border-[#24382D] bg-[#080D0B]' : 'border-[#DCE3DC] bg-[#F6F8F5]'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
              theme === 'dark'
                ? 'bg-[#102a24] border-[#205D4E] text-[#8ae0ca]'
                : 'bg-[#DCEDE2] border-[#9fd3bc] text-[#0d4033]'
            }`}>
              <FileText className="w-5 h-5 text-[#1A4E42] dark:text-[#8ae0ca]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {language === 'ar' ? 'معاينة ملف الأرشيف الأصلي لشركة أفق (13 صفحة)' : 'Original Ofok Archive Document (13 Pages)'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {language === 'ar' ? 'الوثيقة الأصلية المعتمدة المرفوعة والمفهرسة بالنظام' : 'Official PDF file analyzed, indexed and digitized in FINARCH'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={pdfUrl}
              download="Ofok_Archive_2025.pdf"
              className="p-2 rounded-xl border border-gray-300 dark:border-[#205D4E40] hover:bg-[#205D4E20] transition-colors"
              title={language === 'ar' ? 'تحميل ملف PDF' : 'Download PDF'}
            >
              <Download className="w-4 h-4" />
            </a>
            <a
              href={pdfUrl}
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-xl border border-gray-300 dark:border-[#205D4E40] hover:bg-[#205D4E20] transition-colors"
              title={language === 'ar' ? 'فتح في نافذة مستقلة' : 'Open in new tab'}
            >
              <ExternalLink className="w-4 h-4" />
            </a>
            <button
              onClick={() => setIsPdfModalOpen(false)}
              className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Section Quick Jump Bar */}
        <div className="flex items-center gap-2 px-6 py-2.5 overflow-x-auto border-b border-[#205D4E15] bg-[#205D4E08]">
          <span className="text-xs font-bold text-gray-400 shrink-0">
            {language === 'ar' ? 'الانتقال السريع للقسم:' : 'Quick Section Jump:'}
          </span>
          {sections.map((sec) => {
            const Icon = sec.icon;
            const isSecActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => {
                  setActiveSection(sec.id);
                  setSelectedPdfPage(sec.page);
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0 border ${
                  isSecActive
                    ? 'bg-[#205D4E] text-white border-[#205D4E]'
                    : 'bg-white/50 dark:bg-black/20 border-gray-200 dark:border-[#1d3630] hover:bg-[#205D4E20]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? sec.titleAr : sec.titleEn}</span>
                <span className="text-[10px] font-mono px-1 rounded bg-black/20">
                  {sec.pagesText}
                </span>
              </button>
            );
          })}
        </div>

        {/* PDF Frame */}
        <div className="flex-1 bg-neutral-900 relative">
          <iframe 
            src={`${pdfUrl}#page=${selectedPdfPage}`} 
            className="w-full h-full border-0"
            title="PDF Document Viewer"
          />
        </div>
      </div>
    </div>
  );
};
