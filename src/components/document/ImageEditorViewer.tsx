/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Maximize2, 
  Sliders, 
  Download, 
  Printer, 
  Image as ImageIcon,
  Stamp,
  Check
} from 'lucide-react';

interface ImageEditorViewerProps {
  imageUrl?: string;
  isEditMode: boolean;
  theme?: 'dark' | 'light';
  titleAr: string;
  referenceNumber: string;
  archivalCode: string;
  onImageChange?: (imageData: any) => void;
}

export const ImageEditorViewer: React.FC<ImageEditorViewerProps> = ({
  imageUrl = '/assets/aistudio/Arabic_Financial_Legal_Dashboard_ea3c1d7b.png',
  isEditMode,
  theme = 'dark',
  titleAr,
  referenceNumber,
  archivalCode,
  onImageChange,
}) => {
  const [zoom, setZoom] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [hasWatermark, setHasWatermark] = useState<boolean>(true);
  const [caption, setCaption] = useState<string>('صورة أرشيفية معتمدة ومطابقة لأصل السجل الورقي');

  const handleReset = () => {
    setZoom(100);
    setRotation(0);
    setBrightness(100);
    setContrast(100);
  };

  return (
    <div className={`flex flex-col h-full rounded-2xl border overflow-hidden ${
      theme === 'dark' ? 'bg-[#0A120E] border-[#24382D] text-[#A6B7AC]' : 'bg-[#F0F3F0] border-[#DCE3DC] text-[#29352E]'
    }`}>
      {/* Toolbar */}
      <div className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b ${
        theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
      }`}>
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#176B45]/20 text-[#176B45] dark:text-[#7de3c6] border border-[#176B45]/30 flex items-center gap-1">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>IMAGE VIEWER (JPG/PNG)</span>
          </span>
          <span className="text-xs font-bold text-[#29352E] dark:text-white truncate">
            {titleAr} ({archivalCode})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom(z => Math.max(40, z - 20))}
            className="p-1.5 rounded-lg border border-transparent hover:border-[#176B45] cursor-pointer"
            title="تصغير"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono font-bold w-12 text-center">{zoom}%</span>
          <button
            onClick={() => setZoom(z => Math.min(300, z + 20))}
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
            onClick={handleReset}
            className="p-1.5 rounded-lg border border-transparent hover:border-[#176B45] cursor-pointer"
            title="إعادة ضبط"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Edit Mode Sliders Drawer */}
      {isEditMode && (
        <div className={`p-3 border-b flex flex-wrap items-center gap-6 text-xs ${
          theme === 'dark' ? 'bg-[#101914] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
        }`}>
          <div className="flex items-center gap-2">
            <Sliders className="w-3.5 h-3.5 text-[#B18A35]" />
            <span className="font-bold text-[#B18A35]">السطوع:</span>
            <input
              type="range"
              min="50"
              max="150"
              value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
              className="w-24 accent-[#176B45]"
            />
            <span className="font-mono text-[11px]">{brightness}%</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-bold text-[#B18A35]">التباين:</span>
            <input
              type="range"
              min="50"
              max="150"
              value={contrast}
              onChange={(e) => setContrast(Number(e.target.value))}
              className="w-24 accent-[#176B45]"
            />
            <span className="font-mono text-[11px]">{contrast}%</span>
          </div>

          <label className="flex items-center gap-2 cursor-pointer font-bold">
            <input
              type="checkbox"
              checked={hasWatermark}
              onChange={(e) => setHasWatermark(e.target.checked)}
              className="accent-[#176B45]"
            />
            <span>ختم العلامة المائية الرقمية</span>
          </label>
        </div>
      )}

      {/* Main Image Canvas Viewport */}
      <div className="flex-1 overflow-auto p-8 flex items-center justify-center relative">
        <div 
          className="relative transition-transform duration-200 shadow-2xl rounded-xl overflow-hidden border border-slate-300 dark:border-slate-800"
          style={{
            transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
            filter: `brightness(${brightness}%) contrast(${contrast}%)`,
          }}
        >
          <img
            src={imageUrl}
            alt={titleAr}
            className="max-h-[65vh] object-contain rounded-lg"
          />

          {hasWatermark && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="border-4 border-[#176B45]/50 px-8 py-3 rounded-2xl rotate-[-25deg] bg-white/20 backdrop-blur-xs text-[#176B45] font-black text-xl tracking-widest shadow-2xl">
                FINARCH CERTIFIED ARCHIVE ✓
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Caption Bar */}
      <div className={`p-2.5 border-t text-xs flex items-center justify-between ${
        theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
      }`}>
        {isEditMode ? (
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="flex-1 bg-transparent border-b border-[#176B45] outline-none text-xs"
            placeholder="أدخل وصف الصورة..."
          />
        ) : (
          <span className="text-[#626D65] dark:text-[#A6B7AC]">{caption}</span>
        )}
        <span className="text-[10px] font-mono font-bold text-[#176B45]">دقة أصلية 100%</span>
      </div>
    </div>
  );
};
