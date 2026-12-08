/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useArchive } from '../context/ArchiveContext';
import { Trash2, RotateCcw, ShieldAlert, Lock } from 'lucide-react';

export const TrashPage: React.FC = () => {
  const {
    t,
    language,
    theme,
    deletedDocuments,
    restoreDocument,
    permanentlyDeleteDocument,
    currentUser,
  } = useArchive();

  const [alertMessage, setAlertMessage] = useState<string>('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleRestore = async (id: string) => {
    setBusyId(id);
    try {
      await restoreDocument(id);
    } finally {
      setBusyId(null);
    }
  };

  const handlePermanentDelete = async (id: string, code: string) => {
    if (
      !window.confirm(
        language === 'ar'
          ? `حذف الوثيقة ${code} وملفها المرفق نهائياً من قاعدة البيانات؟ لا يمكن التراجع.`
          : `Permanently delete ${code} and its stored file? This cannot be undone.`
      )
    ) {
      return;
    }

    setBusyId(id);
    try {
      const res = await permanentlyDeleteDocument(id);
      if (!res.success && res.reason) {
        setAlertMessage(res.reason);
        setTimeout(() => setAlertMessage(''), 5000);
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Trash2 className="w-5 h-5 text-rose-500" />
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {t.trashTitle}
            </h1>
          </div>
          <p className="text-xs text-gray-400">{t.trashSubtitle}</p>
        </div>
      </div>

      {alertMessage && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{alertMessage}</span>
        </div>
      )}

      {deletedDocuments.length === 0 ? (
        <div
          className={`p-12 text-center rounded-3xl border ${
            theme === 'dark' ? 'bg-[#081513] border-[#1d3630]' : 'bg-white border-[#CBD5E1] shadow-sm'
          }`}
        >
          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-slate-100 dark:bg-gray-500/10 text-slate-500 dark:text-gray-400 flex items-center justify-center">
            <Trash2 className="w-7 h-7" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">{t.emptyTrash}</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {deletedDocuments.map((doc) => (
            <div
              key={doc.id}
              className={`p-6 rounded-3xl border space-y-4 ${
                theme === 'dark' ? 'bg-[#081513] border-[#1d3630]' : 'bg-white border-[#CBD5E1] shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
                  {doc.archivalCode}
                </span>
                {doc.isPermanentHold && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    <span>{t.legalHoldBadge}</span>
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                  {language === 'ar' ? doc.titleAr : doc.titleEn}
                </h3>
                <p className="text-xs text-slate-600 dark:text-gray-400">
                  {(language === 'ar' ? doc.relatedPartyAr : doc.relatedPartyEn) || doc.fileName}
                </p>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100 dark:border-[#132723]">
                <span className="text-[10px]">
                  {t.deletedAt}:{' '}
                  <b className="font-mono text-slate-800 dark:text-slate-200">
                    {doc.deletedAt?.split('T')[0] || doc.date}
                  </b>
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRestore(doc.id)}
                    disabled={busyId === doc.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A4E42] hover:bg-[#205D4E] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t.restoreDoc}</span>
                  </button>

                  {(currentUser?.role === 'admin' || currentUser?.canPermanentlyDelete) && (
                    <button
                      onClick={() => handlePermanentDelete(doc.id, doc.archivalCode)}
                      disabled={busyId === doc.id}
                      className="px-3 py-1.5 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      {t.permanentDelete}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
