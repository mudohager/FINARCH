/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  X,
  Printer,
  Download,
  FileText,
  CheckCircle2,
  XCircle,
  Edit3,
  Clock,
  ShieldAlert,
  Lock,
  Save,
} from 'lucide-react';
import { useArchive } from '../../context/ArchiveContext';
import { ConfidentialityLevel, ParsedSheet } from '../../types';
import { formatFileSize } from '../../utils/fileProcessing';
import { PdfCanvasViewer } from '../document/PdfCanvasViewer';
import { ImageEditorViewer } from '../document/ImageEditorViewer';
import { DocxEditorViewer } from '../document/DocxEditorViewer';
import { XlsxEditorViewer } from '../document/XlsxEditorViewer';

export const UnifiedDocumentViewerModal: React.FC = () => {
  const {
    selectedDocument,
    setSelectedDocument,
    currentUser,
    language,
    theme,
    t,
    loadDocumentPreview,
    logDocumentView,
    logDocumentDownload,
    approveWorkflowStep,
    rejectWorkflowStep,
    updateDocumentMetadata,
    setEditingDocument,
    setIsUploadModalOpen,
  } = useArchive();

  const [activeSideTab, setActiveSideTab] = useState<'metadata' | 'workflow' | 'history' | 'ocr'>('metadata');
  const [previewHtml, setPreviewHtml] = useState<string>('');
  const [previewSheets, setPreviewSheets] = useState<ParsedSheet[]>([]);
  const [isEditingMeta, setIsEditingMeta] = useState<boolean>(false);
  const [editTitleAr, setEditTitleAr] = useState<string>('');
  const [editRef, setEditRef] = useState<string>('');
  const [editAmount, setEditAmount] = useState<number>(0);
  const [editConf, setEditConf] = useState<ConfidentialityLevel>('normal');
  const [reviewComment, setReviewComment] = useState<string>('');
  const [actionError, setActionError] = useState<string>('');
  const [actionSuccess, setActionSuccess] = useState<string>('');

  const doc = selectedDocument;

  useEffect(() => {
    if (!doc) return;
    setIsEditingMeta(false);
    setEditTitleAr(doc.titleAr);
    setEditRef(doc.referenceNumber);
    setEditAmount(doc.amount || 0);
    setEditConf(doc.confidentiality);
    setReviewComment('');
    setActionError('');
    setActionSuccess('');
    setPreviewHtml('');
    setPreviewSheets([]);

    logDocumentView(doc);

    if (doc.fileType === 'docx' || doc.fileType === 'xlsx') {
      loadDocumentPreview(doc.id).then((prev) => {
        if (prev) {
          setPreviewHtml(prev.htmlContent);
          setPreviewSheets(prev.sheets);
        }
      });
    }
  }, [doc?.id]);

  if (!doc || !currentUser) return null;

  if (doc.confidentiality === 'top_secret' && !currentUser.canViewTopSecret && doc.uploaderUid !== currentUser.id) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <div className="w-full max-w-md p-6 rounded-2xl bg-[#0E1713] border border-rose-500/40 text-center space-y-4">
          <Lock className="w-10 h-10 mx-auto text-rose-400" />
          <h3 className="text-lg font-bold text-white">
            {language === 'ar' ? 'صلاحية غير كافية (سري للغاية)' : 'Insufficient Clearance (Top Secret)'}
          </h3>
          <button
            onClick={() => setSelectedDocument(null)}
            className="w-full py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    );
  }

  const canReview =
    doc.status === 'pending_review' &&
    (currentUser.role === 'admin' ||
      currentUser.role === 'board_chair' ||
      currentUser.role === doc.assignedReviewerRole ||
      (currentUser.role === 'legal_advisor' && (doc.category === 'contracts' || doc.category === 'board_decisions')) ||
      (currentUser.role === 'accountant' && (doc.category === 'financial' || doc.category === 'invoices')));

  const canEditRejected = doc.status === 'rejected' && doc.uploaderUid === currentUser.id;
  const isAdmin = currentUser.role === 'admin';

  const handleSaveAdminMetadata = async () => {
    setActionError('');
    try {
      await updateDocumentMetadata(doc.id, {
        titleAr: editTitleAr.trim() || doc.titleAr,
        referenceNumber: editRef.trim(),
        amount: Number(editAmount) || 0,
        confidentiality: editConf,
      });
      setIsEditingMeta(false);
      setActionSuccess(language === 'ar' ? 'تم تحديث البيانات الوصفية.' : 'Metadata updated.');
    } catch (err: any) {
      setActionError(err?.message || 'Update failed');
    }
  };

  const handleApprove = async () => {
    setActionError('');
    try {
      await approveWorkflowStep(doc.id, reviewComment);
      setReviewComment('');
      setActionSuccess(t.approveSuccess);
    } catch (err: any) {
      setActionError(err?.message || 'Approval failed');
    }
  };

  const handleReject = async () => {
    setActionError('');
    if (reviewComment.trim().length < 3) {
      setActionError(
        language === 'ar' ? 'يرجى كتابة سبب الرفض (3 أحرف على الأقل).' : 'Please enter rejection reason (min 3 chars).'
      );
      return;
    }
    try {
      await rejectWorkflowStep(doc.id, reviewComment);
      setReviewComment('');
      setActionSuccess(t.rejectSuccess);
    } catch (err: any) {
      setActionError(err?.message || 'Rejection failed');
    }
  };

  const statusBadgeClass =
    doc.status === 'approved' || doc.status === 'archived'
      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
      : doc.status === 'rejected'
        ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
        : 'bg-amber-500/15 text-amber-400 border-amber-500/30';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md">
      <div
        className={`w-full max-w-[96vw] xl:max-w-[1440px] h-[94vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden border ${
          theme === 'dark' ? 'bg-[#0A120E] border-[#24382D] text-[#A6B7AC]' : 'bg-[#F0F3F0] border-[#DCE3DC] text-[#29352E]'
        }`}
      >
        {/* Top Bar */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b ${
            theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
          }`}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-[#176B45]/20 text-[#25A66A] border border-[#176B45]/30">
                {doc.archivalCode}
              </span>
              {doc.referenceNumber && <span className="text-xs font-mono opacity-80">({doc.referenceNumber})</span>}
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusBadgeClass}`}>
                {(t as any)[`status_${doc.status}`] || doc.status}
              </span>
            </div>
            <h2 className="text-sm sm:text-base font-black text-gray-900 dark:text-white truncate mt-1">
              {language === 'ar' ? doc.titleAr : doc.titleEn || doc.titleAr}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {canEditRejected && (
              <button
                onClick={() => {
                  setEditingDocument(doc);
                  setSelectedDocument(null);
                  setIsUploadModalOpen(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'تعديل وإعادة إرسال' : 'Edit & Resubmit'}</span>
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => setIsEditingMeta((e) => !e)}
                className="px-3 py-2 rounded-xl border border-[#24382D] text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{t.edit}</span>
              </button>
            )}

            {doc.downloadUrl && (
              <a
                href={doc.downloadUrl}
                download={doc.fileName || 'document'}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => logDocumentDownload(doc)}
                className="px-3 py-2 rounded-xl bg-[#176B45] text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'تنزيل الملف' : 'Download'}</span>
              </a>
            )}

            <button onClick={() => window.print()} className="p-2 rounded-xl border border-[#24382D] cursor-pointer" title={t.print}>
              <Printer className="w-4 h-4" />
            </button>

            <button
              onClick={() => setSelectedDocument(null)}
              className="p-2 rounded-xl hover:bg-rose-500/20 text-rose-400 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Workspace Split */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* File Viewer Area */}
          <div className="flex-1 p-3 sm:p-4 overflow-hidden min-h-[360px]">
            {doc.fileType === 'pdf' && (
              <PdfCanvasViewer
                url={doc.downloadUrl}
                fileName={doc.fileName}
                archivalCode={doc.archivalCode}
                theme={theme}
                onDownload={() => logDocumentDownload(doc)}
              />
            )}
            {doc.fileType === 'image' && (
              <ImageEditorViewer
                imageUrl={doc.downloadUrl}
                fileName={doc.fileName}
                titleAr={doc.titleAr}
                archivalCode={doc.archivalCode}
                theme={theme}
                onDownload={() => logDocumentDownload(doc)}
              />
            )}
            {doc.fileType === 'docx' && (
              <DocxEditorViewer
                htmlContent={previewHtml}
                plainText={doc.ocrTextAr || doc.ocrTextEn}
                downloadUrl={doc.downloadUrl}
                fileName={doc.fileName}
                titleAr={doc.titleAr}
                archivalCode={doc.archivalCode}
                theme={theme}
                onDownload={() => logDocumentDownload(doc)}
              />
            )}
            {doc.fileType === 'xlsx' && (
              <XlsxEditorViewer
                sheets={previewSheets}
                downloadUrl={doc.downloadUrl}
                fileName={doc.fileName}
                titleAr={doc.titleAr}
                archivalCode={doc.archivalCode}
                theme={theme}
                onDownload={() => logDocumentDownload(doc)}
              />
            )}
          </div>

          {/* Right Inspection Panel */}
          <div
            className={`w-full lg:w-[400px] border-t lg:border-t-0 lg:border-s flex flex-col overflow-hidden ${
              theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
            }`}
          >
            {/* Side Tabs */}
            <div className="grid grid-cols-4 border-b border-[#24382D]/50 text-[11px] font-bold">
              {[
                { id: 'metadata', label: language === 'ar' ? 'البيانات' : 'Metadata' },
                { id: 'workflow', label: language === 'ar' ? 'الاعتماد' : 'Workflow' },
                { id: 'history', label: language === 'ar' ? 'السجل' : 'History' },
                { id: 'ocr', label: 'OCR' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveSideTab(tab.id as any)}
                  className={`py-2.5 border-b-2 transition-colors cursor-pointer ${
                    activeSideTab === tab.id
                      ? 'border-[#25A66A] text-[#25A66A]'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              {actionError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 font-bold">
                  {actionError}
                </div>
              )}
              {actionSuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold">
                  {actionSuccess}
                </div>
              )}

              {doc.status === 'rejected' && doc.rejectionReason && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4" />
                    <span>{language === 'ar' ? 'سبب الرفض:' : 'Rejection Reason:'}</span>
                  </div>
                  <p>{doc.rejectionReason}</p>
                </div>
              )}

              {activeSideTab === 'metadata' && (
                <div className="space-y-3">
                  {isEditingMeta ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editTitleAr}
                        onChange={(e) => setEditTitleAr(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#24382D] bg-[#132019] text-white"
                      />
                      <input
                        type="text"
                        value={editRef}
                        onChange={(e) => setEditRef(e.target.value)}
                        placeholder={t.referenceNumber}
                        className="w-full px-3 py-2 rounded-lg border border-[#24382D] bg-[#132019] text-white"
                      />
                      <input
                        type="number"
                        value={editAmount}
                        onChange={(e) => setEditAmount(Number(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-lg border border-[#24382D] bg-[#132019] text-white"
                      />
                      <select
                        value={editConf}
                        onChange={(e) => setEditConf(e.target.value as ConfidentialityLevel)}
                        className="w-full px-3 py-2 rounded-lg border border-[#24382D] bg-[#132019] text-white"
                      >
                        <option value="normal">{t.conf_normal}</option>
                        <option value="confidential">{t.conf_confidential}</option>
                        <option value="top_secret">{t.conf_top_secret}</option>
                      </select>
                      <button
                        onClick={handleSaveAdminMetadata}
                        className="w-full py-2 rounded-xl bg-[#176B45] text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Save className="w-4 h-4" />
                        <span>{t.save}</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <div className="text-[10px] text-slate-400">{t.department}</div>
                          <div className="font-bold">{language === 'ar' ? doc.departmentAr : doc.departmentEn}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400">{t.confidentiality}</div>
                          <div className="font-bold">{(t as any)[`conf_${doc.confidentiality}`]}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400">{t.relatedParty}</div>
                          <div className="font-bold">{(language === 'ar' ? doc.relatedPartyAr : doc.relatedPartyEn) || '—'}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400">{t.amount}</div>
                          <div className="font-mono font-bold">
                            {(doc.amount || 0).toLocaleString()} {doc.currency || 'EGP'}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400">{t.date}</div>
                          <div className="font-mono">{doc.date || doc.createdAt.slice(0, 10)}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400">
                            {language === 'ar' ? 'رافع الملف' : 'Uploaded By'}
                          </div>
                          <div>{language === 'ar' ? doc.uploaderNameAr : doc.uploaderNameEn}</div>
                        </div>
                      </div>

                      {(doc.summaryAr || doc.summaryEn) && (
                        <div className="p-3 rounded-xl bg-black/20 border border-[#24382D]/60 space-y-1">
                          <div className="text-[10px] font-bold text-[#D4AF37]">
                            {language === 'ar' ? 'الملخص' : 'Summary'}
                          </div>
                          <p className="leading-relaxed">{language === 'ar' ? doc.summaryAr || doc.summaryEn : doc.summaryEn || doc.summaryAr}</p>
                        </div>
                      )}

                      <div className="p-3 rounded-xl bg-black/20 border border-[#24382D]/60 space-y-1 font-mono text-[11px]">
                        <div className="text-slate-400">
                          {doc.fileName} • {formatFileSize(doc.fileSize)}
                        </div>
                        <div className="break-all text-[10px] text-[#25A66A]">SHA-256: {doc.fileHash}</div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {activeSideTab === 'workflow' && (
                <div className="space-y-3">
                  {(doc.workflow || []).map((step) => (
                    <div key={step.stepNumber} className="p-3 rounded-xl border border-[#24382D]/60 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold">
                          {step.stepNumber}. {language === 'ar' ? step.roleNameAr : step.roleNameEn}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            step.status === 'approved'
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : step.status === 'rejected'
                                ? 'bg-rose-500/15 text-rose-400'
                                : 'bg-amber-500/15 text-amber-400'
                          }`}
                        >
                          {step.status}
                        </span>
                      </div>
                      {step.comments && <p className="text-[11px] opacity-80">{step.comments}</p>}
                    </div>
                  ))}

                  {canReview && (
                    <div className="p-3 rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/5 space-y-2.5">
                      <textarea
                        rows={2}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder={t.addApprovalComment}
                        className="w-full px-3 py-2 rounded-lg border border-[#24382D] bg-[#080D0B] text-white text-xs outline-none"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleApprove}
                          className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{t.approve}</span>
                        </button>
                        <button
                          onClick={handleReject}
                          className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{t.reject}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeSideTab === 'history' && (
                <div className="space-y-2">
                  {(doc.statusHistory || []).map((entry, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl border border-[#24382D]/50 space-y-0.5">
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-[#25A66A]">{entry.action.toUpperCase()}</span>
                        <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {entry.timestamp.slice(0, 16).replace('T', ' ')}
                        </span>
                      </div>
                      <div className="text-[11px]">{language === 'ar' ? entry.actorNameAr : entry.actorNameEn}</div>
                      {entry.comment && <div className="text-[11px] opacity-80">{entry.comment}</div>}
                    </div>
                  ))}
                </div>
              )}

              {activeSideTab === 'ocr' && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-black/20 border border-[#24382D]/60">
                    <div className="text-[10px] font-bold text-[#25A66A] mb-1">
                      {language === 'ar' ? 'النص العربي المستخرج' : 'Extracted Arabic Text'}
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed">
                      {doc.ocrTextAr || '—'}
                    </pre>
                  </div>
                  {doc.ocrTextEn && (
                    <div className="p-3 rounded-xl bg-black/20 border border-[#24382D]/60" dir="ltr">
                      <div className="text-[10px] font-bold text-[#D4AF37] mb-1">Extracted English Text</div>
                      <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed">{doc.ocrTextEn}</pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
