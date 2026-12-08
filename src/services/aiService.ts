/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { ArchiveDocument } from '../types';
import {
  AiChatMessage,
  AiSettings,
  AiSourceCitation,
  AttachedFile,
  ConversationSession,
  DEFAULT_AI_SETTINGS,
} from '../types/ai';

export interface FinarchAiResponse {
  answer: string;
  sources: AiSourceCitation[];
  modelUsed: string;
  connectedToGemini: boolean;
  isOffTopic: boolean;
}

export const INSTITUTIONAL_BOUNDARY_MESSAGE_AR =
  'أنا FINARCH AI، مساعدك الذكي المتخصص في الأرشيف المالي والقانوني. أستند في إجاباتي على الوثائق الفعلية المعتمدة في الأرشيف.';

export const INSTITUTIONAL_BOUNDARY_MESSAGE_EN =
  'I am FINARCH AI, your financial and legal archive assistant grounded in verified archive documents.';

export function checkInstitutionalScope(prompt: string): { isAllowed: boolean } {
  const p = prompt.trim().toLowerCase();
  const offTopicTriggers = [
    'طبخ', 'طريقة عمل', 'ملوخية', 'كيكة', 'بيتزا', 'وصفة',
    'كأس العالم', 'مباراة', 'كرة قدم', 'ميسي', 'رونالدو', 'ريال مدريد', 'برشلونة', 'الدوري',
    'أفلام', 'مسلسلات', 'أغنية', 'نكتة', 'قصيدة حب', 'شعر غزل',
    'who won the world cup', 'recipe', 'cook', 'football', 'soccer', 'sing a song', 'poem',
  ];

  for (const trigger of offTopicTriggers) {
    if (p.includes(trigger)) {
      if (!p.includes('شركة') && !p.includes('عقد') && !p.includes('مالي') && !p.includes('أرشيف')) {
        return { isAllowed: false };
      }
    }
  }

  return { isAllowed: true };
}

export async function askFinarchAi(options: {
  message: string;
  history: AiChatMessage[];
  documents: ArchiveDocument[];
  attachments?: AttachedFile[];
  userRole?: string;
  userName?: string;
  language?: 'ar' | 'en';
  settings?: AiSettings;
}): Promise<FinarchAiResponse> {
  const {
    message,
    history,
    documents,
    attachments = [],
    userRole = 'employee',
    userName = 'User',
    language = 'ar',
    settings = DEFAULT_AI_SETTINGS,
  } = options;

  const scope = checkInstitutionalScope(message);
  if (!scope.isAllowed) {
    return {
      answer: language === 'ar' ? INSTITUTIONAL_BOUNDARY_MESSAGE_AR : INSTITUTIONAL_BOUNDARY_MESSAGE_EN,
      sources: [],
      modelUsed: 'finarch-guardrail',
      connectedToGemini: true,
      isOffTopic: true,
    };
  }

  const res = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      messages: history.map((h) => ({ role: h.role, content: h.content })),
      documents: documents.map((d) => ({
        id: d.id,
        archivalCode: d.archivalCode,
        referenceNumber: d.referenceNumber,
        titleAr: d.titleAr,
        titleEn: d.titleEn,
        category: d.category,
        amount: d.amount,
        currency: d.currency,
        relatedPartyAr: d.relatedPartyAr,
        relatedPartyEn: d.relatedPartyEn,
        date: d.date,
        summaryAr: d.summaryAr,
        summaryEn: d.summaryEn,
        confidentiality: d.confidentiality,
        status: d.status,
        ocrTextAr: d.ocrTextAr ? d.ocrTextAr.slice(0, 1200) : '',
      })),
      attachments: attachments.map((a) => ({
        id: a.id,
        name: a.name,
        size: a.size,
        type: a.type,
      })),
      userRole,
      userName,
      language,
      settings,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data?.error ||
        (language === 'ar'
          ? 'تعذر الاتصال بخدمة الذكاء الاصطناعي حالياً.'
          : 'Unable to reach Gemini AI service right now.')
    );
  }

  return {
    answer: data.answer || '',
    sources: Array.isArray(data.sources) ? data.sources : [],
    modelUsed: data.modelUsed || 'gemini-4-hydrogen',
    connectedToGemini: !!data.connectedToGemini,
    isOffTopic: !!data.isOffTopic,
  };
}

export async function loadUserConversations(uid: string): Promise<ConversationSession[]> {
  if (!uid) return [];
  const path = `users/${uid}/conversations`;
  try {
    const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: data.title || 'محادثة',
        messages: Array.isArray(data.messages) ? data.messages : [],
        isPinned: !!data.isPinned,
        isDeleted: !!data.isDeleted,
        createdAt: data.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
        updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveUserConversation(uid: string, session: ConversationSession): Promise<void> {
  if (!uid || !session?.id) return;
  const path = `users/${uid}/conversations/${session.id}`;
  try {
    const cleanMessages = session.messages.slice(-50).map((m) => ({
      id: m.id,
      role: m.role,
      content: (m.content || '').slice(0, 8000),
      timestamp: m.timestamp,
      sources: Array.isArray(m.sources) ? m.sources.slice(0, 10) : [],
    }));
    await setDoc(
      doc(db, 'users', uid, 'conversations', session.id),
      {
        id: session.id,
        ownerUid: uid,
        title: (session.title || 'محادثة').slice(0, 200),
        messages: cleanMessages,
        isPinned: !!session.isPinned,
        isDeleted: !!session.isDeleted,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteUserConversation(uid: string, sessionId: string): Promise<void> {
  if (!uid || !sessionId) return;
  const path = `users/${uid}/conversations/${sessionId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'conversations', sessionId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function generateSessionTitle(prompt: string): string {
  const clean = prompt.trim().replace(/[؟!?.,،]/g, '');
  const words = clean.split(/\s+/).slice(0, 5).join(' ');
  return words || 'محادثة جديدة';
}
