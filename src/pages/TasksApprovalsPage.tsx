/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useArchive } from '../context/ArchiveContext';
import { 
  CheckSquare, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Clock, 
  FileText, 
  UserCheck, 
  ArrowUpRight 
} from 'lucide-react';

export const TasksApprovalsPage: React.FC = () => {
  const { 
    t, 
    language, 
    theme, 
    activeDocuments, 
    currentUser, 
    setSelectedDocument, 
    approveWorkflowStep, 
    rejectWorkflowStep, 
    requestWorkflowRevision 
  } = useArchive();

  const [activeTab, setActiveTab] = useState<'my' | 'all'>('my');
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [successToast, setSuccessToast] = useState<string>('');

  const pendingDocs = activeDocuments.filter(d => 
    d.status === 'under_review' || d.status === 'revision_requested'
  );

  const myTasks = pendingDocs.filter(d => {
    if (currentUser.role === 'admin') return true; // Founder/Admin can see all tasks
    return d.currentAssigneeRole === currentUser.role;
  });

  const displayList = activeTab === 'my' ? myTasks : pendingDocs;

  const handleAction = (docId: string, action: 'approve' | 'reject' | 'revision') => {
    const comment = commentInputs[docId] || '';
    if (action === 'approve') {
      approveWorkflowStep(docId, comment);
      setSuccessToast(t.approveSuccess);
    } else if (action === 'reject') {
      rejectWorkflowStep(docId, comment);
      setSuccessToast(t.rejectSuccess);
    } else {
      requestWorkflowRevision(docId, comment);
      setSuccessToast(t.revisionSuccess);
    }
    setCommentInputs(prev => ({ ...prev, [docId]: '' }));
    setTimeout(() => setSuccessToast(''), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <CheckSquare className="w-5 h-5 text-[#205D4E]" />
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {t.tasksTitle}
            </h1>
          </div>
          <p className="text-xs text-gray-400">{t.tasksSubtitle}</p>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('my')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'my'
                ? 'bg-[#176B45] text-white shadow-md'
                : 'bg-white dark:bg-[#132019] text-[#29352E] dark:text-[#A6B7AC] border border-[#DCE3DC] dark:border-[#24382D]'
            }`}
          >
            {t.myPendingTasks} ({myTasks.length})
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'all'
                ? 'bg-[#176B45] text-white shadow-md'
                : 'bg-white dark:bg-[#132019] text-[#29352E] dark:text-[#A6B7AC] border border-[#DCE3DC] dark:border-[#24382D]'
            }`}
          >
            {t.allWorkflowTasks} ({pendingDocs.length})
          </button>
        </div>
      </div>

      {successToast && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Tasks List */}
      {displayList.length === 0 ? (
        <div className={`p-12 text-center rounded-3xl border ${
          theme === 'dark' ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
        }`}>
          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-1">
            {language === 'ar' ? 'لا توجد مهام تدقيق معلقة حالياً' : 'All workflows up to date!'}
          </h3>
          <p className="text-xs text-gray-400 max-w-sm mx-auto">
            {language === 'ar' ? 'تمت معالجة واعتماد جميع مسارات التدقيق المسندة لدورك الوظيفي.' : 'No pending reviews assigned to your clearance tier.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayList.map((doc) => (
            <div
              key={doc.id}
              className={`p-6 rounded-3xl border transition-all space-y-4 ${
                theme === 'dark' ? 'bg-[#081513] border-[#1d3630]' : 'bg-white border-[#CBD5E1] shadow-sm'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg border ${
                    theme === 'dark'
                      ? 'bg-[#205D4E20] text-[#80e5cb] border-[#205D4E40]'
                      : 'bg-[#DCEDE2] text-[#0d3b30] border-[#a3d9bc]'
                  }`}>
                    {doc.archivalCode}
                  </span>
                  <span className="text-xs text-slate-500 font-mono">({doc.referenceNumber})</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                    {t.status_under_review}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-gray-400">
                  <UserCheck className="w-3.5 h-3.5 text-[#1A4E42]" />
                  <span>{t.currentAssignee}: <b className="text-slate-900 dark:text-gray-200">{language === 'ar' ? doc.currentAssigneeNameAr : doc.currentAssigneeNameEn}</b></span>
                </div>
              </div>

              <div>
                <h3 
                  onClick={() => setSelectedDocument(doc)}
                  className="text-base font-bold text-slate-900 dark:text-white hover:underline cursor-pointer"
                >
                  {language === 'ar' ? doc.titleAr : doc.titleEn}
                </h3>
                <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">
                  {language === 'ar' ? doc.summaryAr : doc.summaryEn}
                </p>
              </div>

              {/* Action Bar */}
              <div className={`p-4 rounded-2xl border space-y-3 ${
                theme === 'dark' ? 'bg-black/30 border-white/5' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
                  <input
                    type="text"
                    value={commentInputs[doc.id] || ''}
                    onChange={(e) => setCommentInputs({ ...commentInputs, [doc.id]: e.target.value })}
                    placeholder={t.addApprovalComment}
                    className={`flex-1 px-3 py-2 rounded-xl text-xs outline-none border transition-all ${
                      theme === 'dark'
                        ? 'bg-[#081513] border-[#1d3630] focus:border-[#205D4E] text-white placeholder-slate-500'
                        : 'bg-white border-[#CBD5E1] focus:border-[#1A4E42] text-slate-900 placeholder-slate-400 shadow-xs'
                    }`}
                  />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleAction(doc.id, 'approve')}
                      className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{t.approve}</span>
                    </button>
                    <button
                      onClick={() => handleAction(doc.id, 'revision')}
                      className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
                    >
                      <span>{t.requestRevision}</span>
                    </button>
                    <button
                      onClick={() => handleAction(doc.id, 'reject')}
                      className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
                    >
                      <span>{t.reject}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
