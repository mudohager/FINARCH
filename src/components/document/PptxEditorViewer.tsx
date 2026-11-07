/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Presentation, 
  ChevronRight, 
  ChevronLeft, 
  Plus, 
  Trash2, 
  Play, 
  Sparkles, 
  Layers, 
  MessageSquare,
  BarChart3
} from 'lucide-react';

interface Slide {
  id: string;
  title: string;
  subtitle: string;
  bullets: string[];
  notes: string;
  metric?: { label: string; value: string };
}

interface PptxEditorViewerProps {
  initialSlides?: Slide[];
  isEditMode: boolean;
  theme?: 'dark' | 'light';
  titleAr: string;
  referenceNumber: string;
  onSlidesChange?: (newSlides: Slide[]) => void;
}

export const PptxEditorViewer: React.FC<PptxEditorViewerProps> = ({
  initialSlides,
  isEditMode,
  theme = 'dark',
  titleAr,
  referenceNumber,
  onSlidesChange,
}) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);
  const [slides, setSlides] = useState<Slide[]>(
    initialSlides || [
      {
        id: 's1',
        title: 'عرض استراتيجي: الأرشيف المالي والقانوني 2025',
        subtitle: 'شركة أفق للاستثمار والتنمية — مجلس الإدارة',
        bullets: [
          'استعراض خطة التوسع الاستثماري في منطقة القاهرة الجديدة برأس مال 50 مليون ج.م.',
          'حصر وتأمين كافة العقود والاتفاقيات الاستثمارية (AFD-LEG-001).',
          'مؤشرات الأداء المالي والربحية السنوية المحققة (AFD-FIN-002).',
        ],
        notes: 'الافتتاحية مخصصة لرئيس مجلس الإدارة والمدير العام لتقديم ملخص النتائج.',
        metric: { label: 'حجم المحفظة الاستثمارية', value: '28.5M EGP' },
      },
      {
        id: 's2',
        title: 'عقود الشراكة والتوريد المعتمدة (AFD-LEG-001)',
        subtitle: 'موقف التنفيذ الزمني والمالي للعقود الأربعة',
        bullets: [
          'عقد النخبة للتطوير العقاري (12,000,000 ج.م) — سارٍ حتى يناير 2028.',
          'عقد المستقبل للتوريدات الصناعية (3,500,000 ج.م) — مرحلة الفحص والاستلام.',
          'عقد الريادة لإدارة وتشغيل المجمع (5,000,000 ج.م) — 5 سنوات تشغيلية.',
          'عقد التمويل المتقدم (8,000,000 ج.م) — دعم توسعات مشروعات الشركة.',
        ],
        notes: 'التأكيد على الالتزام ببنود السرية وعدم التنازل إلا بموافقة كتابية صريحة.',
        metric: { label: 'إجمالي قيمة العقود', value: '28.5M EGP' },
      },
      {
        id: 's3',
        title: 'النتائج المالية ومعدلات الربحية (AFD-FIN-002)',
        subtitle: 'مقارنة الأداء المالي الفعلي بالمستهدف لعام 2025',
        bullets: [
          'إجمالي الإيرادات الاستثمارية المحققة: 32,000,000 جنيه مصري.',
          'إجمالي المصروفات التشغيلية والإدارية: 23,000,000 جنيه مصري.',
          'صافي الربح المدقق: 9,000,000 جنيه مصري بهامش ربح 28.1%.',
          'توصية الإدارة المالية: إعادة استثمار جزء من الأرباح في المشروعات القائمة.',
        ],
        notes: 'تم اعتماد التقرير المالي السنوي ومطابقته بواسطة مراقب الحسابات الخارجي.',
        metric: { label: 'صافي الربح السنوي', value: '9,000,000 EGP' },
      },
    ]
  );

  const activeSlide = slides[currentSlideIndex] || slides[0];

  const updateActiveSlide = (updates: Partial<Slide>) => {
    const updated = [...slides];
    updated[currentSlideIndex] = { ...updated[currentSlideIndex], ...updates };
    setSlides(updated);
    if (onSlidesChange) onSlidesChange(updated);
  };

  const addSlide = () => {
    const newSlide: Slide = {
      id: `s_${Date.now()}`,
      title: 'شريحة عرض جديدة',
      subtitle: 'أدخل العنوان الفرعي هنا',
      bullets: ['النقطة الأولى في الشريحة', 'النقطة الثانية في الشريحة'],
      notes: 'ملاحظات المحاضر...',
    };
    const updated = [...slides, newSlide];
    setSlides(updated);
    setCurrentSlideIndex(updated.length - 1);
    if (onSlidesChange) onSlidesChange(updated);
  };

  const deleteCurrentSlide = () => {
    if (slides.length <= 1) return;
    const updated = slides.filter((_, idx) => idx !== currentSlideIndex);
    setSlides(updated);
    setCurrentSlideIndex(Math.max(0, currentSlideIndex - 1));
    if (onSlidesChange) onSlidesChange(updated);
  };

  return (
    <div className={`flex flex-col h-full rounded-2xl border overflow-hidden ${
      theme === 'dark' ? 'bg-[#0A120E] border-[#24382D] text-[#A6B7AC]' : 'bg-[#F0F3F0] border-[#DCE3DC] text-[#29352E]'
    }`}>
      {/* Header Controls */}
      <div className={`flex items-center justify-between px-4 py-2.5 border-b ${
        theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
      }`}>
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#B18A35]/20 text-[#B18A35] dark:text-[#D4AF37] border border-[#B18A35]/30 flex items-center gap-1">
            <Presentation className="w-3.5 h-3.5" />
            <span>POWERPOINT (PPTX)</span>
          </span>
          <span className="text-xs font-bold text-[#29352E] dark:text-white truncate">
            {titleAr} • الشريحة {currentSlideIndex + 1} من {slides.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentSlideIndex(i => Math.max(0, i - 1))}
            disabled={currentSlideIndex <= 0}
            className="p-1.5 rounded-lg border border-transparent hover:border-[#176B45] disabled:opacity-30 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono font-bold">{currentSlideIndex + 1} / {slides.length}</span>
          <button
            onClick={() => setCurrentSlideIndex(i => Math.min(slides.length - 1, i + 1))}
            disabled={currentSlideIndex >= slides.length - 1}
            className="p-1.5 rounded-lg border border-transparent hover:border-[#176B45] disabled:opacity-30 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {isEditMode && (
            <>
              <div className="h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1"></div>
              <button
                onClick={addSlide}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#176B45] text-white hover:bg-[#34835E] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة شريحة</span>
              </button>
              {slides.length > 1 && (
                <button
                  onClick={deleteCurrentSlide}
                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                  title="حذف الشريحة"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Main Slide Deck Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Slide Thumbnails Drawer */}
        <div className={`w-48 border-e p-3 space-y-2 overflow-y-auto shrink-0 ${
          theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
        }`}>
          <span className="text-[11px] font-bold text-[#626D65] block mb-2">شرائح العرض ({slides.length}):</span>
          {slides.map((s, idx) => (
            <div
              key={s.id}
              onClick={() => setCurrentSlideIndex(idx)}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                currentSlideIndex === idx
                  ? 'bg-[#176B45]/20 border-[#176B45] shadow-xs text-[#176B45] dark:text-[#7de3c6]'
                  : theme === 'dark' ? 'bg-[#132019] border-[#24382D] hover:bg-[#17231C]' : 'bg-white border-[#DCE3DC] hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-mono font-bold">#{idx + 1}</span>
                <Presentation className="w-3 h-3 text-[#B18A35]" />
              </div>
              <p className="text-[11px] font-bold truncate">{s.title}</p>
            </div>
          ))}
        </div>

        {/* Current Active Slide Stage */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex flex-col items-center justify-center">
          <div className={`w-full max-w-3xl aspect-[16/9] rounded-2xl shadow-2xl p-8 border flex flex-col justify-between relative overflow-hidden transition-all ${
            theme === 'dark'
              ? 'bg-gradient-to-br from-[#0D1612] via-[#101F18] to-[#152820] border-[#24382D]'
              : 'bg-gradient-to-br from-white via-[#F8FAF8] to-[#E5EEE7] border-[#DCE3DC]'
          }`}>
            <div className="absolute top-0 end-0 w-64 h-64 bg-[#176B45]/10 rounded-full blur-2xl pointer-events-none"></div>

            {/* Slide Header */}
            <div className="relative z-10 space-y-1">
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#B18A35]/20 text-[#B18A35] dark:text-[#D4AF37] border border-[#B18A35]/30">
                FINARCH EXECUTIVE DECK
              </span>
              {isEditMode ? (
                <div className="space-y-2 mt-2">
                  <input
                    type="text"
                    value={activeSlide.title}
                    onChange={(e) => updateActiveSlide({ title: e.target.value })}
                    className="w-full text-xl sm:text-2xl font-black bg-transparent border-b border-[#176B45] outline-none text-[#29352E] dark:text-white"
                  />
                  <input
                    type="text"
                    value={activeSlide.subtitle}
                    onChange={(e) => updateActiveSlide({ subtitle: e.target.value })}
                    className="w-full text-xs font-semibold bg-transparent border-b border-slate-300 dark:border-slate-700 outline-none text-[#626D65] dark:text-[#A6B7AC]"
                  />
                </div>
              ) : (
                <>
                  <h2 className="text-xl sm:text-2xl font-black text-[#29352E] dark:text-white mt-1 leading-tight">
                    {activeSlide.title}
                  </h2>
                  <p className="text-xs font-semibold text-[#176B45] dark:text-[#D4AF37]">
                    {activeSlide.subtitle}
                  </p>
                </>
              )}
            </div>

            {/* Slide Bullets & KPI Card */}
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 my-auto">
              <div className="md:col-span-2 space-y-2.5">
                {activeSlide.bullets.map((bullet, bIdx) => (
                  <div key={bIdx} className="flex items-start gap-2.5 text-xs sm:text-sm font-medium leading-relaxed">
                    <span className="w-2 h-2 rounded-full bg-[#176B45] mt-2 shrink-0"></span>
                    {isEditMode ? (
                      <input
                        type="text"
                        value={bullet}
                        onChange={(e) => {
                          const updatedBullets = [...activeSlide.bullets];
                          updatedBullets[bIdx] = e.target.value;
                          updateActiveSlide({ bullets: updatedBullets });
                        }}
                        className="flex-1 bg-transparent border-b border-slate-300 dark:border-slate-700 outline-none"
                      />
                    ) : (
                      <span className="text-[#29352E] dark:text-slate-100">{bullet}</span>
                    )}
                  </div>
                ))}
              </div>

              {activeSlide.metric && (
                <div className="p-4 rounded-xl border border-[#B18A35]/30 bg-[#F1E8D5]/20 dark:bg-[#0E1713] flex flex-col justify-center text-center shadow-xs">
                  <span className="text-[11px] font-bold text-[#626D65] dark:text-[#A6B7AC] mb-1">
                    {activeSlide.metric.label}
                  </span>
                  <span className="text-2xl font-black font-mono text-[#176B45] dark:text-[#D4AF37]">
                    {activeSlide.metric.value}
                  </span>
                </div>
              )}
            </div>

            {/* Slide Footer */}
            <div className="relative z-10 flex items-center justify-between pt-3 border-t border-slate-200 dark:border-[#24382D] text-[10px] text-[#626D65] font-mono">
              <span>أفق للاستثمار والتنمية © 2025</span>
              <span>شريحة {currentSlideIndex + 1} / {slides.length}</span>
            </div>
          </div>

          {/* Presenter Speaker Notes Drawer */}
          <div className={`w-full max-w-3xl mt-4 p-3 rounded-xl border text-xs ${
            theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
          }`}>
            <div className="flex items-center gap-1.5 font-bold text-[#B18A35] mb-1">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>ملاحظات المحاضر (Speaker Notes):</span>
            </div>
            {isEditMode ? (
              <textarea
                value={activeSlide.notes}
                onChange={(e) => updateActiveSlide({ notes: e.target.value })}
                rows={2}
                className="w-full p-2 rounded border bg-transparent text-xs outline-none"
              />
            ) : (
              <p className="text-[#626D65] dark:text-[#A6B7AC] leading-relaxed">{activeSlide.notes}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
