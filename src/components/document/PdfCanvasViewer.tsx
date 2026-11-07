/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { 
  ChevronRight, 
  ChevronLeft, 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Maximize2, 
  Search, 
  Download, 
  Printer, 
  AlertCircle, 
  RefreshCw, 
  Bookmark, 
  Layers,
  FileSignature,
  BarChart3,
  Landmark,
  Mail,
  Archive,
  Check,
  Stamp,
  Type,
  Highlighter,
  Trash2
} from 'lucide-react';

// Configure PDF.js worker to local offline public worker
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
}

export interface AnnotationItem {
  id: string;
  pageNumber: number;
  type: 'stamp' | 'text' | 'highlight';
  xPercent: number;
  yPercent: number;
  text?: string;
  color?: string;
}

interface PdfCanvasViewerProps {
  url?: string;
  initialPage?: number;
  pageRange?: [number, number];
  theme?: 'dark' | 'light';
  isEditMode?: boolean;
  onAnnotationsChange?: (annotations: AnnotationItem[]) => void;
  initialAnnotations?: AnnotationItem[];
  documentTitle?: string;
  archivalCode?: string;
}

export const ARCHIVE_SECTIONS = [
  { id: 'AFD-LEG-001', page: 1, titleAr: 'العقود الاستثمارية (AFD-LEG-001)', titleEn: 'Contracts (AFD-LEG-001)', icon: FileSignature, pages: '1 – 3' },
  { id: 'AFD-FIN-002', page: 3, titleAr: 'التقارير المالية (AFD-FIN-002)', titleEn: 'Financial Reports (AFD-FIN-002)', icon: BarChart3, pages: '3 – 6' },
  { id: 'AFD-ADM-003', page: 6, titleAr: 'القرارات الإدارية (AFD-ADM-003)', titleEn: 'Board Decisions (AFD-ADM-003)', icon: Landmark, pages: '6 – 7' },
  { id: 'AFD-COR-004', page: 8, titleAr: 'مراسلات العملاء (AFD-COR-004)', titleEn: 'Client Correspondence (AFD-COR-004)', icon: Mail, pages: '8 – 10' },
  { id: 'AFD-ARC-005', page: 10, titleAr: 'سجل الحصر والفهرسة (AFD-ARC-005)', titleEn: 'Master Index Registry (AFD-ARC-005)', icon: Archive, pages: '10 – 13' },
];

export const PdfCanvasViewer: React.FC<PdfCanvasViewerProps> = ({
  url = '/assets/documents/Ofok_Investment_Archive_2025.pdf',
  initialPage = 1,
  pageRange,
  theme = 'dark',
  isEditMode = false,
  onAnnotationsChange,
  initialAnnotations = [],
  documentTitle = 'وثيقة الأرشيف الرسمية',
  archivalCode = 'AFD-LEG-001',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textLayerRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const renderTaskRef = useRef<any>(null);

  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState<number>(initialPage);
  const [numPages, setNumPages] = useState<number>(13);
  const [scale, setScale] = useState<number>(1.25);
  const [rotation, setRotation] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [rendering, setRendering] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchMatches, setSearchMatches] = useState<number[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [showThumbnails, setShowThumbnails] = useState<boolean>(false);

  // Annotation overlay state (Edit Mode)
  const [annotations, setAnnotations] = useState<AnnotationItem[]>(initialAnnotations);
  const [activeTool, setActiveTool] = useState<'text' | 'stamp' | 'highlight' | null>(null);

  // Synchronize initialPage changes from parent
  useEffect(() => {
    if (initialPage && initialPage >= 1 && (!pdfDoc || initialPage <= numPages)) {
      setCurrentPage(initialPage);
    }
  }, [initialPage, numPages]);

  // Load PDF document with robust CMap support for Arabic fonts
  const loadPdf = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const candidates = [
        url,
        '/assets/documents/Ofok_Investment_Archive_2025.pdf',
        '/assets/aistudio/________________1__fadf7baf.pdf',
      ];

      let loadedDoc = null;
      let lastErr = null;

      for (const targetUrl of candidates) {
        try {
          const loadingTask = pdfjsLib.getDocument({
            url: targetUrl,
            cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/cmaps/',
            cMapPacked: true,
            standardFontDataUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/standard_fonts/',
          });
          loadedDoc = await loadingTask.promise;
          if (loadedDoc) break;
        } catch (err) {
          lastErr = err;
        }
      }

      if (!loadedDoc) {
        throw lastErr || new Error('تعذر تحميل ملف PDF عبر كافة المسارات المعرفة');
      }

      setPdfDoc(loadedDoc);
      setNumPages(loadedDoc.numPages);
      setLoading(false);
    } catch (err: any) {
      console.error('PDF load failure:', err);
      setErrorMessage(
        err.message || 'حدث خطأ أثناء تحميل ملف الـ PDF. يرجى التحقق من اتصال الشبكة أو وجود الملف.'
      );
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    loadPdf();
  }, [loadPdf]);

  // Render current page to canvas with crisp retina scaling and Arabic Text Layer overlay
  const renderPage = useCallback(async () => {
    if (!pdfDoc || !canvasRef.current) return;

    if (renderTaskRef.current) {
      renderTaskRef.current.cancel();
      renderTaskRef.current = null;
    }

    setRendering(true);

    try {
      const page = await pdfDoc.getPage(currentPage);
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1.5;
      const viewport = page.getViewport({ scale, rotation });

      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${viewport.width}px`;
      canvas.style.height = `${viewport.height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const renderContext = {
        canvasContext: ctx,
        viewport,
      };

      const task = page.render(renderContext);
      renderTaskRef.current = task;
      await task.promise;

      // Render Arabic Text Layer for correct text shaping, selection, and RTL support
      if (textLayerRef.current) {
        const textLayerDiv = textLayerRef.current;
        textLayerDiv.innerHTML = '';
        textLayerDiv.style.width = `${viewport.width}px`;
        textLayerDiv.style.height = `${viewport.height}px`;

        const textContent = await page.getTextContent();
        try {
          await (pdfjsLib as any).renderTextLayer({
            textContentSource: textContent,
            container: textLayerDiv,
            viewport,
            textDivs: [],
          }).promise;
        } catch (textErr) {
          console.warn('Text layer render warning:', textErr);
        }
      }

      setRendering(false);
    } catch (err: any) {
      if (err.name !== 'RenderingCancelledException') {
        console.error('Page render error:', err);
      }
      setRendering(false);
    }
  }, [pdfDoc, currentPage, scale, rotation]);

  useEffect(() => {
    renderPage();
  }, [renderPage]);

  // Perform text search across all pages
  const handleSearch = async () => {
    if (!pdfDoc || !searchQuery.trim()) {
      setSearchMatches([]);
      return;
    }

    setIsSearching(true);
    const matches: number[] = [];
    const query = searchQuery.trim().toLowerCase();

    try {
      for (let i = 1; i <= pdfDoc.numPages; i++) {
        const page = await pdfDoc.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(' ')
          .toLowerCase();

        if (pageText.includes(query)) {
          matches.push(i);
        }
      }
      setSearchMatches(matches);
      if (matches.length > 0) {
        setCurrentPage(matches[0]);
      }
    } catch (err) {
      console.error('Search text extraction error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  // Robust Blob Download Handler guaranteeing valid application/pdf format
  const handleDownloadPdf = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      const targetUrl = url || '/assets/documents/Ofok_Investment_Archive_2025.pdf';
      const response = await fetch(targetUrl);
      if (!response.ok) throw new Error('فشل جلب ملف الـ PDF للتنزيل');
      const blob = await response.blob();
      const pdfBlob = new Blob([blob], { type: 'application/pdf' });
      const blobUrl = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${archivalCode || 'Ofok_Investment_Archive'}_2025.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('Download blob error, trying fallback:', err);
      window.open(url, '_blank');
    }
  };

  // Add Annotation on canvas click in edit mode
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isEditMode || !activeTool || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const xPercent = Math.max(0, Math.min(100, (x / rect.width) * 100));
    const yPercent = Math.max(0, Math.min(100, (y / rect.height) * 100));

    let newAnno: AnnotationItem;

    if (activeTool === 'stamp') {
      newAnno = {
        id: `anno_${Date.now()}`,
        pageNumber: currentPage,
        type: 'stamp',
        xPercent,
        yPercent,
        text: 'معتمد ومطابق للأصل ✓',
        color: '#176B45',
      };
    } else if (activeTool === 'text') {
      const text = prompt('أدخل النص التوضيحي للوثيقة:', 'ملاحظة تدقيق قانوني: تم فحص الوثيقة');
      if (!text) return;
      newAnno = {
        id: `anno_${Date.now()}`,
        pageNumber: currentPage,
        type: 'text',
        xPercent,
        yPercent,
        text,
        color: '#B18A35',
      };
    } else {
      newAnno = {
        id: `anno_${Date.now()}`,
        pageNumber: currentPage,
        type: 'highlight',
        xPercent,
        yPercent,
        text: 'إشارة تدقيق مميزة',
        color: '#FCD34D',
      };
    }

    const updated = [...annotations, newAnno];
    setAnnotations(updated);
    if (onAnnotationsChange) onAnnotationsChange(updated);
    setActiveTool(null);
  };

  const removeAnnotation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = annotations.filter(a => a.id !== id);
    setAnnotations(updated);
    if (onAnnotationsChange) onAnnotationsChange(updated);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className={`flex flex-col h-full rounded-2xl border overflow-hidden transition-all ${
      theme === 'dark' ? 'bg-[#0A120E] border-[#24382D] text-[#A6B7AC]' : 'bg-[#F0F3F0] border-[#DCE3DC] text-[#29352E]'
    }`}>
      
      {/* 1. TOP TOOLBAR WITH CONTROLS */}
      <div className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b z-25 ${
        theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
      }`}>
        
        {/* Left: Navigation & Pages */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            className="p-1.5 rounded-lg border border-transparent hover:border-[#176B45] disabled:opacity-40 disabled:hover:border-transparent cursor-pointer transition-colors"
            title="الصفحة السابقة"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1 text-xs font-mono font-bold">
            <input
              type="number"
              min={1}
              max={numPages}
              value={currentPage}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                if (val >= 1 && val <= numPages) setCurrentPage(val);
              }}
              className={`w-12 text-center py-0.5 rounded border text-xs font-mono font-bold outline-none ${
                theme === 'dark' ? 'bg-[#132019] border-[#24382D] text-white' : 'bg-slate-50 border-[#DCE3DC] text-[#29352E]'
              }`}
            />
            <span className="text-[#626D65] dark:text-[#A6B7AC]">/ {numPages}</span>
          </div>

          <button
            onClick={() => setCurrentPage(p => Math.min(numPages, p + 1))}
            disabled={currentPage >= numPages}
            className="p-1.5 rounded-lg border border-transparent hover:border-[#176B45] disabled:opacity-40 disabled:hover:border-transparent cursor-pointer transition-colors"
            title="الصفحة التالية"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1"></div>

          {/* Thumbnails Drawer Toggle */}
          <button
            onClick={() => setShowThumbnails(!showThumbnails)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer border ${
              showThumbnails
                ? 'bg-[#176B45] text-white border-[#176B45]'
                : theme === 'dark' ? 'border-[#24382D] hover:bg-[#132019]' : 'border-[#DCE3DC] hover:bg-slate-100'
            }`}
            title="فهرس الصفحات المصغرة"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">الفهرس (13)</span>
          </button>
        </div>

        {/* Center: In-Document Search */}
        <div className="flex items-center gap-1 relative min-w-[180px] max-w-[280px]">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 absolute top-1/2 -translate-y-1/2 start-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="بحث في النص (مثال: AFD-LEG)..."
              className={`w-full ps-8 pe-7 py-1 rounded-lg text-xs border outline-none font-medium transition-all ${
                theme === 'dark'
                  ? 'bg-[#132019] border-[#24382D] focus:border-[#176B45] text-white'
                  : 'bg-slate-50 border-[#DCE3DC] focus:border-[#176B45] text-[#29352E]'
              }`}
            />
            {isSearching && (
              <RefreshCw className="w-3 h-3 animate-spin absolute top-1/2 -translate-y-1/2 end-2 text-[#176B45]" />
            )}
          </div>
          <button
            onClick={handleSearch}
            className="px-2 py-1 rounded-lg text-xs font-bold bg-[#176B45] hover:bg-[#34835E] text-white shrink-0 cursor-pointer"
          >
            بحث
          </button>
        </div>

        {/* Right: Zoom, Rotate & Utilities */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => setScale(s => Math.max(0.6, s - 0.15))}
            className="p-1.5 rounded-lg border border-transparent hover:border-[#176B45] cursor-pointer"
            title="تصغير"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <span className="text-[11px] font-mono font-bold w-12 text-center text-[#626D65] dark:text-[#A6B7AC]">
            {Math.round(scale * 100)}%
          </span>

          <button
            onClick={() => setScale(s => Math.min(2.5, s + 0.15))}
            className="p-1.5 rounded-lg border border-transparent hover:border-[#176B45] cursor-pointer"
            title="تكبير"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            onClick={() => setRotation(r => (r + 90) % 360)}
            className="p-1.5 rounded-lg border border-transparent hover:border-[#176B45] cursor-pointer"
            title="تدوير 90 درجة"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          <button
            onClick={() => setScale(1.25)}
            className="p-1.5 rounded-lg border border-transparent hover:border-[#176B45] cursor-pointer"
            title="الحجم الافتراضي"
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          <div className="h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1"></div>

          <button
            onClick={handleDownloadPdf}
            className="p-1.5 rounded-lg border border-transparent hover:border-[#176B45] cursor-pointer text-[#176B45] dark:text-[#25A66A]"
            title="تنزيل الملف الأصلي (PDF سليم وقابل للفتح)"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            onClick={handlePrint}
            className="p-1.5 rounded-lg border border-transparent hover:border-[#176B45] cursor-pointer"
            title="طباعة"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. SECTION QUICK JUMP CHIPS (The 5 Archival Groups of Ofok Investments) */}
      <div className={`flex items-center gap-1.5 px-4 py-2 border-b overflow-x-auto scrollbar-none text-xs ${
        theme === 'dark' ? 'bg-[#080D0B] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
      }`}>
        <span className="text-[11px] font-bold text-[#626D65] dark:text-[#A6B7AC] shrink-0 flex items-center gap-1">
          <Bookmark className="w-3.5 h-3.5 text-[#B18A35]" />
          <span>المجموعات الأرشيفية (13 صفحة):</span>
        </span>

        {ARCHIVE_SECTIONS.map((sec) => {
          const Icon = sec.icon;
          const isActive = currentPage >= sec.page && (
            sec.id === 'AFD-LEG-001' ? currentPage <= 3 :
            sec.id === 'AFD-FIN-002' ? currentPage <= 6 :
            sec.id === 'AFD-ADM-003' ? currentPage <= 7 :
            sec.id === 'AFD-COR-004' ? currentPage <= 10 : currentPage <= 13
          );

          return (
            <button
              key={sec.id}
              onClick={() => setCurrentPage(sec.page)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all shrink-0 border cursor-pointer ${
                isActive
                  ? 'bg-[#176B45] text-white border-[#176B45] shadow-xs'
                  : theme === 'dark'
                    ? 'bg-[#101914] text-[#A6B7AC] hover:bg-[#17231C] border-[#24382D]'
                    : 'bg-white text-[#29352E] hover:bg-[#E5EEE7] border-[#DCE3DC]'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span>{sec.titleAr}</span>
              <span className="font-mono text-[10px] px-1 py-0.2 rounded bg-black/20 text-amber-200">
                {sec.pages}
              </span>
            </button>
          );
        })}
      </div>

      {/* 2.5 EDIT MODE ANNOTATION TOOLBAR */}
      {isEditMode && (
        <div className="flex items-center justify-between px-4 py-2 bg-[#B18A35]/10 border-b border-[#B18A35]/30 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#B18A35] flex items-center gap-1">
              <Stamp className="w-3.5 h-3.5" />
              <span>شريط أدوات تحرير ومصادقة الـ PDF:</span>
            </span>
            <span className="text-[11px] text-[#626D65] dark:text-[#A6B7AC]">
              (اختر أداة ثم انقر في أي مكان داخل الصفحة لإضافة الختم أو النص)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTool(activeTool === 'stamp' ? null : 'stamp')}
              className={`flex items-center gap-1 px-3 py-1 rounded-lg font-bold border transition-all cursor-pointer ${
                activeTool === 'stamp'
                  ? 'bg-[#176B45] text-white border-[#176B45]'
                  : 'bg-white dark:bg-[#132019] text-[#176B45] border-[#176B45]/40'
              }`}
            >
              <Stamp className="w-3.5 h-3.5" />
              <span>ختم الاعتماد الرقمي</span>
            </button>

            <button
              onClick={() => setActiveTool(activeTool === 'text' ? null : 'text')}
              className={`flex items-center gap-1 px-3 py-1 rounded-lg font-bold border transition-all cursor-pointer ${
                activeTool === 'text'
                  ? 'bg-[#B18A35] text-white border-[#B18A35]'
                  : 'bg-white dark:bg-[#132019] text-[#B18A35] border-[#B18A35]/40'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              <span>إضافة نص توضيحي</span>
            </button>

            <button
              onClick={() => setActiveTool(activeTool === 'highlight' ? null : 'highlight')}
              className={`flex items-center gap-1 px-3 py-1 rounded-lg font-bold border transition-all cursor-pointer ${
                activeTool === 'highlight'
                  ? 'bg-amber-500 text-slate-950 border-amber-500'
                  : 'bg-white dark:bg-[#132019] text-amber-500 border-amber-500/40'
              }`}
            >
              <Highlighter className="w-3.5 h-3.5" />
              <span>علامة تمييز</span>
            </button>
          </div>
        </div>
      )}

      {/* 3. MAIN CANVAS WORKSPACE & THUMBNAILS DRAWER */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Thumbnails Sidebar */}
        {showThumbnails && (
          <div className={`w-52 border-e overflow-y-auto p-3 space-y-3 shrink-0 ${
            theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
          }`}>
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-[#24382D]">
              <span className="text-xs font-bold text-[#29352E] dark:text-white">صفحات الأرشيف (13)</span>
              <span className="text-[10px] font-mono text-[#626D65]">13 Pages</span>
            </div>

            {Array.from({ length: numPages }, (_, i) => i + 1).map((pNum) => {
              const isMatch = searchMatches.includes(pNum);
              return (
                <div
                  key={pNum}
                  onClick={() => setCurrentPage(pNum)}
                  className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                    currentPage === pNum
                      ? 'bg-[#176B45]/20 border-[#176B45] text-[#176B45] dark:text-[#7de3c6]'
                      : isMatch
                        ? 'bg-amber-500/15 border-amber-500/50 text-amber-700 dark:text-amber-400'
                        : theme === 'dark' ? 'bg-[#132019] border-[#24382D] hover:bg-[#17231C]' : 'bg-white border-[#DCE3DC] hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md flex items-center justify-center font-mono text-xs font-bold bg-black/10">
                      {pNum}
                    </span>
                    <span className="text-xs font-medium">صفحة {pNum}</span>
                  </div>
                  {isMatch && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500 text-slate-950">
                      تطابق
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Canvas Display Viewport with Overlaid Text Layer for Arabic shaping & selection */}
        <div 
          ref={containerRef}
          onClick={handleCanvasClick}
          className={`flex-1 overflow-auto p-4 sm:p-8 flex items-center justify-center relative select-none ${
            isEditMode && activeTool ? 'cursor-crosshair' : 'cursor-default'
          }`}
        >
          {loading && (
            <div className="flex flex-col items-center justify-center space-y-3">
              <RefreshCw className="w-8 h-8 text-[#176B45] animate-spin" />
              <p className="text-xs font-bold text-[#626D65] dark:text-[#A6B7AC]">
                جاري تهيئة وتحميل وثائق الأرشيف بدقة عالية ودعم الخطوط العربية...
              </p>
            </div>
          )}

          {errorMessage && (
            <div className="p-6 rounded-2xl max-w-md text-center space-y-3 bg-rose-500/10 border border-rose-500/30 text-rose-500">
              <AlertCircle className="w-8 h-8 mx-auto" />
              <h4 className="font-bold text-sm">تعذر عرض ملف الـ PDF</h4>
              <p className="text-xs leading-relaxed opacity-90">{errorMessage}</p>
              <button
                onClick={loadPdf}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 transition-colors cursor-pointer"
              >
                إعادة المحاولة
              </button>
            </div>
          )}

          {!loading && !errorMessage && (
            <div className="relative shadow-2xl rounded-lg overflow-hidden border border-slate-300 dark:border-slate-800 bg-white">
              <canvas ref={canvasRef} className="block max-w-full" />
              
              {/* PDF.js Text Layer for selectable, searchable Arabic text and proper RTL alignment */}
              <div 
                ref={textLayerRef} 
                className="textLayer absolute inset-0 pointer-events-auto select-text overflow-hidden opacity-85" 
                style={{ direction: 'rtl' }}
              />

              {/* Annotation Overlay Layer (Rendered on top of active page) */}
              {annotations
                .filter(a => a.pageNumber === currentPage)
                .map((anno) => (
                  <div
                    key={anno.id}
                    style={{ left: `${anno.xPercent}%`, top: `${anno.yPercent}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group pointer-events-auto z-30"
                  >
                    {anno.type === 'stamp' && (
                      <div className="px-3 py-1.5 rounded-lg border-2 border-[#176B45] bg-[#E5EEE7]/95 text-[#176B45] font-black text-xs font-mono shadow-lg flex items-center gap-1.5 animate-in zoom-in-95">
                        <Stamp className="w-4 h-4" />
                        <span>{anno.text}</span>
                        {isEditMode && (
                          <button
                            onClick={(e) => removeAnnotation(anno.id, e)}
                            className="ms-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}

                    {anno.type === 'text' && (
                      <div className="px-3 py-1 rounded-md border border-[#B18A35] bg-[#F1E8D5]/95 text-[#29352E] font-bold text-xs shadow-md flex items-center gap-1.5">
                        <Type className="w-3.5 h-3.5 text-[#B18A35]" />
                        <span>{anno.text}</span>
                        {isEditMode && (
                          <button
                            onClick={(e) => removeAnnotation(anno.id, e)}
                            className="ms-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}

                    {anno.type === 'highlight' && (
                      <div className="px-2 py-0.5 rounded bg-amber-300/80 text-slate-950 font-bold text-[11px] shadow-sm flex items-center gap-1">
                        <Highlighter className="w-3 h-3 text-amber-800" />
                        <span>{anno.text}</span>
                        {isEditMode && (
                          <button
                            onClick={(e) => removeAnnotation(anno.id, e)}
                            className="ms-1 text-rose-600 hover:text-rose-800 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      {/* 4. BOTTOM FOOTER STATUS BAR */}
      <div className={`px-4 py-2 border-t flex flex-wrap items-center justify-between text-[11px] font-mono ${
        theme === 'dark' ? 'bg-[#0E1713] border-[#24382D] text-[#626D65]' : 'bg-[#F6F8F5] border-[#DCE3DC] text-[#626D65]'
      }`}>
        <div className="flex items-center gap-3">
          <span>الرمز الأرشيفي: <strong className="text-[#176B45] dark:text-[#25A66A]">{archivalCode}</strong></span>
          <span>•</span>
          <span>الصفحة الحالية: {currentPage} من أصل {numPages}</span>
          {searchMatches.length > 0 && (
            <>
              <span>•</span>
              <span className="text-[#B18A35] font-bold">تم العثور على {searchMatches.length} نتائج في الصفحات: {searchMatches.join(', ')}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span>محرك العرض: <strong className="text-slate-800 dark:text-slate-300">PDF.js Canvas + Text Layer (Arabic RTL Shaper)</strong></span>
          <span>•</span>
          <span className="text-emerald-700 dark:text-emerald-400 font-bold">دعم النص العربي والبحث ✓</span>
        </div>
      </div>

    </div>
  );
};
