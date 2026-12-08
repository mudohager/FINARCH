/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  CheckCircle2,
  X,
  FileText,
  Sparkles,
  RefreshCw,
  ArrowRight,
  ArrowLeft,
  AlertTriangle,
  Eye,
  ShieldAlert,
  Trash2,
  Edit3,
} from 'lucide-react';
import { getDownloadURL, ref, uploadBytesResumable, deleteObject, UploadTask } from 'firebase/storage';
import { signInAnonymously } from 'firebase/auth';
import { auth, storage } from '../../firebase';
import { useArchive } from '../../context/ArchiveContext';
import {
  ARCHIVE_CATEGORIES,
  buildWorkflowForCategory,
  getCategoryMeta,
} from '../../data/initialData';
import {
  ArchiveDocument,
  ConfidentialityLevel,
  DocumentCategory,
  ParsedSheet,
  SupportedFileType,
} from '../../types';
import {
  computeFileSha256,
  extractDocxContent,
  extractXlsxContent,
  fileToBase64,
  formatFileSize,
  validateUploadFile,
} from '../../utils/fileProcessing';
import { PdfCanvasViewer } from '../document/PdfCanvasViewer';
import { ImageEditorViewer } from '../document/ImageEditorViewer';
import { DocxEditorViewer } from '../document/DocxEditorViewer';
import { XlsxEditorViewer } from '../document/XlsxEditorViewer';

export const UploadWizardModal: React.FC = () => {
  const {
    t,
    language,
    theme,
    currentUser,
    firebaseUser,
    isUploadModalOpen,
    setIsUploadModalOpen,
    editingDocument,
    setEditingDocument,
    setSelectedDocument,
    findDuplicateByHash,
    submitUploadedDocument,
    resubmitRejectedDocument,
    loadDocumentPreview,
    logAuditAction,
  } = useArchive();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadTaskRef = useRef<UploadTask | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const draftStoragePathRef = useRef<string>('');

  const isEditRejectedMode = !!editingDocument;

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory | ''>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileType, setFileType] = useState<SupportedFileType>('pdf');
  const [mimeType, setMimeType] = useState<string>('');
  const [fileHash, setFileHash] = useState<string>('');
  const [objectUrl, setObjectUrl] = useState<string>('');
  const [duplicateDoc, setDuplicateDoc] = useState<ArchiveDocument | null>(null);
  const [validationError, setValidationError] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Storage & OCR processing state
  const [docId, setDocId] = useState<string>('');
  const [storagePath, setStoragePath] = useState<string>('');
  const [downloadUrl, setDownloadUrl] = useState<string>('');
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadedBytes, setUploadedBytes] = useState<number>(0);
  const [totalBytes, setTotalBytes] = useState<number>(0);
  const [ocrPhase, setOcrPhase] = useState<'idle' | 'uploading' | 'extracting' | 'done' | 'error'>('idle');
  const [ocrError, setOcrError] = useState<string>('');

  // Office parsed previews
  const [previewHtml, setPreviewHtml] = useState<string>('');
  const [previewSheets, setPreviewSheets] = useState<ParsedSheet[]>([]);

  // Extracted / Editable metadata (strictly empty until OCR or user input)
  const [titleAr, setTitleAr] = useState<string>('');
  const [titleEn, setTitleEn] = useState<string>('');
  const [referenceNumber, setReferenceNumber] = useState<string>('');
  const [relatedPartyAr, setRelatedPartyAr] = useState<string>('');
  const [relatedPartyEn, setRelatedPartyEn] = useState<string>('');
  const [amount, setAmount] = useState<number>(0);
  const [currency, setCurrency] = useState<string>('EGP');
  const [documentDate, setDocumentDate] = useState<string>('');
  const [confidentiality, setConfidentiality] = useState<ConfidentialityLevel>('normal');
  const [summaryAr, setSummaryAr] = useState<string>('');
  const [summaryEn, setSummaryEn] = useState<string>('');
  const [ocrTextAr, setOcrTextAr] = useState<string>('');
  const [ocrTextEn, setOcrTextEn] = useState<string>('');
  const [keywordsText, setKeywordsText] = useState<string>('');

  const [formError, setFormError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string>('');

  // Populate state when opening in Edit & Resubmit Rejected Doc mode
  useEffect(() => {
    if (!isUploadModalOpen) return;
    if (editingDocument) {
      setStep(3);
      setDocId(editingDocument.id);
      setSelectedCategory(editingDocument.category);
      setFileType(editingDocument.fileType);
      setMimeType(editingDocument.mimeType);
      setFileHash(editingDocument.fileHash);
      setStoragePath(editingDocument.storagePath);
      setDownloadUrl(editingDocument.downloadUrl);
      setTitleAr(editingDocument.titleAr);
      setTitleEn(editingDocument.titleEn);
      setReferenceNumber(editingDocument.referenceNumber);
      setRelatedPartyAr(editingDocument.relatedPartyAr);
      setRelatedPartyEn(editingDocument.relatedPartyEn);
      setAmount(editingDocument.amount || 0);
      setCurrency(editingDocument.currency || 'EGP');
      setDocumentDate(editingDocument.date || '');
      setConfidentiality(editingDocument.confidentiality);
      setSummaryAr(editingDocument.summaryAr);
      setSummaryEn(editingDocument.summaryEn);
      setOcrTextAr(editingDocument.ocrTextAr);
      setOcrTextEn(editingDocument.ocrTextEn);
      setKeywordsText((editingDocument.keywords || []).join(', '));
      setOcrPhase('done');
      if (editingDocument.fileType === 'docx' || editingDocument.fileType === 'xlsx') {
        loadDocumentPreview(editingDocument.id).then((prev) => {
          if (prev) {
            setPreviewHtml(prev.htmlContent);
            setPreviewSheets(prev.sheets);
          }
        });
      }
    }
  }, [isUploadModalOpen, editingDocument]);

  // Revoke object URL on unmount/change
  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const resetWizardState = () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setStep(1);
    setSelectedCategory('');
    setSelectedFile(null);
    setFileType('pdf');
    setMimeType('');
    setFileHash('');
    setObjectUrl('');
    setDuplicateDoc(null);
    setValidationError('');
    setDocId('');
    setStoragePath('');
    setDownloadUrl('');
    draftStoragePathRef.current = '';
    setUploadProgress(0);
    setUploadedBytes(0);
    setTotalBytes(0);
    setOcrPhase('idle');
    setOcrError('');
    setPreviewHtml('');
    setPreviewSheets([]);
    setTitleAr('');
    setTitleEn('');
    setReferenceNumber('');
    setRelatedPartyAr('');
    setRelatedPartyEn('');
    setAmount(0);
    setCurrency('EGP');
    setDocumentDate('');
    setConfidentiality('normal');
    setSummaryAr('');
    setSummaryEn('');
    setOcrTextAr('');
    setOcrTextEn('');
    setKeywordsText('');
    setFormError('');
    setSubmitError('');
    setIsSubmitting(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (!isUploadModalOpen || !currentUser) return null;

  const handleCancelWizard = async () => {
    // Abort active upload or OCR fetch and clean up partial Storage object
    if (uploadTaskRef.current) {
      try {
        uploadTaskRef.current.cancel();
      } catch {
        // ignore cancel failure
      }
      uploadTaskRef.current = null;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (!isEditRejectedMode && draftStoragePathRef.current) {
      try {
        await deleteObject(ref(storage, draftStoragePathRef.current));
      } catch {
        // ignore cleanup error if upload hadn't finalized
      }
    }
    resetWizardState();
    setEditingDocument(null);
    setIsUploadModalOpen(false);
  };

  const handleFileChosen = async (file: File) => {
    setValidationError('');
    setDuplicateDoc(null);

    const check = validateUploadFile(file);
    if (!check.valid || !check.fileType || !check.mimeType) {
      setSelectedFile(null);
      setFileHash('');
      setValidationError(language === 'ar' ? check.errorAr || 'ملف غير صالح' : check.errorEn || 'Invalid file');
      return;
    }

    // If user picks a new file after having uploaded a previous draft file in this wizard, delete old draft Storage file
    if (draftStoragePathRef.current) {
      try {
        await deleteObject(ref(storage, draftStoragePathRef.current));
      } catch {
        // ignore
      }
      draftStoragePathRef.current = '';
      setStoragePath('');
      setDownloadUrl('');
    }

    if (objectUrl) URL.revokeObjectURL(objectUrl);
    const localUrl = URL.createObjectURL(file);
    setObjectUrl(localUrl);
    setSelectedFile(file);
    setFileType(check.fileType);
    setMimeType(check.mimeType);
    setDocId(`doc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);

    try {
      const hash = await computeFileSha256(file);
      setFileHash(hash);
      const existingDup = await findDuplicateByHash(hash);
      if (existingDup) {
        setDuplicateDoc(existingDup);
      }
    } catch {
      setValidationError(
        language === 'ar'
          ? 'تعذر حساب بصمة الملف الرقمية SHA-256.'
          : 'Failed to compute file SHA-256 checksum.'
      );
    }
  };

  const ensureUploadedToStorage = async (): Promise<{ path: string; url: string }> => {
    if (storagePath && downloadUrl) {
      return { path: storagePath, url: downloadUrl };
    }
    if (!selectedFile) {
      throw new Error('No file selected');
    }

    let activeUid = firebaseUser?.uid || auth.currentUser?.uid;
    if (!activeUid) {
      try {
        const cred = await signInAnonymously(auth);
        activeUid = cred.user.uid;
      } catch (err: any) {
        throw new Error(
          language === 'ar'
            ? 'يتطلب الرفع تفعيل المصادقة المجهولة (Anonymous Auth) في إعدادات Firebase Authentication.'
            : err?.message || 'Firebase Authentication session is required to upload files.'
        );
      }
    }

    const activeDocId = docId || `doc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    if (!docId) setDocId(activeDocId);

    const safeName = selectedFile.name.replace(/[^a-zA-Z0-9._\-\u0600-\u06FF]/g, '_');
    const targetPath = `documents/${activeUid}/${activeDocId}/${safeName}`;
    const storageRef = ref(storage, targetPath);

    setOcrPhase('uploading');
    setUploadProgress(0);
    setUploadedBytes(0);
    setTotalBytes(selectedFile.size);

    return new Promise((resolve, reject) => {
      const task = uploadBytesResumable(storageRef, selectedFile, {
        contentType: mimeType,
      });
      uploadTaskRef.current = task;
      draftStoragePathRef.current = targetPath;

      task.on(
        'state_changed',
        (snapshot) => {
          setUploadedBytes(snapshot.bytesTransferred);
          setTotalBytes(snapshot.totalBytes);
          const pct = snapshot.totalBytes > 0 ? Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100) : 0;
          setUploadProgress(pct);
        },
        (error) => {
          uploadTaskRef.current = null;
          reject(error);
        },
        async () => {
          uploadTaskRef.current = null;
          try {
            const url = await getDownloadURL(task.snapshot.ref);
            setStoragePath(targetPath);
            setDownloadUrl(url);
            await logAuditAction({
              actionType: 'upload',
              documentId: activeDocId,
              documentCode: '',
              detailsAr: `رفع الملف (${selectedFile.name}) إلى التخزين السحابي`,
              detailsEn: `Uploaded raw file (${selectedFile.name}) to Firebase Storage`,
              status: 'success',
            });
            resolve({ path: targetPath, url });
          } catch (err) {
            reject(err);
          }
        }
      );
    });
  };

  const runUploadAndOcr = async () => {
    if (!selectedFile || !selectedCategory) return;
    setStep(2);
    setOcrError('');

    try {
      await ensureUploadedToStorage();

      setOcrPhase('extracting');
      const controller = new AbortController();
      abortControllerRef.current = controller;

      let fileBase64 = '';
      let extractedText = '';

      if (fileType === 'docx') {
        const docxRes = await extractDocxContent(selectedFile);
        extractedText = docxRes.plainText;
        setPreviewHtml(docxRes.sanitizedHtml);
        setPreviewSheets([]);
      } else if (fileType === 'xlsx') {
        const xlsxRes = await extractXlsxContent(selectedFile);
        extractedText = xlsxRes.plainText;
        setPreviewSheets(xlsxRes.sheets);
        setPreviewHtml('');
      } else {
        fileBase64 = await fileToBase64(selectedFile);
      }

      const response = await fetch('/api/ocr/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          fileName: selectedFile.name,
          mimeType,
          category: selectedCategory,
          fileBase64: fileBase64 || undefined,
          extractedText: extractedText || undefined,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.success) {
        throw new Error(
          data?.error ||
            (language === 'ar'
              ? 'فشل استخراج البيانات عبر محرك OCR.'
              : 'OCR extraction failed on server.')
        );
      }

      const ext = data.extracted || {};
      setTitleAr(ext.titleAr || '');
      setTitleEn(ext.titleEn || '');
      setReferenceNumber(ext.referenceNumber || '');
      setRelatedPartyAr(ext.relatedPartyAr || '');
      setRelatedPartyEn(ext.relatedPartyEn || '');
      setAmount(typeof ext.amount === 'number' ? ext.amount : 0);
      setCurrency(ext.currency || 'EGP');
      setDocumentDate(ext.documentDate || '');
      setConfidentiality(ext.suggestedConfidentiality || 'normal');
      setSummaryAr(ext.summaryAr || '');
      setSummaryEn(ext.summaryEn || '');
      setOcrTextAr(ext.ocrTextAr || extractedText || '');
      setOcrTextEn(ext.ocrTextEn || '');
      setKeywordsText(Array.isArray(ext.keywords) ? ext.keywords.join(', ') : '');

      await logAuditAction({
        actionType: 'ocr_run',
        documentId: docId,
        documentCode: '',
        detailsAr: `استخراج بيانات OCR للملف ${selectedFile.name} باستخدام ${data.modelUsed || 'gemini-4-hydrogen'}`,
        detailsEn: `Executed Gemini OCR extraction on ${selectedFile.name}`,
        status: 'success',
      });

      setOcrPhase('done');
      setStep(3);
    } catch (err: any) {
      if (err?.name === 'AbortError' || err?.code === 'storage/canceled') {
        return;
      }
      setOcrPhase('error');
      setOcrError(
        err?.message ||
          (language === 'ar'
            ? 'تعذر إكمال الرفع أو الاستخراج التلقائي للبيانات.'
            : 'Failed to upload or extract metadata via OCR.')
      );
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleEnterManually = async () => {
    setOcrError('');
    try {
      if (!storagePath || !downloadUrl) {
        await ensureUploadedToStorage();
      }
      if (fileType === 'docx' && selectedFile && !previewHtml) {
        const res = await extractDocxContent(selectedFile);
        setPreviewHtml(res.sanitizedHtml);
        setOcrTextAr(res.plainText);
      } else if (fileType === 'xlsx' && selectedFile && previewSheets.length === 0) {
        const res = await extractXlsxContent(selectedFile);
        setPreviewSheets(res.sheets);
        setOcrTextAr(res.plainText);
      }
      setOcrPhase('done');
      setStep(3);
    } catch (err: any) {
      setOcrError(
        err?.message ||
          (language === 'ar'
            ? 'فشل رفع الملف إلى التخزين السحابي قبل الإدخال اليدوي.'
            : 'Storage upload failed before manual entry.')
      );
    }
  };

  const handleValidateAndGoToStep4 = () => {
    setFormError('');
    if (!selectedCategory) {
      setFormError(language === 'ar' ? 'التصنيف مطلوب.' : 'Category is required.');
      return;
    }
    if (!titleAr.trim()) {
      setFormError(language === 'ar' ? 'عنوان الوثيقة بالعربية مطلوب للمتابعة.' : 'Document Arabic title is required.');
      return;
    }
    if (Number(amount) < 0 || Number.isNaN(Number(amount))) {
      setFormError(language === 'ar' ? 'المبلغ المالي يجب أن يكون صفراً أو قيمة موجبة.' : 'Amount must be 0 or greater.');
      return;
    }
    setStep(4);
  };

  const handleConfirmAndSubmit = async () => {
    if (!selectedCategory) return;
    setSubmitError('');
    setIsSubmitting(true);

    const parsedKeywords = keywordsText
      .split(/[,،]/)
      .map((k) => k.trim())
      .filter(Boolean);

    try {
      if (isEditRejectedMode && editingDocument) {
        await resubmitRejectedDocument(editingDocument.id, {
          titleAr: titleAr.trim(),
          titleEn: (titleEn || titleAr).trim(),
          referenceNumber: referenceNumber.trim(),
          relatedPartyAr: relatedPartyAr.trim(),
          relatedPartyEn: relatedPartyEn.trim(),
          amount: Number(amount) || 0,
          currency: currency.trim() || 'EGP',
          date: documentDate.trim(),
          confidentiality,
          summaryAr: summaryAr.trim(),
          summaryEn: summaryEn.trim(),
          ocrTextAr: ocrTextAr.trim(),
          ocrTextEn: ocrTextEn.trim(),
          keywords: parsedKeywords,
        });
      } else {
        if (!selectedFile || !storagePath || !downloadUrl || !fileHash) {
          throw new Error(
            language === 'ar'
              ? 'بيانات الملف المرفوع غير مكتملة. يرجى العودة وإكمال الرفع.'
              : 'Uploaded file metadata is incomplete.'
          );
        }
        await submitUploadedDocument({
          docId,
          category: selectedCategory,
          fileType,
          mimeType,
          fileName: selectedFile.name,
          fileSize: selectedFile.size,
          fileHash,
          storagePath,
          downloadUrl,
          titleAr: titleAr.trim(),
          titleEn: (titleEn || titleAr).trim(),
          referenceNumber: referenceNumber.trim(),
          relatedPartyAr: relatedPartyAr.trim(),
          relatedPartyEn: relatedPartyEn.trim(),
          amount: Number(amount) || 0,
          currency: currency.trim() || 'EGP',
          date: documentDate.trim(),
          confidentiality,
          summaryAr: summaryAr.trim(),
          summaryEn: summaryEn.trim(),
          ocrTextAr: ocrTextAr.trim(),
          ocrTextEn: ocrTextEn.trim(),
          keywords: parsedKeywords,
          pageCount: 1,
          previewHtml,
          previewSheets,
        });
      }

      // Submission committed — clear ref so cleanup doesn't delete submitted file
      draftStoragePathRef.current = '';
      resetWizardState();
      setEditingDocument(null);
      setIsUploadModalOpen(false);
    } catch (err: any) {
      setSubmitError(
        err?.message ||
          (language === 'ar'
            ? 'تعذر حفظ الوثيقة في قاعدة البيانات.'
            : 'Failed to submit document to Firestore.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const canStartOcr = !!selectedCategory && !!selectedFile && !!fileHash && !validationError;
  const activePreviewUrl = objectUrl || downloadUrl;
  const categoryMeta = selectedCategory ? getCategoryMeta(selectedCategory) : null;
  const workflowPreview = selectedCategory ? buildWorkflowForCategory(selectedCategory).workflow : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md">
      <div
        className={`w-full max-w-5xl max-h-[92vh] rounded-3xl border overflow-hidden shadow-2xl flex flex-col ${
          theme === 'dark'
            ? 'bg-[#081513] border-[#24382D] text-[#E6ECE8]'
            : 'bg-white border-[#DCE3DC] text-[#29352E]'
        }`}
      >
        {/* Header */}
        <div
          className={`p-5 border-b flex items-center justify-between ${
            theme === 'dark' ? 'border-[#24382D] bg-[#0B1916]' : 'border-[#DCE3DC] bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#176B45] to-[#25A66A] text-white flex items-center justify-center shadow-lg">
              {isEditRejectedMode ? <Edit3 className="w-5 h-5" /> : <Upload className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-base font-black">
                {isEditRejectedMode
                  ? language === 'ar'
                    ? 'تعديل وإعادة إرسال الوثيقة المرفوضة'
                    : 'Edit & Resubmit Rejected Document'
                  : t.uploadTitle}
              </h2>
              <p className="text-xs text-slate-400">
                {language === 'ar'
                  ? 'Firebase Storage + Gemini 4 Hydrogen OCR + ترقيم أرشيفي تسلسلي فعلي'
                  : 'Firebase Storage + Gemini 4 Hydrogen OCR + Sequential Database Numbering'}
              </p>
            </div>
          </div>

          <button
            onClick={handleCancelWizard}
            className="p-2 rounded-xl hover:bg-rose-500/15 text-slate-400 hover:text-rose-400 cursor-pointer"
            title={t.cancel}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stepper */}
        <div
          className={`px-6 py-3 border-b grid grid-cols-4 gap-2 text-xs ${
            theme === 'dark' ? 'border-[#24382D] bg-black/20' : 'border-[#DCE3DC] bg-slate-50'
          }`}
        >
          {[
            { num: 1, label: t.uploadStep1 },
            { num: 2, label: t.uploadStep2 },
            { num: 3, label: t.uploadStep3 },
            { num: 4, label: t.uploadStep4 },
          ].map((s) => (
            <div key={s.num} className="flex flex-col items-center gap-1">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] ${
                  step >= s.num ? 'bg-[#176B45] text-white' : 'bg-slate-700/40 text-slate-400'
                }`}
              >
                {step > s.num ? <CheckCircle2 className="w-4 h-4" /> : s.num}
              </div>
              <span
                className={`text-[10px] sm:text-[11px] font-bold text-center ${
                  step === s.num ? 'text-[#25A66A]' : 'text-slate-400'
                }`}
              >
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Rejection Alert when editing a rejected doc */}
          {isEditRejectedMode && editingDocument?.rejectionReason && (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">
                  {language === 'ar' ? 'سبب الرفض المسجل من المراجع:' : 'Reviewer Rejection Reason:'}
                </div>
                <p className="mt-1">{editingDocument.rejectionReason}</p>
              </div>
            </div>
          )}

          {/* STEP 1: CATEGORY & FILE */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold mb-2">
                  {language === 'ar' ? '1. اختر تصنيف الوثيقة *' : '1. Select Document Category *'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {ARCHIVE_CATEGORIES.map((cat) => {
                    const selected = selectedCategory === cat.id;
                    return (
                      <button
                        type="button"
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`p-3 rounded-xl border text-start transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#176B45]/20 border-[#25A66A] ring-2 ring-[#25A66A]/40'
                            : theme === 'dark'
                              ? 'bg-[#101D19] border-[#24382D] hover:border-[#25A66A]/50'
                              : 'bg-slate-50 border-[#DCE3DC] hover:border-[#176B45]/50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#D4AF37]/15 text-[#D4AF37]">
                            {cat.code}
                          </span>
                          {selected && <CheckCircle2 className="w-4 h-4 text-[#25A66A]" />}
                        </div>
                        <div className="text-xs font-bold">
                          {language === 'ar' ? cat.nameAr : cat.nameEn}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-2">
                  {language === 'ar' ? '2. اختر ملف الوثيقة للرفع *' : '2. Select Document File *'}
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,image/jpeg,image/png"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFileChosen(f);
                  }}
                  className="hidden"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const f = e.dataTransfer.files?.[0];
                    if (f) handleFileChosen(f);
                  }}
                  className={`p-8 rounded-2xl border-2 border-dashed text-center cursor-pointer transition-all ${
                    isDragging
                      ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                      : theme === 'dark'
                        ? 'border-[#24382D] hover:border-[#25A66A] bg-[#0B1916]'
                        : 'border-[#CBD5E1] hover:border-[#176B45] bg-slate-50'
                  }`}
                >
                  <Upload className="w-10 h-10 mx-auto mb-3 text-[#25A66A]" />
                  <p className="text-sm font-bold">{t.dropFilesHere}</p>
                  <p className="text-xs text-slate-400 mt-1">{t.supportedFormats}</p>
                </div>

                {validationError && (
                  <div className="mt-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{validationError}</span>
                  </div>
                )}

                {selectedFile && !validationError && (
                  <div
                    className={`mt-3 p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                      theme === 'dark' ? 'bg-[#101D19] border-[#25A66A]/40' : 'bg-emerald-50 border-emerald-200'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className="w-5 h-5 text-[#25A66A] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{selectedFile.name}</div>
                        <div className="text-[11px] font-mono text-slate-400">
                          {formatFileSize(selectedFile.size)} • {fileType.toUpperCase()}
                          {fileHash ? ` • SHA-256: ${fileHash.slice(0, 12)}...` : ''}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null);
                        setFileHash('');
                        setDuplicateDoc(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="text-xs font-bold text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'إزالة' : 'Remove'}</span>
                    </button>
                  </div>
                )}

                {duplicateDoc && (
                  <div className="mt-3 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-300 text-xs flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                      <div>
                        <span className="font-bold">
                          {language === 'ar'
                            ? `تنبيه: يوجد ملف مطابق مسجل مسبقاً (${duplicateDoc.archivalCode})`
                            : `Duplicate Warning: Identical file hash already archived (${duplicateDoc.archivalCode})`}
                        </span>
                        <div className="text-[11px] opacity-85 mt-0.5">
                          {language === 'ar' ? duplicateDoc.titleAr : duplicateDoc.titleEn}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDocument(duplicateDoc);
                        handleCancelWizard();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'عرض الوثيقة الموجودة' : 'View Existing Document'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 2: REAL UPLOAD + REAL OCR */}
          {step === 2 && (
            <div className="py-10 max-w-xl mx-auto text-center space-y-5">
              {ocrPhase !== 'error' ? (
                <>
                  <RefreshCw className="w-10 h-10 mx-auto text-[#25A66A] animate-spin" />
                  <h3 className="text-sm font-bold">
                    {ocrPhase === 'uploading'
                      ? language === 'ar'
                        ? 'جارٍ رفع الملف إلى Firebase Storage...'
                        : 'Uploading file to Firebase Storage...'
                      : language === 'ar'
                        ? 'جارٍ استخراج النصوص والبيانات بواسطة Gemini OCR...'
                        : 'Running real bilingual Gemini OCR extraction...'}
                  </h3>

                  <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#176B45] to-[#D4AF37] transition-all duration-200"
                      style={{ width: `${ocrPhase === 'uploading' ? uploadProgress : 100}%` }}
                    />
                  </div>
                  <div className="text-xs font-mono text-slate-400">
                    {ocrPhase === 'uploading'
                      ? `${uploadProgress}% (${formatFileSize(uploadedBytes)} / ${formatFileSize(totalBytes)})`
                      : language === 'ar'
                        ? 'تم الرفع (100%) — جارٍ تحليل المحتوى...'
                        : 'Upload 100% — analyzing content...'}
                  </div>
                </>
              ) : (
                <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/30 space-y-4 text-start">
                  <div className="flex items-start gap-3 text-rose-400">
                    <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-bold">
                        {language === 'ar'
                          ? 'تعذر إكمال المعالجة التلقائية'
                          : 'Automatic Upload / OCR Failed'}
                      </div>
                      <p className="text-xs mt-1">{ocrError}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={runUploadAndOcr}
                      className="px-4 py-2 rounded-xl bg-[#176B45] text-white text-xs font-bold cursor-pointer"
                    >
                      {language === 'ar' ? 'إعادة المحاولة' : 'Retry'}
                    </button>
                    <button
                      type="button"
                      onClick={handleEnterManually}
                      className="px-4 py-2 rounded-xl border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-bold cursor-pointer"
                    >
                      {language === 'ar' ? 'إدخال البيانات يدوياً' : 'Enter data manually'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: REVIEW & EDIT + REAL FILE PREVIEW */}
          {step === 3 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Metadata Form */}
              <div className="space-y-3">
                {formError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold">
                    {formError}
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold mb-1">
                    {language === 'ar' ? 'العنوان بالعربية *' : 'Arabic Title *'}
                  </label>
                  <input
                    type="text"
                    value={titleAr}
                    onChange={(e) => setTitleAr(e.target.value)}
                    placeholder={language === 'ar' ? 'أدخل عنوان الوثيقة' : 'Enter Arabic title'}
                    className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                      theme === 'dark' ? 'bg-[#101D19] border-[#24382D] text-white' : 'bg-white border-[#CBD5E1]'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold mb-1">
                    {language === 'ar' ? 'العنوان بالإنجليزية' : 'English Title'}
                  </label>
                  <input
                    type="text"
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                      theme === 'dark' ? 'bg-[#101D19] border-[#24382D] text-white' : 'bg-white border-[#CBD5E1]'
                    }`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold mb-1">{t.referenceNumber}</label>
                    <input
                      type="text"
                      value={referenceNumber}
                      onChange={(e) => setReferenceNumber(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                        theme === 'dark' ? 'bg-[#101D19] border-[#24382D] text-white' : 'bg-white border-[#CBD5E1]'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold mb-1">{t.date}</label>
                    <input
                      type="date"
                      value={documentDate}
                      onChange={(e) => setDocumentDate(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                        theme === 'dark' ? 'bg-[#101D19] border-[#24382D] text-white' : 'bg-white border-[#CBD5E1]'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold mb-1">
                      {language === 'ar' ? 'الجهة / الطرف (عربي)' : 'Counterparty (AR)'}
                    </label>
                    <input
                      type="text"
                      value={relatedPartyAr}
                      onChange={(e) => setRelatedPartyAr(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                        theme === 'dark' ? 'bg-[#101D19] border-[#24382D] text-white' : 'bg-white border-[#CBD5E1]'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold mb-1">
                      {language === 'ar' ? 'الجهة / الطرف (إنجليزي)' : 'Counterparty (EN)'}
                    </label>
                    <input
                      type="text"
                      value={relatedPartyEn}
                      onChange={(e) => setRelatedPartyEn(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                        theme === 'dark' ? 'bg-[#101D19] border-[#24382D] text-white' : 'bg-white border-[#CBD5E1]'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold mb-1">{t.amount}</label>
                    <input
                      type="number"
                      min={0}
                      value={amount}
                      onChange={(e) => setAmount(Number(e.target.value) || 0)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs font-mono outline-none ${
                        theme === 'dark' ? 'bg-[#101D19] border-[#24382D] text-white' : 'bg-white border-[#CBD5E1]'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold mb-1">
                      {language === 'ar' ? 'العملة' : 'Currency'}
                    </label>
                    <input
                      type="text"
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs font-mono outline-none ${
                        theme === 'dark' ? 'bg-[#101D19] border-[#24382D] text-white' : 'bg-white border-[#CBD5E1]'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold mb-1">{t.confidentiality} *</label>
                    <select
                      value={confidentiality}
                      onChange={(e) => setConfidentiality(e.target.value as ConfidentialityLevel)}
                      className={`w-full px-2 py-2 rounded-xl border text-xs outline-none ${
                        theme === 'dark' ? 'bg-[#101D19] border-[#24382D] text-white' : 'bg-white border-[#CBD5E1]'
                      }`}
                    >
                      <option value="normal">{t.conf_normal}</option>
                      <option value="confidential">{t.conf_confidential}</option>
                      <option value="top_secret">{t.conf_top_secret}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold mb-1">
                    {language === 'ar' ? 'الملخص (عربي)' : 'Summary (AR)'}
                  </label>
                  <textarea
                    rows={2}
                    value={summaryAr}
                    onChange={(e) => setSummaryAr(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                      theme === 'dark' ? 'bg-[#101D19] border-[#24382D] text-white' : 'bg-white border-[#CBD5E1]'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold mb-1">
                    {language === 'ar' ? 'النص المستخرج (OCR)' : 'Extracted OCR Text'}
                  </label>
                  <textarea
                    rows={4}
                    value={ocrTextAr || ocrTextEn}
                    onChange={(e) => setOcrTextAr(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs outline-none font-mono ${
                      theme === 'dark' ? 'bg-[#101D19] border-[#24382D] text-white' : 'bg-white border-[#CBD5E1]'
                    }`}
                  />
                </div>
              </div>

              {/* Real Uploaded File Preview */}
              <div className="h-[460px] flex flex-col">
                <div className="text-[11px] font-bold mb-1 flex items-center justify-between">
                  <span>{t.docPreview}</span>
                  <span className="font-mono text-slate-400">{selectedFile?.name || editingDocument?.fileName}</span>
                </div>
                <div className="flex-1 min-h-0">
                  {fileType === 'pdf' && (
                    <PdfCanvasViewer
                      url={activePreviewUrl}
                      fileName={selectedFile?.name || editingDocument?.fileName}
                      theme={theme}
                    />
                  )}
                  {fileType === 'image' && (
                    <ImageEditorViewer
                      imageUrl={activePreviewUrl}
                      fileName={selectedFile?.name || editingDocument?.fileName}
                      titleAr={titleAr}
                      archivalCode=""
                      theme={theme}
                    />
                  )}
                  {fileType === 'docx' && (
                    <DocxEditorViewer
                      htmlContent={previewHtml}
                      plainText={ocrTextAr}
                      downloadUrl={activePreviewUrl}
                      fileName={selectedFile?.name || editingDocument?.fileName}
                      titleAr={titleAr}
                      archivalCode=""
                      theme={theme}
                    />
                  )}
                  {fileType === 'xlsx' && (
                    <XlsxEditorViewer
                      sheets={previewSheets}
                      downloadUrl={activePreviewUrl}
                      fileName={selectedFile?.name || editingDocument?.fileName}
                      titleAr={titleAr}
                      archivalCode=""
                      theme={theme}
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: CONFIRMATION & SEQUENTIAL NUMBERING NOTICE */}
          {step === 4 && (
            <div className="max-w-2xl mx-auto space-y-5">
              <div
                className={`p-5 rounded-2xl border space-y-3 ${
                  theme === 'dark' ? 'bg-[#101D19] border-[#24382D]' : 'bg-slate-50 border-[#DCE3DC]'
                }`}
              >
                <div className="flex items-center gap-2 text-[#D4AF37] font-bold text-xs">
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {isEditRejectedMode
                      ? `${t.archivalCode}: ${editingDocument?.archivalCode}`
                      : t.generatedCode}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
                  <div>
                    <span className="text-slate-400">{t.category}: </span>
                    <span className="font-bold">
                      {categoryMeta ? (language === 'ar' ? categoryMeta.nameAr : categoryMeta.nameEn) : ''}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">{t.title}: </span>
                    <span className="font-bold">{titleAr}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">{t.referenceNumber}: </span>
                    <span className="font-mono">{referenceNumber || '—'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">{t.amount}: </span>
                    <span className="font-mono font-bold">
                      {Number(amount || 0).toLocaleString()} {currency || 'EGP'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">{t.relatedParty}: </span>
                    <span>{relatedPartyAr || relatedPartyEn || '—'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">{t.confidentiality}: </span>
                    <span>{confidentiality}</span>
                  </div>
                </div>
              </div>

              <div
                className={`p-4 rounded-2xl border text-xs space-y-2 ${
                  theme === 'dark' ? 'bg-[#0B1916] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
                }`}
              >
                <div className="font-bold">{t.workflowStage}</div>
                <div className="flex flex-wrap items-center gap-2">
                  {workflowPreview.map((w, idx) => (
                    <span
                      key={w.stepNumber}
                      className="px-3 py-1 rounded-lg bg-[#176B45]/15 border border-[#176B45]/30 text-[#25A66A] font-bold"
                    >
                      {idx + 1}. {language === 'ar' ? w.roleNameAr : w.roleNameEn}
                    </span>
                  ))}
                </div>
              </div>

              {submitError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold">
                  {submitError}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div
          className={`p-4 border-t flex items-center justify-between gap-3 ${
            theme === 'dark' ? 'border-[#24382D] bg-[#0B1916]' : 'border-[#DCE3DC] bg-slate-50'
          }`}
        >
          <button
            type="button"
            onClick={handleCancelWizard}
            className="px-4 py-2 rounded-xl border border-slate-500/30 text-xs font-bold hover:bg-rose-500/10 hover:text-rose-400 cursor-pointer"
          >
            {t.cancel}
          </button>

          <div className="flex items-center gap-2">
            {step === 1 && !isEditRejectedMode && (
              <button
                type="button"
                disabled={!canStartOcr}
                onClick={runUploadAndOcr}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#176B45] to-[#25A66A] text-white font-bold text-xs flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{language === 'ar' ? 'ابدأ الاستخراج (OCR)' : 'Start OCR'}</span>
              </button>
            )}

            {step === 3 && (
              <>
                {!isEditRejectedMode && (
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2 rounded-xl border border-[#24382D] text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    {language === 'ar' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                    <span>{language === 'ar' ? 'رجوع' : 'Back'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleValidateAndGoToStep4}
                  className="px-5 py-2.5 rounded-xl bg-[#176B45] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{language === 'ar' ? 'التالي: التأكيد' : 'Next: Confirm'}</span>
                  {language === 'ar' ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                </button>
              </>
            )}

            {step === 4 && (
              <>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setStep(3)}
                  className="px-4 py-2 rounded-xl border border-[#24382D] text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  {language === 'ar' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                  <span>{language === 'ar' ? 'تعديل البيانات' : 'Back to Edit'}</span>
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleConfirmAndSubmit}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#B18A35] to-[#D4AF37] text-slate-950 font-black text-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>{t.finishUpload}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
