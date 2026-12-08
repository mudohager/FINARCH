/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FileSpreadsheet, Download, AlertCircle } from 'lucide-react';
import { ParsedSheet } from '../../types';

interface XlsxEditorViewerProps {
  sheets?: ParsedSheet[];
  downloadUrl?: string;
  fileName?: string;
  theme?: 'dark' | 'light';
  titleAr: string;
  archivalCode: string;
  onDownload?: () => void;
}

export const XlsxEditorViewer: React.FC<XlsxEditorViewerProps> = ({
  sheets = [],
  downloadUrl,
  fileName,
  theme = 'dark',
  titleAr,
  archivalCode,
  onDownload,
}) => {
  const [activeSheet, setActiveSheet] = useState<number>(0);
  const currentSheet = sheets[activeSheet];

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
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>XLSX</span>
          </span>
          <span className="font-bold text-[#29352E] dark:text-white truncate">
            {fileName || titleAr} {archivalCode ? `(${archivalCode})` : ''}
          </span>
        </div>

        {downloadUrl && (
          <a
            href={downloadUrl}
            download={fileName || 'spreadsheet.xlsx'}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onDownload?.()}
            className="p-1.5 rounded-lg text-[#176B45] dark:text-[#25A66A] hover:bg-[#176B45]/20"
            title="تنزيل الملف"
          >
            <Download className="w-4 h-4" />
          </a>
        )}
      </div>

      <div className="flex-1 overflow-auto p-4">
        {!currentSheet || currentSheet.rows.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center text-[#626D65] dark:text-[#A6B7AC]">
            <AlertCircle className="w-8 h-8 mb-2 opacity-70" />
            <p className="text-xs">لا توجد بيانات جدولية مستخرجة للعرض. يمكنك تنزيل ملف Excel الأصلي.</p>
          </div>
        ) : (
          <div
            className={`border rounded-xl overflow-auto shadow-md ${
              theme === 'dark' ? 'border-[#24382D] bg-[#0A120E]' : 'border-[#DCE3DC] bg-white'
            }`}
          >
            <table className="w-full text-xs text-start border-collapse">
              <tbody>
                {currentSheet.rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className={
                      rIdx === 0
                        ? theme === 'dark'
                          ? 'bg-[#132019] text-[#7de3c6] font-bold'
                          : 'bg-[#E5EEE7] text-[#176B45] font-bold'
                        : theme === 'dark'
                          ? 'hover:bg-[#132019]/50'
                          : 'hover:bg-slate-50'
                    }
                  >
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="p-2 border border-[#24382D]/30 whitespace-pre-wrap">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {sheets.length > 0 && (
        <div
          className={`flex items-center gap-1 px-4 py-2 border-t overflow-x-auto text-xs ${
            theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
          }`}
        >
          {sheets.map((s, idx) => (
            <button
              key={s.name + idx}
              onClick={() => setActiveSheet(idx)}
              className={`px-3 py-1 rounded-lg text-xs font-bold shrink-0 border cursor-pointer ${
                activeSheet === idx
                  ? 'bg-[#176B45] text-white border-[#176B45]'
                  : theme === 'dark'
                    ? 'bg-[#132019] text-[#A6B7AC] border-[#24382D]'
                    : 'bg-white text-[#29352E] border-[#DCE3DC]'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
