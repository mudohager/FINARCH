/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ZoomIn, ZoomOut, RotateCw, Maximize2, Image as ImageIcon, AlertCircle, Download } from 'lucide-react';

interface ImageEditorViewerProps {
  imageUrl?: string;
  fileName?: string;
  theme?: 'dark' | 'light';
  titleAr: string;
  archivalCode: string;
  onDownload?: () => void;
}

export const ImageEditorViewer: React.FC<ImageEditorViewerProps> = ({
  imageUrl,
  fileName,
  theme = 'dark',
  titleAr,
  archivalCode,
  onDownload,
}) => {
  const [zoom, setZoom] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);

  if (!imageUrl) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center text-rose-400">
        <AlertCircle className="w-8 h-8 mb-2" />
        <p className="text-xs font-bold">لا توجد صورة مرفقة لهذه الوثيقة / No image URL available.</p>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col h-full rounded-2xl border overflow-hidden ${
        theme === 'dark' ? 'bg-[#0A120E] border-[#24382D] text-[#A6B7AC]' : 'bg-[#F0F3F0] border-[#DCE3DC] text-[#29352E]'
      }`}
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b ${
          theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#176B45]/20 text-[#176B45] dark:text-[#7de3c6] border border-[#176B45]/30 flex items-center gap-1 shrink-0">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>IMAGE</span>
          </span>
          <span className="text-xs font-bold text-[#29352E] dark:text-white truncate">
            {fileName || titleAr} {archivalCode ? `(${archivalCode})` : ''}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button onClick={() => setZoom((z) => Math.max(40, z - 20))} className="p-1.5 rounded-lg hover:bg-[#176B45]/20 cursor-pointer">
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono font-bold w-11 text-center">{zoom}%</span>
          <button onClick={() => setZoom((z) => Math.min(300, z + 20))} className="p-1.5 rounded-lg hover:bg-[#176B45]/20 cursor-pointer">
            <ZoomIn className="w-4 h-4" />
          </button>
          <button onClick={() => setRotation((r) => (r + 90) % 360)} className="p-1.5 rounded-lg hover:bg-[#176B45]/20 cursor-pointer">
            <RotateCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setZoom(100);
              setRotation(0);
            }}
            className="p-1.5 rounded-lg hover:bg-[#176B45]/20 cursor-pointer"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <a
            href={imageUrl}
            download={fileName || 'image'}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onDownload?.()}
            className="p-1.5 rounded-lg text-[#176B45] dark:text-[#25A66A] hover:bg-[#176B45]/20"
            title="تنزيل"
          >
            <Download className="w-4 h-4" />
          </a>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 flex items-center justify-center">
        <div
          className="transition-transform duration-200 shadow-2xl rounded-xl overflow-hidden border border-slate-300 dark:border-slate-800"
          style={{ transform: `scale(${zoom / 100}) rotate(${rotation}deg)` }}
        >
          <img src={imageUrl} alt={titleAr || fileName || 'Document'} className="max-h-[65vh] object-contain rounded-lg" />
        </div>
      </div>
    </div>
  );
};
