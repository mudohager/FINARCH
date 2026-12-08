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
  Layers,
} from 'lucide-react';

if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
}

interface PdfCanvasViewerProps {
  url?: string;
  fileName?: string;
  initialPage?: number;
  theme?: 'dark' | 'light';
  documentTitle?: string;
  archivalCode?: string;
  onDownload?: () => void;
}

export const PdfCanvasViewer: React.FC<PdfCanvasViewerProps> = ({
  url,
  fileName,
  initialPage = 1,
  theme = 'dark',
  archivalCode = '',
  onDownload,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textLayerRef = useRef<HTMLDivElement | null>(null);
  const renderTaskRef = useRef<any>(null);

  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState<number>(initialPage);
  const [numPages, setNumPages] = useState<number>(0);
  const [scale, setScale] = useState<number>(1.2);
  const [rotation, setRotation] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [useIframeFallback, setUseIframeFallback] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchMatches, setSearchMatches] = useState<number[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [showThumbnails, setShowThumbnails] = useState<boolean>(false);

  const loadPdf = useCallback(async () => {
    if (!url) {
      setPdfDoc(null);
      setNumPages(0);
      setErrorMessage('لا يوجد ملف PDF مرفق لهذه الوثيقة / No PDF file attached');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setUseIframeFallback(false);

    try {
      const loadingTask = pdfjsLib.getDocument({
        url,
        cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/cmaps/',
        cMapPacked: true,
        standardFontDataUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/standard_fonts/',
      });
      const loadedDoc = await loadingTask.promise;
      setPdfDoc(loadedDoc);
      setNumPages(loadedDoc.numPages);
      setCurrentPage(Math.min(Math.max(1, initialPage), loadedDoc.numPages));
      setLoading(false);
    } catch (err: any) {
      console.warn('PDF.js canvas load failed, switching to native browser PDF frame:', err);
      setUseIframeFallback(true);
      setLoading(false);
    }
  }, [url, initialPage]);

  useEffect(() => {
    loadPdf();
  }, [loadPdf]);

  const renderPage = useCallback(async () => {
    if (!pdfDoc || !canvasRef.current || useIframeFallback) return;

    if (renderTaskRef.current) {
      renderTaskRef.current.cancel();
      renderTaskRef.current = null;
    }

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

      const task = page.render({ canvasContext: ctx, viewport });
      renderTaskRef.current = task;
      await task.promise;

      if (textLayerRef.current) {
        const textLayerDiv = textLayerRef.current;
        textLayerDiv.innerHTML = '';
        textLayerDiv.style.width = `${viewport.width}px`;
        textLayerDiv.style.height = `${viewport.height}px`;
        try {
          const textContent = await page.getTextContent();
          await (pdfjsLib as any).renderTextLayer({
            textContentSource: textContent,
            container: textLayerDiv,
            viewport,
            textDivs: [],
          }).promise;
        } catch {
          // Optional text layer
        }
      }
    } catch (err: any) {
      if (err?.name !== 'RenderingCancelledException') {
        console.error('PDF page render error:', err);
      }
    }
  }, [pdfDoc, currentPage, scale, rotation, useIframeFallback]);

  useEffect(() => {
    renderPage();
  }, [renderPage]);

  const handleSearch = async () => {
    if (!pdfDoc || !searchQuery.trim()) {
      setSearchMatches([]);
      return;
    }

    setIsSearching(true);
    const matches: number[] = [];
    const q = searchQuery.trim().toLowerCase();

    try {
      for (let i = 1; i <= pdfDoc.numPages; i++) {
        const page = await pdfDoc.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(' ').toLowerCase();
        if (pageText.includes(q)) {
          matches.push(i);
        }
      }
      setSearchMatches(matches);
      if (matches.length > 0) setCurrentPage(matches[0]);
    } catch {
      // Ignore search failure
    } finally {
      setIsSearching(false);
    }
  };

  const handleDownloadPdf = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!url) return;
    onDownload?.();
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName || `${archivalCode || 'document'}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName || 'document.pdf';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div
      className={`flex flex-col h-full rounded-2xl border overflow-hidden ${
        theme === 'dark' ? 'bg-[#0A120E] border-[#24382D] text-[#A6B7AC]' : 'bg-[#F0F3F0] border-[#DCE3DC] text-[#29352E]'
      }`}
    >
      {/* Top Toolbar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b ${
          theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
        }`}
      >
        <div className="flex items-center gap-1.5">
          {!useIframeFallback && numPages > 0 && (
            <>
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                className="p-1.5 rounded-lg hover:bg-[#176B45]/20 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono font-bold">
                {currentPage} / {numPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
                disabled={currentPage >= numPages}
                className="p-1.5 rounded-lg hover:bg-[#176B45]/20 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowThumbnails((s) => !s)}
                className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  showThumbnails
                    ? 'bg-[#176B45] text-white border-[#176B45]'
                    : theme === 'dark'
                      ? 'border-[#24382D] hover:bg-[#132019]'
                      : 'border-[#DCE3DC] hover:bg-slate-100'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>({numPages})</span>
              </button>
            </>
          )}
        </div>

        {!useIframeFallback && numPages > 0 && (
          <div className="flex items-center gap-1 max-w-[240px] flex-1">
            <div className="relative w-full">
              <Search className="w-3.5 h-3.5 absolute top-1/2 -translate-y-1/2 start-2.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="بحث داخل الملف..."
                className={`w-full ps-8 pe-6 py-1 rounded-lg text-xs border outline-none ${
                  theme === 'dark' ? 'bg-[#132019] border-[#24382D] text-white' : 'bg-slate-50 border-[#DCE3DC] text-[#29352E]'
                }`}
              />
              {isSearching && (
                <RefreshCw className="w-3 h-3 animate-spin absolute top-1/2 -translate-y-1/2 end-2 text-[#176B45]" />
              )}
            </div>
            <button
              onClick={handleSearch}
              className="px-2 py-1 rounded-lg text-xs font-bold bg-[#176B45] text-white cursor-pointer"
            >
              بحث
            </button>
          </div>
        )}

        <div className="flex items-center gap-1">
          {!useIframeFallback && (
            <>
              <button
                onClick={() => setScale((s) => Math.max(0.6, s - 0.15))}
                className="p-1.5 rounded-lg hover:bg-[#176B45]/20 cursor-pointer"
                title="تصغير"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-[11px] font-mono font-bold w-10 text-center">{Math.round(scale * 100)}%</span>
              <button
                onClick={() => setScale((s) => Math.min(2.5, s + 0.15))}
                className="p-1.5 rounded-lg hover:bg-[#176B45]/20 cursor-pointer"
                title="تكبير"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => setRotation((r) => (r + 90) % 360)}
                className="p-1.5 rounded-lg hover:bg-[#176B45]/20 cursor-pointer"
                title="تدوير"
              >
                <RotateCw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setScale(1.2)}
                className="p-1.5 rounded-lg hover:bg-[#176B45]/20 cursor-pointer"
                title="إعادة ضبط"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </>
          )}
          {url && (
            <button
              onClick={handleDownloadPdf}
              className="p-1.5 rounded-lg text-[#176B45] dark:text-[#25A66A] hover:bg-[#176B45]/20 cursor-pointer"
              title="تنزيل الملف"
            >
              <Download className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => window.print()}
            className="p-1.5 rounded-lg hover:bg-[#176B45]/20 cursor-pointer"
            title="طباعة"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden relative">
        {showThumbnails && !useIframeFallback && numPages > 0 && (
          <div
            className={`w-44 border-e overflow-y-auto p-2.5 space-y-2 shrink-0 ${
              theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
            }`}
          >
            {Array.from({ length: numPages }, (_, i) => i + 1).map((pNum) => (
              <button
                key={pNum}
                onClick={() => setCurrentPage(pNum)}
                className={`w-full p-2 rounded-lg border text-xs flex items-center justify-between cursor-pointer ${
                  currentPage === pNum
                    ? 'bg-[#176B45]/20 border-[#176B45] text-[#25A66A] font-bold'
                    : searchMatches.includes(pNum)
                      ? 'bg-amber-500/15 border-amber-500/40'
                      : theme === 'dark'
                        ? 'bg-[#132019] border-[#24382D]'
                        : 'bg-white border-[#DCE3DC]'
                }`}
              >
                <span>صفحة {pNum}</span>
                {searchMatches.includes(pNum) && <span className="text-[10px] text-amber-400">★</span>}
              </button>
            ))}
          </div>
        )}

        <div className="flex-1 overflow-auto p-4 flex items-center justify-center">
          {loading && (
            <div className="flex flex-col items-center gap-3">
              <RefreshCw className="w-7 h-7 text-[#176B45] animate-spin" />
              <p className="text-xs font-bold">جارٍ تحميل ملف PDF...</p>
            </div>
          )}

          {errorMessage && !loading && (
            <div className="p-6 rounded-2xl max-w-md text-center space-y-3 bg-rose-500/10 border border-rose-500/30 text-rose-400">
              <AlertCircle className="w-8 h-8 mx-auto" />
              <p className="text-xs leading-relaxed">{errorMessage}</p>
            </div>
          )}

          {!loading && !errorMessage && useIframeFallback && url && (
            <object data={url} type="application/pdf" className="w-full h-full min-h-[420px] rounded-xl border border-[#24382D]">
              <iframe src={url} title={fileName || 'PDF Preview'} className="w-full h-full min-h-[420px] rounded-xl" />
            </object>
          )}

          {!loading && !errorMessage && !useIframeFallback && pdfDoc && (
            <div className="relative shadow-2xl rounded-lg overflow-hidden border border-slate-300 dark:border-slate-800 bg-white">
              <canvas ref={canvasRef} className="block max-w-full" />
              <div
                ref={textLayerRef}
                className="textLayer absolute inset-0 pointer-events-auto select-text overflow-hidden opacity-85"
              />
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div
        className={`px-4 py-1.5 border-t flex items-center justify-between text-[11px] font-mono ${
          theme === 'dark' ? 'bg-[#0E1713] border-[#24382D] text-[#626D65]' : 'bg-[#F6F8F5] border-[#DCE3DC] text-[#626D65]'
        }`}
      >
        <span>{archivalCode || fileName || 'PDF'}</span>
        <span>{numPages > 0 ? `${currentPage} / ${numPages}` : 'PDF'}</span>
      </div>
    </div>
  );
};
