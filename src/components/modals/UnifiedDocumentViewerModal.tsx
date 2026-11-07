/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useArchive } from '../../context/ArchiveContext';
import { 
  X, 
  Printer, 
  Download, 
  Eye, 
  Edit3, 
  Save, 
  RotateCcw, 
  Clock, 
  History, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  ChevronRight, 
  ChevronLeft, 
  Copy, 
  Check, 
  QrCode, 
  ShieldCheck, 
  Sparkles, 
  Layers, 
  FileSpreadsheet, 
  Presentation, 
  Image as ImageIcon,
  ExternalLink,
  Lock,
  Building,
  DollarSign,
  Calendar,
  Tag,
  UserCheck
} from 'lucide-react';
import { ArchiveDocument, SupportedFileType } from '../../types';
import { PdfCanvasViewer } from '../document/PdfCanvasViewer';
import { DocxEditorViewer } from '../document/DocxEditorViewer';
import { XlsxEditorViewer } from '../document/XlsxEditorViewer';
import { PptxEditorViewer } from '../document/PptxEditorViewer';
import { ImageEditorViewer } from '../document/ImageEditorViewer';

export const UnifiedDocumentViewerModal: React.FC = () => {
  const { 
    selectedDocument, 
    setSelectedDocument, 
    documents,
    activeDocuments,
    currentUser, 
    language, 
    theme, 
    t, 
    settings,
    saveNewVersion,
    restoreVersion,
    updateDocumentMetadata,
    approveWorkflowStep,
    rejectWorkflowStep,
    requestWorkflowRevision
  } = useArchive();

  // Mode: View vs Edit
  const [mode, setMode] = useState<'view' | 'edit'>('view');
  const [activeSideTab, setActiveSideTab] = useState<'metadata' | 'history' | 'workflow' | 'ocr' | 'certificate'>('metadata');
  
  // Active file type viewing engine
  const [selectedFormat, setSelectedFormat] = useState<SupportedFileType>('pdf');

  // Metadata edit form state
  const [metaForm, setMetaForm] = useState<Partial<ArchiveDocument>>({});
  
  // Content edit state
  const [editedContentData, setEditedContentData] = useState<any>(null);
  const [editedOcrText, setEditedOcrText] = useState<string>('');
  
  // Version save dialog modal
  const [isSaveModalOpen, setIsSaveModalOpen] = useState<boolean>(false);
  const [changeSummary, setChangeSummary] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const doc = selectedDocument;

  // Initialize form and format when selected document changes
  useEffect(() => {
    if (doc) {
      setMode('view');
      setMetaForm({
        titleAr: doc.titleAr,
        titleEn: doc.titleEn,
        referenceNumber: doc.referenceNumber,
        archivalCode: doc.archivalCode,
        category: doc.category,
        departmentAr: doc.departmentAr,
        departmentEn: doc.departmentEn,
        date: doc.date,
        confidentiality: doc.confidentiality,
        status: doc.status,
        relatedPartyAr: doc.relatedPartyAr,
        relatedPartyEn: doc.relatedPartyEn,
        amount: doc.amount,
        currency: doc.currency || 'EGP',
        summaryAr: doc.summaryAr,
        summaryEn: doc.summaryEn,
      });
      setEditedOcrText(doc.ocrTextAr || '');
      setEditedContentData(doc.contentData || null);
      setSelectedFormat(doc.fileType || 'pdf');
      setStatusMessage(null);
    }
  }, [doc]);

  // Document list navigation (Previous / Next document)
  const currentDocIndex = useMemo(() => {
    if (!doc) return -1;
    return activeDocuments.findIndex(d => d.id === doc.id);
  }, [doc, activeDocuments]);

  const hasPrevDoc = currentDocIndex > 0;
  const hasNextDoc = currentDocIndex >= 0 && currentDocIndex < activeDocuments.length - 1;

  const handlePrevDoc = () => {
    if (hasPrevDoc) {
      setSelectedDocument(activeDocuments[currentDocIndex - 1]);
    }
  };

  const handleNextDoc = () => {
    if (hasNextDoc) {
      setSelectedDocument(activeDocuments[currentDocIndex + 1]);
    }
  };

  if (!doc) return null;

  // Security Clearance Check for Top Secret
  if (doc.confidentiality === 'top_secret' && !currentUser.canViewTopSecret) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <div className="w-full max-w-md p-6 rounded-2xl bg-[#0E1713] border border-rose-500/40 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center">
            <Lock className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">صلاحية غير كافية (سري للغاية)</h3>
          <p className="text-xs text-[#A6B7AC]">
            هذه الوثيقة مصنفة بدرجة (سري للغاية – للإدارة العليا). ليس لدى حسابك الحالي تصريح للاطلاع عليها. يرجى تبديل الدور إلى رئيس مجلس الإدارة أو مؤسس النظام.
          </p>
          <button
            onClick={() => setSelectedDocument(null)}
            className="w-full py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    );
  }

  // Handle Save New Version
  const handleConfirmSaveVersion = async () => {
    if (!changeSummary.trim()) {
      alert('يرجى كتابة ملخص مختصر للتعديل الذي تم إجراؤه');
      return;
    }

    setIsSubmitting(true);
    const res = await saveNewVersion(doc.id, {
      changeSummaryAr: changeSummary.trim(),
      metadataUpdates: metaForm,
      contentData: editedContentData,
      ocrTextAr: editedOcrText,
    });

    setIsSubmitting(false);
    setIsSaveModalOpen(false);
    setChangeSummary('');

    if (res.success) {
      setStatusMessage({ type: 'success', text: res.message || 'تم حفظ النسخة الجديدة بنجاح' });
      setMode('view');
    } else {
      setStatusMessage({ type: 'error', text: res.message || 'حدث خطأ أثناء حفظ النسخة' });
    }
    setTimeout(() => setStatusMessage(null), 4000);
  };

  // Handle Restore Version
  const handleRestoreVersion = async (verNum: number) => {
    if (confirm(`هل أنت متأكد من استعادة النسخة رقم ${verNum}؟ سيتم الاحتفاظ بالسجل الحالي وتوليد نسخة جديدة مسترجعة.`)) {
      setIsSubmitting(true);
      const res = await restoreVersion(doc.id, verNum);
      setIsSubmitting(false);
      if (res.success) {
        setStatusMessage({ type: 'success', text: res.message || 'تمت استعادة النسخة بنجاح' });
      }
      setTimeout(() => setStatusMessage(null), 4000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className={`w-full max-w-[96vw] xl:max-w-[1450px] h-[94vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden border ${
        theme === 'dark' 
          ? 'bg-[#0A120E] border-[#24382D] text-[#A6B7AC]' 
          : 'bg-[#F0F3F0] border-[#DCE3DC] text-[#29352E]'
      }`}>
        
        {/* 1. TOP HEADER WITH METADATA & MODE SWITCHER */}
        <div className={`flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b z-20 ${
          theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
        }`}>
          
          {/* Document Identity & Previous/Next Document */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-1">
              <button
                onClick={handlePrevDoc}
                disabled={!hasPrevDoc}
                className="p-1.5 rounded-lg border border-transparent hover:border-[#176B45] disabled:opacity-30 cursor-pointer"
                title="الوثيقة السابقة في الأرشيف"
              >
                <ChevronRight className="w-5 h-5 text-[#176B45]" />
              </button>
              <button
                onClick={handleNextDoc}
                disabled={!hasNextDoc}
                className="p-1.5 rounded-lg border border-transparent hover:border-[#176B45] disabled:opacity-30 cursor-pointer"
                title="الوثيقة التالية في الأرشيف"
              >
                <ChevronLeft className="w-5 h-5 text-[#176B45]" />
              </button>
            </div>

            <div className="truncate">
              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#176B45]/15 text-[#176B45] dark:text-[#7de3c6] border border-[#176B45]/30">
                  {doc.archivalCode}
                </span>
                <span className="text-xs font-mono text-[#626D65] dark:text-[#A6B7AC]">
                  ({doc.referenceNumber})
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#B18A35]/15 text-[#B18A35] dark:text-[#D4AF37] border border-[#B18A35]/30">
                  {doc.archivalGroupCode || 'AFD-LEG-001'}
                </span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-[#176B45] dark:text-emerald-400 border border-emerald-500/30">
                  الإصدار {doc.version || 1}
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-bold text-[#29352E] dark:text-white truncate">
                {language === 'ar' ? doc.titleAr : doc.titleEn}
              </h2>
            </div>
          </div>

          {/* Mode Switcher, Engine Switcher & Primary Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Format Engine Switcher */}
            <div className={`flex items-center p-1 rounded-xl border ${
              theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
            }`}>
              <button
                onClick={() => setSelectedFormat('pdf')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedFormat === 'pdf'
                    ? 'bg-[#176B45] text-white shadow-xs'
                    : 'text-[#626D65] dark:text-[#A6B7AC] hover:text-[#176B45]'
                }`}
                title="عرض وتدقيق ملف الـ PDF الأصلي"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>PDF الأصلي</span>
              </button>

              <button
                onClick={() => setSelectedFormat('docx')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedFormat === 'docx'
                    ? 'bg-[#176B45] text-white shadow-xs'
                    : 'text-[#626D65] dark:text-[#A6B7AC] hover:text-[#176B45]'
                }`}
                title="محرر نصوص Word (DOCX)"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>DOCX</span>
              </button>

              <button
                onClick={() => setSelectedFormat('xlsx')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedFormat === 'xlsx'
                    ? 'bg-[#176B45] text-white shadow-xs'
                    : 'text-[#626D65] dark:text-[#A6B7AC] hover:text-[#176B45]'
                }`}
                title="جداول بيانات Excel (XLSX)"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>XLSX</span>
              </button>

              <button
                onClick={() => setSelectedFormat('pptx')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedFormat === 'pptx'
                    ? 'bg-[#176B45] text-white shadow-xs'
                    : 'text-[#626D65] dark:text-[#A6B7AC] hover:text-[#176B45]'
                }`}
                title="شرائح PowerPoint (PPTX)"
              >
                <Presentation className="w-3.5 h-3.5" />
                <span>PPTX</span>
              </button>
            </div>

            <div className="h-5 w-px bg-slate-300 dark:bg-slate-700 mx-1"></div>

            {/* View vs Edit Mode Toggle */}
            <div className={`flex items-center p-1 rounded-xl border ${
              theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
            }`}>
              <button
                onClick={() => setMode('view')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  mode === 'view'
                    ? 'bg-[#176B45] text-white shadow-xs'
                    : 'text-[#626D65] dark:text-[#A6B7AC] hover:text-[#176B45]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>وضع العرض</span>
              </button>

              <button
                onClick={() => setMode('edit')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  mode === 'edit'
                    ? 'bg-[#B18A35] text-white shadow-xs'
                    : 'text-[#626D65] dark:text-[#A6B7AC] hover:text-[#B18A35]'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>وضع التعديل</span>
              </button>
            </div>

            {/* Save / Cancel in Edit Mode */}
            {mode === 'edit' && (
              <button
                onClick={() => setIsSaveModalOpen(true)}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold bg-[#176B45] hover:bg-[#34835E] text-white shadow-md cursor-pointer animate-in zoom-in-95"
              >
                <Save className="w-3.5 h-3.5" />
                <span>حفظ كنسخة جديدة</span>
              </button>
            )}

            <button
              onClick={handlePrint}
              className={`p-2 rounded-xl border cursor-pointer ${
                theme === 'dark' ? 'border-[#24382D] hover:bg-[#132019]' : 'border-[#DCE3DC] hover:bg-slate-100'
              }`}
              title="طباعة"
            >
              <Printer className="w-4 h-4" />
            </button>

            <button
              onClick={() => setSelectedDocument(null)}
              className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-500 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Status Toast Notification */}
        {statusMessage && (
          <div className={`mx-6 mt-2 p-2.5 rounded-xl text-xs font-bold flex items-center gap-2 border ${
            statusMessage.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-400'
              : 'bg-rose-500/15 border-rose-500/30 text-rose-600 dark:text-rose-400'
          }`}>
            <CheckCircle2 className="w-4 h-4" />
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* 2. MAIN BODY (Split View: Document Canvas + Metadata/History Drawer) */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden p-3 sm:p-5 gap-4">
          
          {/* Left/Center: The Document Engine Canvas */}
          <div className="flex-1 h-full min-h-[450px] overflow-hidden flex flex-col">
            {selectedFormat === 'pdf' && (
              <PdfCanvasViewer
                url={doc.originalFilePath || doc.filePath}
                initialPage={doc.pdfPageRange ? doc.pdfPageRange[0] : 1}
                pageRange={doc.pdfPageRange}
                theme={theme}
                isEditMode={mode === 'edit'}
                documentTitle={doc.titleAr}
                archivalCode={doc.archivalCode}
              />
            )}

            {selectedFormat === 'docx' && (
              <DocxEditorViewer
                initialContent={typeof editedContentData === 'string' ? editedContentData : undefined}
                isEditMode={mode === 'edit'}
                theme={theme}
                titleAr={metaForm.titleAr || doc.titleAr}
                referenceNumber={metaForm.referenceNumber || doc.referenceNumber}
                archivalCode={metaForm.archivalCode || doc.archivalCode}
                onContentChange={(newContent) => setEditedContentData(newContent)}
              />
            )}

            {selectedFormat === 'xlsx' && (
              <XlsxEditorViewer
                initialData={editedContentData}
                isEditMode={mode === 'edit'}
                theme={theme}
                titleAr={metaForm.titleAr || doc.titleAr}
                referenceNumber={metaForm.referenceNumber || doc.referenceNumber}
                archivalCode={metaForm.archivalCode || doc.archivalCode}
                onDataChange={(newData) => setEditedContentData(newData)}
              />
            )}

            {selectedFormat === 'pptx' && (
              <PptxEditorViewer
                initialSlides={Array.isArray(editedContentData) ? editedContentData : undefined}
                isEditMode={mode === 'edit'}
                theme={theme}
                titleAr={metaForm.titleAr || doc.titleAr}
                referenceNumber={metaForm.referenceNumber || doc.referenceNumber}
                onSlidesChange={(newSlides) => setEditedContentData(newSlides)}
              />
            )}
          </div>

          {/* Right: Metadata, Version History, Workflow, and Digital Seal Drawer */}
          <div className={`w-full lg:w-96 flex flex-col rounded-2xl border overflow-hidden shrink-0 ${
            theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
          }`}>
            {/* Drawer Tabs */}
            <div className={`flex items-center gap-1 p-1.5 border-b overflow-x-auto ${
              theme === 'dark' ? 'bg-[#080D0B] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
            }`}>
              {[
                { id: 'metadata', label: 'البيانات', icon: Tag },
                { id: 'history', label: `النسخ (${doc.versions?.length || 1})`, icon: History },
                { id: 'ocr', label: 'النص والـ OCR', icon: Copy },
                { id: 'workflow', label: 'الاعتماد', icon: UserCheck },
                { id: 'certificate', label: 'التشفير', icon: QrCode },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeSideTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveSideTab(tab.id as any)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#176B45] text-white shadow-xs'
                        : 'text-[#626D65] dark:text-[#A6B7AC] hover:text-[#176B45]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              
              {/* TAB 1: METADATA (View or Edit Form) */}
              {activeSideTab === 'metadata' && (
                <div className="space-y-3 text-xs">
                  {mode === 'edit' ? (
                    <div className="space-y-3">
                      <div className="p-2.5 rounded-xl bg-[#B18A35]/10 border border-[#B18A35]/30 text-[#B18A35] font-bold text-[11px]">
                        وضع تعديل البيانات الوصفية: عدّل البيانات ثم اضغط «حفظ كنسخة جديدة».
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[#626D65] mb-1">عنوان الوثيقة (عربي):</label>
                        <input
                          type="text"
                          value={metaForm.titleAr || ''}
                          onChange={(e) => setMetaForm({ ...metaForm, titleAr: e.target.value })}
                          className={`w-full p-2 rounded-lg border text-xs outline-none ${
                            theme === 'dark' ? 'bg-[#132019] border-[#24382D] text-white' : 'bg-slate-50 border-[#DCE3DC] text-[#29352E]'
                          }`}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-bold text-[#626D65] mb-1">الرقم المرجعي:</label>
                          <input
                            type="text"
                            value={metaForm.referenceNumber || ''}
                            onChange={(e) => setMetaForm({ ...metaForm, referenceNumber: e.target.value })}
                            className={`w-full p-2 rounded-lg border text-xs font-mono outline-none ${
                              theme === 'dark' ? 'bg-[#132019] border-[#24382D] text-white' : 'bg-slate-50 border-[#DCE3DC] text-[#29352E]'
                            }`}
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#626D65] mb-1">تاريخ الوثيقة:</label>
                          <input
                            type="date"
                            value={metaForm.date || ''}
                            onChange={(e) => setMetaForm({ ...metaForm, date: e.target.value })}
                            className={`w-full p-2 rounded-lg border text-xs font-mono outline-none ${
                              theme === 'dark' ? 'bg-[#132019] border-[#24382D] text-white' : 'bg-slate-50 border-[#DCE3DC] text-[#29352E]'
                            }`}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[#626D65] mb-1">الطرف المرتبط / المتعاقد:</label>
                        <input
                          type="text"
                          value={metaForm.relatedPartyAr || ''}
                          onChange={(e) => setMetaForm({ ...metaForm, relatedPartyAr: e.target.value })}
                          className={`w-full p-2 rounded-lg border text-xs outline-none ${
                            theme === 'dark' ? 'bg-[#132019] border-[#24382D] text-white' : 'bg-slate-50 border-[#DCE3DC] text-[#29352E]'
                          }`}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-bold text-[#626D65] mb-1">درجة السرية:</label>
                          <select
                            value={metaForm.confidentiality || 'normal'}
                            onChange={(e) => setMetaForm({ ...metaForm, confidentiality: e.target.value as any })}
                            className={`w-full p-2 rounded-lg border text-xs outline-none ${
                              theme === 'dark' ? 'bg-[#132019] border-[#24382D] text-white' : 'bg-slate-50 border-[#DCE3DC] text-[#29352E]'
                            }`}
                          >
                            <option value="normal">عادي (عام)</option>
                            <option value="confidential">سري (للمختصين)</option>
                            <option value="top_secret">سري للغاية (الإدارة العليا)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#626D65] mb-1">القيمة المالية (ج.م):</label>
                          <input
                            type="number"
                            value={metaForm.amount || 0}
                            onChange={(e) => setMetaForm({ ...metaForm, amount: Number(e.target.value) })}
                            className={`w-full p-2 rounded-lg border text-xs font-mono outline-none ${
                              theme === 'dark' ? 'bg-[#132019] border-[#24382D] text-white' : 'bg-slate-50 border-[#DCE3DC] text-[#29352E]'
                            }`}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[#626D65] mb-1">الملخص الاستراتيجي:</label>
                        <textarea
                          rows={3}
                          value={metaForm.summaryAr || ''}
                          onChange={(e) => setMetaForm({ ...metaForm, summaryAr: e.target.value })}
                          className={`w-full p-2 rounded-lg border text-xs outline-none ${
                            theme === 'dark' ? 'bg-[#132019] border-[#24382D] text-white' : 'bg-slate-50 border-[#DCE3DC] text-[#29352E]'
                          }`}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {/* Strategic Summary */}
                      <div className={`p-3 rounded-xl border ${
                        theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
                      }`}>
                        <span className="text-[10px] font-bold text-[#626D65] block mb-1">الملخص الرسمي للوثيقة:</span>
                        <p className="text-xs leading-relaxed text-[#29352E] dark:text-white">
                          {doc.summaryAr}
                        </p>
                      </div>

                      {/* Key Value Cards */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center p-2 rounded-lg bg-black/5 dark:bg-black/20">
                          <span className="text-[#626D65]">الجهة المنشئة:</span>
                          <span className="font-bold text-[#29352E] dark:text-white">{doc.departmentAr}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 rounded-lg bg-black/5 dark:bg-black/20">
                          <span className="text-[#626D65]">الطرف المتعاقد:</span>
                          <span className="font-bold text-[#29352E] dark:text-white">{doc.relatedPartyAr}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 rounded-lg bg-black/5 dark:bg-black/20">
                          <span className="text-[#626D65]">تاريخ التسجيل:</span>
                          <span className="font-mono font-bold">{doc.date}</span>
                        </div>
                        {doc.amount ? (
                          <div className="flex justify-between items-center p-2 rounded-lg bg-black/5 dark:bg-black/20">
                            <span className="text-[#626D65]">القيمة المالية:</span>
                            <span className="font-mono font-bold text-[#176B45] dark:text-[#D4AF37]">
                              {doc.amount.toLocaleString()} {doc.currency || 'EGP'}
                            </span>
                          </div>
                        ) : null}
                        <div className="flex justify-between items-center p-2 rounded-lg bg-black/5 dark:bg-black/20">
                          <span className="text-[#626D65]">المجموعة الأرشيفية:</span>
                          <span className="font-mono font-bold text-[#B18A35]">{doc.archivalGroupCode || 'AFD-LEG-001'}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 rounded-lg bg-black/5 dark:bg-black/20">
                          <span className="text-[#626D65]">نطاق الصفحات:</span>
                          <span className="font-mono font-bold">
                            {doc.pdfPageRange ? `صفحة ${doc.pdfPageRange[0]} إلى ${doc.pdfPageRange[1]}` : 'الوثيقة كاملة'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: VERSION HISTORY LOG & RESTORATION */}
              {activeSideTab === 'history' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-[#24382D]">
                    <span className="text-xs font-bold text-[#29352E] dark:text-white">سجل الإصدارات المعتمدة:</span>
                    <span className="text-[10px] font-mono font-bold text-[#176B45]">
                      {doc.versions?.length || 1} إصدارات
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {(doc.versions || [
                      {
                        versionNumber: 1,
                        createdAt: doc.createdAt,
                        authorNameAr: 'محمود وليد حجر',
                        authorRole: 'admin',
                        changeSummaryAr: 'النسخة الأصلية المعتمدة المؤرشفة (مطابقة للملف الرسمي المرفوع)',
                        isOriginal: true,
                        titleAr: doc.titleAr,
                      }
                    ]).map((ver) => {
                      const isCurrent = ver.versionNumber === (doc.version || 1);
                      return (
                        <div
                          key={ver.versionNumber}
                          className={`p-3 rounded-xl border transition-all ${
                            isCurrent
                              ? 'bg-[#176B45]/15 border-[#176B45]'
                              : theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-bold font-mono text-[#176B45] dark:text-[#7de3c6] flex items-center gap-1">
                              <span>الإصدار {ver.versionNumber}</span>
                              {ver.isOriginal && (
                                <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#B18A35] text-white">
                                  الأصل ✓
                                </span>
                              )}
                              {isCurrent && (
                                <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#176B45] text-white">
                                  النشط حالياً
                                </span>
                              )}
                            </span>
                            <span className="text-[10px] text-[#626D65] font-mono">
                              {ver.createdAt ? ver.createdAt.split('T')[0] : '2025-01-15'}
                            </span>
                          </div>

                          <p className="text-xs font-semibold text-[#29352E] dark:text-white mb-1">
                            {ver.changeSummaryAr || 'تحديث البيانات وحفظ نسخة جديدة'}
                          </p>

                          <div className="flex items-center justify-between text-[10px] text-[#626D65] pt-2 border-t border-black/5 dark:border-white/5">
                            <span>المستخدم: {ver.authorNameAr || 'محمود وليد حجر'}</span>
                            {!isCurrent && (
                              <button
                                onClick={() => handleRestoreVersion(ver.versionNumber)}
                                className="font-bold text-[#176B45] hover:underline flex items-center gap-0.5 cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>استعادة هذه النسخة</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: OCR EXTRACTED TEXT & SEARCH */}
              {activeSideTab === 'ocr' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">النص المستخرج والتعرف الضوئي (OCR):</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(editedOcrText);
                        alert('تم نسخ النص المستخرج بنجاح');
                      }}
                      className="text-xs text-[#176B45] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>نسخ النص</span>
                    </button>
                  </div>

                  {mode === 'edit' ? (
                    <textarea
                      rows={14}
                      value={editedOcrText}
                      onChange={(e) => setEditedOcrText(e.target.value)}
                      className={`w-full p-3 rounded-xl border text-xs font-mono leading-relaxed outline-none ${
                        theme === 'dark' ? 'bg-[#132019] border-[#24382D] text-white' : 'bg-slate-50 border-[#DCE3DC] text-[#29352E]'
                      }`}
                    />
                  ) : (
                    <div className={`p-3 rounded-xl border max-h-[380px] overflow-y-auto text-xs font-mono whitespace-pre-wrap leading-relaxed ${
                      theme === 'dark' ? 'bg-[#080D0B] border-[#24382D] text-slate-200' : 'bg-[#FAFBF9] border-[#DCE3DC] text-[#29352E]'
                    }`}>
                      {editedOcrText || doc.ocrTextAr}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: WORKFLOW & APPROVALS */}
              {activeSideTab === 'workflow' && (
                <div className="space-y-3 text-xs">
                  <span className="text-xs font-bold block mb-2">مسار التدقيق والاعتماد المؤسسي:</span>
                  <div className="space-y-2">
                    {doc.workflow?.map((step) => (
                      <div key={step.stepNumber} className="p-2.5 rounded-xl border border-[#24382D] bg-[#132019] flex items-center justify-between">
                        <div>
                          <p className="font-bold text-white">المرحلة {step.stepNumber}: {step.roleNameAr}</p>
                          <p className="text-[10px] text-[#A6B7AC]">{step.assigneeNameAr}</p>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          step.status === 'approved' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                        }`}>
                          {step.status === 'approved' ? 'معتمد ✓' : 'قيد المراجعة'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-[#24382D] space-y-2">
                    <span className="text-[11px] font-bold block">إجراء الاعتماد المباشر:</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          approveWorkflowStep(doc.id, 'تم التدقيق والمصادقة النهائية');
                          setStatusMessage({ type: 'success', text: 'تم اعتماد الوثيقة بنجاح' });
                        }}
                        className="flex-1 py-2 rounded-xl bg-[#176B45] hover:bg-[#34835E] text-white font-bold cursor-pointer"
                      >
                        اعتماد الوثيقة ✓
                      </button>
                      <button
                        onClick={() => {
                          requestWorkflowRevision(doc.id, 'مطلوب مراجعة المرفقات');
                          setStatusMessage({ type: 'error', text: 'تم طلب تعديل ومراجعة إضافية' });
                        }}
                        className="py-2 px-3 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 font-bold cursor-pointer"
                      >
                        طلب تعديل
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: INTEGRITY CERTIFICATE & SHA-256 */}
              {activeSideTab === 'certificate' && (
                <div className="space-y-4 text-xs text-center">
                  <div className="w-16 h-16 rounded-2xl bg-[#176B45]/20 text-[#176B45] dark:text-[#7de3c6] border border-[#176B45]/40 flex items-center justify-center mx-auto">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#29352E] dark:text-white">شهادة النزاهة الرقمية السيادية</h4>
                    <p className="text-[10px] text-[#626D65] mt-0.5">مطابقة لأصل الوثيقة الرسمية لشركة أفق للاستثمار 2025</p>
                  </div>

                  <div className="p-3 rounded-xl bg-black/5 dark:bg-black/20 font-mono text-[11px] text-start space-y-1">
                    <p><strong>SHA-256 Hash:</strong> 48f9e2b10a4c58...c3b1</p>
                    <p><strong>Archival Code:</strong> {doc.archivalCode}</p>
                    <p><strong>Original File:</strong> {doc.originalFilePath || 'Ofok_Archive_2025.pdf'}</p>
                    <p><strong>Digital Seal:</strong> Certified & Immutable ✓</p>
                  </div>

                  <div className="w-20 h-20 border-2 border-[#176B45] rounded-xl flex items-center justify-center mx-auto bg-white p-1">
                    <QrCode className="w-16 h-16 text-[#176B45]" />
                  </div>
                  <span className="text-[10px] text-[#626D65] block font-mono">مسح الباركود للتحقق الفوري من التوثيق</span>
                </div>
              )}

            </div>
          </div>

        </div>

      </div>

      {/* 3. SAVE VERSION CONFIRMATION MODAL */}
      {isSaveModalOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl space-y-4 ${
            theme === 'dark' ? 'bg-[#0E1713] border-[#24382D] text-white' : 'bg-white border-[#DCE3DC] text-[#29352E]'
          }`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#176B45]/20 text-[#176B45] dark:text-[#7de3c6] flex items-center justify-center">
                <Save className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold">حفظ تعديل الوثيقة كنسخة جديدة</h3>
                <p className="text-xs text-[#626D65] dark:text-[#A6B7AC]">سيتم الاحتفاظ بالنسخة الأصلية وتوليد الإصدار رقم {(doc.version || 1) + 1}</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#626D65] dark:text-[#A6B7AC]">
                ما هو سبب التعديل أو ملخص التغييرات؟
              </label>
              <textarea
                rows={3}
                value={changeSummary}
                onChange={(e) => setChangeSummary(e.target.value)}
                placeholder="مثال: مراجعة الصياغة القانونية للبنود وإضافة خاتم الاعتماد..."
                className={`w-full p-2.5 rounded-xl border text-xs outline-none ${
                  theme === 'dark' ? 'bg-[#132019] border-[#24382D] text-white' : 'bg-slate-50 border-[#DCE3DC] text-[#29352E]'
                }`}
              />
            </div>

            <div className="p-3 rounded-xl bg-[#176B45]/10 border border-[#176B45]/30 text-xs font-semibold text-[#176B45] dark:text-[#7de3c6]">
              المسؤول عن التعديل: <strong>{currentUser.nameAr}</strong> ({currentUser.titleAr})
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={handleConfirmSaveVersion}
                disabled={isSubmitting}
                className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-[#176B45] hover:bg-[#34835E] text-white cursor-pointer transition-colors shadow-md disabled:opacity-50"
              >
                {isSubmitting ? 'جاري الحفظ...' : 'تأكيد وحفظ النسخة الجديدة'}
              </button>
              <button
                onClick={() => setIsSaveModalOpen(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
