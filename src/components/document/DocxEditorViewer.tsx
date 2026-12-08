/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import DOMPurify from 'dompurify';
import { FileText, Download, Printer, AlertCircle } from 'lucide-react';

interface DocxEditorViewerProps {
  htmlContent?: string;
  plainText?: string;
  downloadUrl?: string;
  fileName?: string;
  theme?: 'dark' | 'light';
  titleAr: string;
  archivalCode: string;
  onDownload?: () => void;
}

export const DocxEditorViewer: React.FC<DocxEditorViewerProps> = ({
  htmlContent,
  plainText,
  downloadUrl,
  fileName,
  theme = 'dark',
  titleAr,
  archivalCode,
  onDownload,
}) => {
  const sanitized = htmlContent
    ? DOMPurify.sanitize(htmlContent, {
        ALLOWED_TAGS: [
          'p', 'br', 'strong', 'b', 'em', 'i', 'u', 'h1', 'h2', 'h3', 'h4',
          'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'blockquote',
        ],
        ALLOWED_ATTR: [],
      })
    : '';

  return (
    <div
      className={`flex flex-col h-full rounded-2xl border overflow-hidden ${
        theme === 'dark' ? 'bg-[#0A120E] border-[#24382D] text-[#A6B7AC]' : 'bg-[#F0F3F0] border-[#DCE3DC] text-[#29352E]'
      }`}
    >
      <div
        className={`flex items-center justify-between px-4 py-2 border-b text-xs ${
          theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#176B45]/20 text-[#176B45] dark:text-[#7de3c6] border border-[#176B45]/30 flex items-center gap-1 shrink-0">
            <FileText className="w-3.5 h-3.5" />
            <span>DOCX</span>
          </span>
          <span className="font-bold text-[#29352E] dark:text-white truncate">
            {fileName || titleAr} {archivalCode ? `(${archivalCode})` : ''}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {downloadUrl && (
            <a
              href={downloadUrl}
              download={fileName || 'document.docx'}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onDownload?.()}
              className="p-1.5 rounded-lg text-[#176B45] dark:text-[#25A66A] hover:bg-[#176B45]/20"
              title="تنزيل الملف"
            >
              <Download className="w-4 h-4" />
            </a>
          )}
          <button onClick={() => window.print()} className="p-1.5 rounded-lg hover:bg-[#176B45]/20 cursor-pointer" title="طباعة">
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center">
        <div
          className={`w-full max-w-4xl p-6 sm:p-10 rounded-xl shadow-xl border ${
            theme === 'dark' ? 'bg-[#0D1511] border-[#24382D] text-slate-100' : 'bg-white border-[#DCE3DC] text-[#29352E]'
          }`}
        >
          {sanitized ? (
            <div
              dangerouslySetInnerHTML={{ __html: sanitized }}
              className="leading-relaxed prose prose-sm dark:prose-invert max-w-none"
            />
          ) : plainText ? (
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{plainText}</pre>
          ) : (
            <div className="py-12 text-center space-y-2 text-[#626D65] dark:text-[#A6B7AC]">
              <AlertCircle className="w-7 h-7 mx-auto opacity-70" />
              <p className="text-xs">لم يتم استخراج معاينة HTML لهذا الملف. يمكنك تنزيل ملف DOCX الأصلي أعلاه.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
