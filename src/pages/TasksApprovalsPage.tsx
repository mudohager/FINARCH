/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  CheckSquare,
  CheckCircle2,
  XCircle,
  Edit3,
  Eye,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { ArchiveDocument } from '../types';

export const TasksApprovalsPage: React.FC = () => {
  const {
    t,
    language,
    theme,
    currentUser,
    pendingReviewDocuments,
    mySubmissions,
    setSelectedDocument,
    setEditingDocument,
    setIsUploadModalOpen,
    approveWorkflowStep,
    rejectWorkflowStep,
  } = useArchive();

  const [activeTab, setActiveTab] = useState<'pending' | 'mine'>(
    currentUser?.role === 'employee' ? 'mine' : 'pending'
  );
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!currentUser) return null;

  const myQueueDocs = pendingReviewDocuments.filter((doc) => {
    if (currentUser.role === 'admin' || currentUser.role === 'board_chair') return true;
    return (
      doc.assignedReviewerRole === currentUser.role ||
      (currentUser.role === 'legal_advisor' && (doc.category === 'contracts' || doc.category === 'board_decisions')) ||
      (currentUser.role === 'accountant' && (doc.category === 'financial' || doc.category === 'invoices'))
    );
  });

  const displayList: ArchiveDocument[] = activeTab === 'pending' ? myQueueDocs : mySubmissions;

  const handleApprove = async (docId: string) => {
    setToast(null);
    try {
      await approveWorkflowStep(docId, commentInputs[docId] || '');
      setCommentInputs((prev) => ({ ...prev, [docId]: '' }));
      setToast({ type: 'success', text: t.approveSuccess });
    } catch (err: any) {
      setToast({ type: 'error', text: err?.message || 'Approval failed' });
    }
  };

  const handleReject = async (docId: string) => {
    setToast(null);
    const reason = (commentInputs[docId] || '').trim();
    if (reason.length < 3) {
      setToast({
        type: 'error',
        text:
          language === 'ar'
            ? 'يرجى كتابة سبب الرفض في خانة الملاحظات (3 أحرف على الأقل).'
            : 'Please enter a rejection comment (at least 3 characters).',
      });
      return;
    }
    try {
      await rejectWorkflowStep(docId, reason);
      setCommentInputs((prev) => ({ ...prev, [docId]: '' }));
      setToast({ type: 'success', text: t.rejectSuccess });
    } catch (err: any) {
      setToast({ type: 'error', text: err?.message || 'Rejection failed' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <CheckSquare className="w-5 h-5 text-[#25A66A]" />
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">{t.tasksTitle}</h1>
          </div>
          <p className="text-xs text-gray-400">{t.tasksSubtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'pending'
                ? 'bg-[#176B45] text-white shadow-md'
                : 'bg-white dark:bg-[#132019] text-[#29352E] dark:text-[#A6B7AC] border border-[#DCE3DC] dark:border-[#24382D]'
            }`}
          >
            {t.myPendingTasks} ({myQueueDocs.length})
          </button>
          <button
            onClick={() => setActiveTab('mine')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'mine'
                ? 'bg-[#176B45] text-white shadow-md'
                : 'bg-white dark:bg-[#132019] text-[#29352E] dark:text-[#A6B7AC] border border-[#DCE3DC] dark:border-[#24382D]'
            }`}
          >
            {t.allWorkflowTasks} ({mySubmissions.length})
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`p-4 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
            toast.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
          }`}
        >
          {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
          <span>{toast.text}</span>
        </div>
      )}

      {displayList.length === 0 ? (
        <div
          className={`p-12 text-center rounded-3xl border ${
            theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
          }`}
        >
          <Clock className="w-8 h-8 mx-auto mb-3 text-[#25A66A]" />
          <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-1">
            {activeTab === 'pending'
              ? language === 'ar'
                ? 'لا توجد وثائق بانتظار المراجعة حالياً'
                : 'No pending reviews right now'
              : language === 'ar'
                ? 'لم تقم برفع أي وثائق بعد'
                : 'You have not uploaded any documents yet'}
          </h3>
        </div>
      ) : (
        <div className="space-y-4">
          {displayList.map((doc) => {
            const canReviewDoc =
              doc.status === 'pending_review' &&
              (currentUser.role === 'admin' ||
                currentUser.role === 'board_chair' ||
                doc.assignedReviewerRole === currentUser.role ||
                (currentUser.role === 'legal_advisor' &&
                  (doc.category === 'contracts' || doc.category === 'board_decisions')) ||
                (currentUser.role === 'accountant' &&
                  (doc.category === 'financial' || doc.category === 'invoices')));

            return (
              <div
                key={doc.id}
                className={`p-6 rounded-3xl border space-y-4 ${
                  theme === 'dark' ? 'bg-[#081513] border-[#1d3630]' : 'bg-white border-[#CBD5E1] shadow-sm'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#205D4E]/20 text-[#25A66A] border border-[#205D4E]/40">
                      {doc.archivalCode}
                    </span>
                    {doc.referenceNumber && <span className="text-xs font-mono text-slate-400">({doc.referenceNumber})</span>}
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                        doc.status === 'approved'
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : doc.status === 'rejected'
                            ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                            : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                      }`}
                    >
                      {(t as any)[`status_${doc.status}`] || doc.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedDocument(doc)}
                      className="px-3 py-1.5 rounded-xl border border-[#24382D] text-xs font-bold flex items-center gap-1.5 hover:bg-[#176B45]/20 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#25A66A]" />
                      <span>{language === 'ar' ? 'معاينة الملف والبيانات' : 'Preview File & Details'}</span>
                    </button>

                    {doc.status === 'rejected' && doc.uploaderUid === currentUser.id && (
                      <button
                        onClick={() => {
                          setEditingDocument(doc);
                          setIsUploadModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>{language === 'ar' ? 'تعديل وإعادة إرسال' : 'Edit & Resubmit'}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">
                    {language === 'ar' ? doc.titleAr : doc.titleEn || doc.titleAr}
                  </h3>
                  {(doc.summaryAr || doc.summaryEn) && (
                    <p className="text-xs text-slate-400 mt-1">
                      {language === 'ar' ? doc.summaryAr || doc.summaryEn : doc.summaryEn || doc.summaryAr}
                    </p>
                  )}
                  <div className="text-[11px] font-mono text-slate-400 mt-2">
                    {doc.fileName} • {(doc.amount || 0).toLocaleString()} {doc.currency || 'EGP'} •{' '}
                    {language === 'ar' ? doc.uploaderNameAr : doc.uploaderNameEn}
                  </div>
                </div>

                {doc.status === 'rejected' && doc.rejectionReason && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      <strong>{language === 'ar' ? 'سبب الرفض: ' : 'Rejection reason: '}</strong>
                      {doc.rejectionReason}
                    </span>
                  </div>
                )}

                {canReviewDoc && (
                  <div
                    className={`p-4 rounded-2xl border space-y-3 ${
                      theme === 'dark' ? 'bg-black/30 border-white/10' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <input
                        type="text"
                        value={commentInputs[doc.id] || ''}
                        onChange={(e) => setCommentInputs({ ...commentInputs, [doc.id]: e.target.value })}
                        placeholder={t.addApprovalComment}
                        className={`flex-1 px-3 py-2 rounded-xl text-xs outline-none border ${
                          theme === 'dark' ? 'bg-[#081513] border-[#1d3630] text-white' : 'bg-white border-[#CBD5E1]'
                        }`}
                      />
                      <button
                        onClick={() => handleApprove(doc.id)}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t.approve}</span>
                      </button>
                      <button
                        onClick={() => handleReject(doc.id)}
                        className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{t.reject}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
