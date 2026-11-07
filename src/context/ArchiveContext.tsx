/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  ArchiveDocument, 
  User, 
  SystemSettings, 
  AuditLogItem, 
  SystemNotification,
  DocumentCategory,
  CategoryCode
} from '../types';
import { 
  INITIAL_DOCUMENTS, 
  SYSTEM_USERS, 
  INITIAL_SETTINGS, 
  INITIAL_AUDIT_LOGS, 
  INITIAL_NOTIFICATIONS, 
  FOUNDER_USER 
} from '../data/initialData';
import { translations } from '../locales/translations';

interface ArchiveContextType {
  language: 'ar' | 'en';
  setLanguage: (lang: 'ar' | 'en') => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  t: typeof translations['ar'];
  
  // Navigation
  activePage: string;
  setActivePage: (page: string) => void;
  
  // User & RBAC
  currentUser: User;
  users: User[];
  setCurrentUserById: (id: string) => void;
  addUser: (user: User) => void;
  
  // Documents
  documents: ArchiveDocument[];
  activeDocuments: ArchiveDocument[];
  deletedDocuments: ArchiveDocument[];
  selectedDocument: ArchiveDocument | null;
  setSelectedDocument: (doc: ArchiveDocument | null) => void;
  
  // Modals & UI
  isUploadModalOpen: boolean;
  setIsUploadModalOpen: (open: boolean) => void;
  isPdfModalOpen: boolean;
  setIsPdfModalOpen: (open: boolean) => void;
  selectedPdfPage: number;
  setSelectedPdfPage: (page: number) => void;
  isMobileSidebarOpen: boolean;
  setIsMobileSidebarOpen: (open: boolean) => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (collapsed: boolean | ((prev: boolean) => boolean)) => void;
  toggleSidebarCollapsed: () => void;
  
  // Search
  globalSearchQuery: string;
  setGlobalSearchQuery: (q: string) => void;
  
  // Actions
  addDocument: (doc: Omit<ArchiveDocument, 'id' | 'archivalCode' | 'createdAt' | 'updatedAt' | 'version' | 'isDeleted'>) => ArchiveDocument;
  updateDocument: (id: string, updates: Partial<ArchiveDocument>) => void;
  updateDocumentMetadata: (id: string, updates: Partial<ArchiveDocument>) => Promise<{ success: boolean; document?: ArchiveDocument }>;
  saveNewVersion: (
    docId: string, 
    payload: { 
      changeSummaryAr: string; 
      changeSummaryEn?: string; 
      metadataUpdates?: Partial<ArchiveDocument>; 
      contentData?: any; 
      ocrTextAr?: string; 
    }
  ) => Promise<{ success: boolean; versionNumber?: number; message?: string }>;
  restoreVersion: (docId: string, versionNumber: number) => Promise<{ success: boolean; message?: string }>;
  softDeleteDocument: (id: string) => boolean;
  restoreDocument: (id: string) => void;
  permanentlyDeleteDocument: (id: string) => { success: boolean; reason?: string };
  approveWorkflowStep: (docId: string, comments?: string) => void;
  rejectWorkflowStep: (docId: string, comments?: string) => void;
  requestWorkflowRevision: (docId: string, comments?: string) => void;
  
  // Audit Logs & Notifications
  auditLogs: AuditLogItem[];
  logAuditAction: (action: Omit<AuditLogItem, 'id' | 'timestamp' | 'userId' | 'userNameAr' | 'userNameEn' | 'userRole' | 'ipAddress'>) => void;
  notifications: SystemNotification[];
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  
  // Settings
  settings: SystemSettings;
  updateSettings: (updates: Partial<SystemSettings>) => void;
  
  // Utilities
  generateArchivalCode: (category: DocumentCategory, year?: number) => string;
}

const ArchiveContext = createContext<ArchiveContextType | undefined>(undefined);

export const ArchiveProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Language State
  const [language, setLanguageState] = useState<'ar' | 'en'>(() => {
    const saved = localStorage.getItem('finarch_lang');
    return (saved === 'en' || saved === 'ar') ? saved : 'ar';
  });

  const setLanguage = (lang: 'ar' | 'en') => {
    setLanguageState(lang);
    localStorage.setItem('finarch_lang', lang);
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  };

  useEffect(() => {
    document.documentElement.setAttribute('lang', language);
    document.documentElement.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
  }, [language]);

  // 2. Theme State
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('finarch_theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('finarch_theme', next);
  };

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.style.backgroundColor = '#080D0B';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.backgroundColor = '#F0F3F0';
    }
  }, [theme]);

  // 3. Navigation State
  const [activePage, setActivePage] = useState<string>('dashboard');

  // 4. Users State
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('finarch_users');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return SYSTEM_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User>(() => {
    const savedId = localStorage.getItem('finarch_current_user_id');
    const found = users.find(u => u.id === savedId);
    return found || FOUNDER_USER;
  });

  const setCurrentUserById = (id: string) => {
    const found = users.find(u => u.id === id);
    if (found) {
      setCurrentUser(found);
      localStorage.setItem('finarch_current_user_id', id);
    }
  };

  const addUser = (newUser: User) => {
    const updated = [...users, newUser];
    setUsers(updated);
    localStorage.setItem('finarch_users', JSON.stringify(updated));
    logAuditAction({
      actionType: 'create',
      detailsAr: `إضافة مستخدم جديد للنظام: ${newUser.nameAr} بدور ${newUser.titleAr}`,
      detailsEn: `Created new user: ${newUser.nameEn} as ${newUser.titleEn}`,
      status: 'success',
    });
  };

  // 5. Settings State
  const [settings, setSettings] = useState<SystemSettings>(() => {
    const saved = localStorage.getItem('finarch_settings');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_SETTINGS;
  });

  const updateSettings = (updates: Partial<SystemSettings>) => {
    const updated = { ...settings, ...updates };
    setSettings(updated);
    localStorage.setItem('finarch_settings', JSON.stringify(updated));
    logAuditAction({
      actionType: 'setting_change',
      detailsAr: 'تحديث إعدادات النظام وقواعد الأرشفة',
      detailsEn: 'Updated system settings and archival policy',
      status: 'success',
    });
  };

  // 6. Documents State
  const [documents, setDocuments] = useState<ArchiveDocument[]>(() => {
    const saved = localStorage.getItem('finarch_documents');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_DOCUMENTS;
  });

  // Fetch persisted documents from server backend
  useEffect(() => {
    fetch('/api/documents')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.documents) && data.documents.length > 0) {
          setDocuments(data.documents);
        }
      })
      .catch(err => console.warn('Could not fetch server documents, using local seed:', err));
  }, []);

  useEffect(() => {
    localStorage.setItem('finarch_documents', JSON.stringify(documents));
  }, [documents]);

  const activeDocuments = documents.filter(d => !d.isDeleted);
  const deletedDocuments = documents.filter(d => d.isDeleted);

  // 7. Audit Logs & Notifications
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(() => {
    const saved = localStorage.getItem('finarch_audit_logs');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_AUDIT_LOGS;
  });

  const logAuditAction = (action: Omit<AuditLogItem, 'id' | 'timestamp' | 'userId' | 'userNameAr' | 'userNameEn' | 'userRole' | 'ipAddress'>) => {
    const now = new Date();
    const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    const newLog: AuditLogItem = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: formatted,
      userId: currentUser.id,
      userNameAr: currentUser.nameAr,
      userNameEn: currentUser.nameEn,
      userRole: currentUser.role,
      ipAddress: '197.38.12.84',
      ...action,
    };
    const updated = [newLog, ...auditLogs];
    setAuditLogs(updated);
    localStorage.setItem('finarch_audit_logs', JSON.stringify(updated));
  };

  const [notifications, setNotifications] = useState<SystemNotification[]>(() => {
    const saved = localStorage.getItem('finarch_notifications');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_NOTIFICATIONS;
  });

  const markNotificationAsRead = (id: string) => {
    const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    setNotifications(updated);
    localStorage.setItem('finarch_notifications', JSON.stringify(updated));
  };

  const markAllNotificationsAsRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    localStorage.setItem('finarch_notifications', JSON.stringify(updated));
  };

  // 8. Modals & Inspection State
  const [selectedDocument, setSelectedDocument] = useState<ArchiveDocument | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState<boolean>(false);
  const [selectedPdfPage, setSelectedPdfPage] = useState<number>(1);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const toggleSidebarCollapsed = () => {
    setIsSidebarCollapsed(prev => !prev);
  };
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');

  // 9. Archival Code Generator
  const generateArchivalCode = (category: DocumentCategory, year: number = new Date().getFullYear()): string => {
    const codeMap: Record<DocumentCategory, CategoryCode> = {
      contracts: 'CON',
      financial: 'FIN',
      invoices: 'INV',
      board_decisions: 'BOD',
      correspondence: 'COR',
      archive_registry: 'ARC',
    };
    const catCode = codeMap[category] || 'DOC';
    const sameCatDocs = documents.filter(d => d.category === category && d.year === year);
    const seq = String(sameCatDocs.length + 101).padStart(6, '0');
    return `${settings.archivalPrefix}-${catCode}-${year}-${seq}`;
  };

  // 10. Document Operations
  const addDocument = (docData: Omit<ArchiveDocument, 'id' | 'archivalCode' | 'createdAt' | 'updatedAt' | 'version' | 'isDeleted'>): ArchiveDocument => {
    const generatedCode = generateArchivalCode(docData.category, docData.year);
    const newDoc: ArchiveDocument = {
      ...docData,
      id: `doc_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      archivalCode: generatedCode,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1,
      isDeleted: false,
    };

    setDocuments(prev => [newDoc, ...prev]);

    logAuditAction({
      actionType: 'create',
      documentId: newDoc.id,
      documentCode: newDoc.archivalCode,
      detailsAr: `أرشفة وثيقة جديدة: ${newDoc.titleAr} بالرقم الأرشيفي ${newDoc.archivalCode}`,
      detailsEn: `Archived new document: ${newDoc.titleEn} (${newDoc.archivalCode})`,
      status: 'success',
    });

    // Generate System Notification
    const newNotif: SystemNotification = {
      id: `notif_${Date.now()}`,
      timestamp: 'الآن',
      type: 'upload',
      titleAr: 'وثيقة جديدة قيد المراجعة',
      titleEn: 'New Document Pending Review',
      messageAr: `تم رفع الوثيقة (${newDoc.archivalCode}) وتوجيهها إلى ${newDoc.currentAssigneeNameAr}.`,
      messageEn: `Document (${newDoc.archivalCode}) uploaded and routed to ${newDoc.currentAssigneeNameEn}.`,
      read: false,
      documentId: newDoc.id,
      priority: 'medium',
    };
    setNotifications(prev => [newNotif, ...prev]);

    return newDoc;
  };

  const updateDocument = (id: string, updates: Partial<ArchiveDocument>) => {
    setDocuments(prev => prev.map(d => {
      if (d.id === id) {
        return {
          ...d,
          ...updates,
          version: d.version + 1,
          updatedAt: new Date().toISOString(),
        };
      }
      return d;
    }));

    logAuditAction({
      actionType: 'update',
      documentId: id,
      detailsAr: `تحديث بيانات الوثيقة وإصدار نسخة رقمية جديدة`,
      detailsEn: `Updated document record and incremented version`,
      status: 'success',
    });
  };

  const updateDocumentMetadata = async (id: string, updates: Partial<ArchiveDocument>): Promise<{ success: boolean; document?: ArchiveDocument }> => {
    try {
      const res = await fetch(`/api/documents/${id}/metadata`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.document) {
          setDocuments(prev => prev.map(d => d.id === id ? data.document : d));
          if (selectedDocument && selectedDocument.id === id) {
            setSelectedDocument(data.document);
          }
          logAuditAction({
            actionType: 'update',
            documentId: id,
            documentCode: data.document.archivalCode,
            detailsAr: `تحديث البيانات الوصفية للوثيقة: ${data.document.titleAr}`,
            detailsEn: `Updated metadata for document ${data.document.titleEn}`,
            status: 'success',
          });
          return { success: true, document: data.document };
        }
      }
    } catch (err) {
      console.warn('Server metadata update failed, applying optimistic update:', err);
    }

    // Optimistic fallback
    const now = new Date().toISOString();
    setDocuments(prev => prev.map(d => d.id === id ? { ...d, ...updates, updatedAt: now } : d));
    if (selectedDocument && selectedDocument.id === id) {
      setSelectedDocument(prev => prev ? { ...prev, ...updates, updatedAt: now } : null);
    }
    return { success: true };
  };

  const saveNewVersion = async (
    docId: string,
    payload: {
      changeSummaryAr: string;
      changeSummaryEn?: string;
      metadataUpdates?: Partial<ArchiveDocument>;
      contentData?: any;
      ocrTextAr?: string;
    }
  ): Promise<{ success: boolean; versionNumber?: number; message?: string }> => {
    try {
      const res = await fetch(`/api/documents/${docId}/version`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          authorId: currentUser.id,
          authorNameAr: currentUser.nameAr,
          authorNameEn: currentUser.nameEn,
          authorRole: currentUser.role,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.document) {
          setDocuments(prev => prev.map(d => d.id === docId ? data.document : d));
          if (selectedDocument && selectedDocument.id === docId) {
            setSelectedDocument(data.document);
          }
          logAuditAction({
            actionType: 'update',
            documentId: docId,
            documentCode: data.document.archivalCode,
            detailsAr: `حفظ نسخة جديدة (الإصدار ${data.document.version}): ${payload.changeSummaryAr}`,
            detailsEn: `Created new version (v${data.document.version}): ${payload.changeSummaryEn || payload.changeSummaryAr}`,
            status: 'success',
          });
          return { success: true, versionNumber: data.document.version, message: data.message };
        }
      }
    } catch (err) {
      console.warn('Server version save failed, applying optimistic local versioning:', err);
    }

    // Optimistic fallback
    const target = documents.find(d => d.id === docId);
    if (!target) return { success: false, message: 'الوثيقة غير موجودة' };

    const newVerNum = (target.version || 1) + 1;
    const now = new Date().toISOString();
    const newVersionItem = {
      versionNumber: newVerNum,
      createdAt: now,
      authorId: currentUser.id,
      authorNameAr: currentUser.nameAr,
      authorNameEn: currentUser.nameEn,
      authorRole: currentUser.role,
      changeSummaryAr: payload.changeSummaryAr,
      changeSummaryEn: payload.changeSummaryEn || payload.changeSummaryAr,
      titleAr: payload.metadataUpdates?.titleAr || target.titleAr,
      titleEn: payload.metadataUpdates?.titleEn || target.titleEn,
      metadataSnapshot: {
        archivalCode: target.archivalCode,
        referenceNumber: target.referenceNumber,
        titleAr: target.titleAr,
        titleEn: target.titleEn,
        date: target.date,
        confidentiality: target.confidentiality,
        status: target.status,
        amount: target.amount,
        relatedPartyAr: target.relatedPartyAr,
      },
      contentSnapshot: typeof payload.contentData === 'string' ? payload.contentData : JSON.stringify(payload.contentData || ''),
      isOriginal: false,
    };

    const updatedDoc: ArchiveDocument = {
      ...target,
      ...(payload.metadataUpdates || {}),
      version: newVerNum,
      versions: [...(target.versions || []), newVersionItem],
      contentData: payload.contentData !== undefined ? payload.contentData : target.contentData,
      ocrTextAr: payload.ocrTextAr !== undefined ? payload.ocrTextAr : target.ocrTextAr,
      updatedAt: now,
    };

    setDocuments(prev => prev.map(d => d.id === docId ? updatedDoc : d));
    if (selectedDocument && selectedDocument.id === docId) {
      setSelectedDocument(updatedDoc);
    }

    logAuditAction({
      actionType: 'update',
      documentId: docId,
      documentCode: target.archivalCode,
      detailsAr: `حفظ نسخة جديدة (الإصدار ${newVerNum}): ${payload.changeSummaryAr}`,
      detailsEn: `Created new version (v${newVerNum}): ${payload.changeSummaryAr}`,
      status: 'success',
    });

    return { success: true, versionNumber: newVerNum, message: `تم حفظ النسخة الجديدة رقم ${newVerNum} بنجاح مع الاحتفاظ بالأصل` };
  };

  const restoreVersion = async (docId: string, versionNumber: number): Promise<{ success: boolean; message?: string }> => {
    try {
      const res = await fetch(`/api/documents/${docId}/restore-version`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetVersionNumber: versionNumber,
          authorNameAr: currentUser.nameAr,
          authorNameEn: currentUser.nameEn,
          authorRole: currentUser.role,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.document) {
          setDocuments(prev => prev.map(d => d.id === docId ? data.document : d));
          if (selectedDocument && selectedDocument.id === docId) {
            setSelectedDocument(data.document);
          }
          logAuditAction({
            actionType: 'restore',
            documentId: docId,
            documentCode: data.document.archivalCode,
            detailsAr: `استعادة النسخة السابقة رقم ${versionNumber}`,
            detailsEn: `Restored historical version v${versionNumber}`,
            status: 'success',
          });
          return { success: true, message: data.message };
        }
      }
    } catch (err) {
      console.warn('Server version restore failed, applying optimistic local restore:', err);
    }

    // Local fallback
    const target = documents.find(d => d.id === docId);
    if (!target) return { success: false, message: 'الوثيقة غير موجودة' };
    const targetVer = (target.versions || []).find(v => v.versionNumber === versionNumber);
    if (!targetVer) return { success: false, message: 'النسخة المطلوبة غير موجودة' };

    const restoredVerNum = (target.version || 1) + 1;
    const now = new Date().toISOString();
    const restoreLog = {
      versionNumber: restoredVerNum,
      createdAt: now,
      authorId: currentUser.id,
      authorNameAr: currentUser.nameAr,
      authorNameEn: currentUser.nameEn,
      authorRole: currentUser.role,
      changeSummaryAr: `استعادة البيانات من النسخة رقم ${versionNumber}`,
      changeSummaryEn: `Restored state from historical version ${versionNumber}`,
      titleAr: targetVer.titleAr || target.titleAr,
      titleEn: targetVer.titleEn || target.titleEn,
      metadataSnapshot: targetVer.metadataSnapshot || {},
      isOriginal: false,
    };

    const restoredDoc: ArchiveDocument = {
      ...target,
      ...(targetVer.metadataSnapshot || {}),
      version: restoredVerNum,
      versions: [...(target.versions || []), restoreLog],
      updatedAt: now,
    };

    setDocuments(prev => prev.map(d => d.id === docId ? restoredDoc : d));
    if (selectedDocument && selectedDocument.id === docId) {
      setSelectedDocument(restoredDoc);
    }

    return { success: true, message: `تمت استعادة النسخة رقم ${versionNumber} بنجاح` };
  };

  const softDeleteDocument = (id: string): boolean => {
    const target = documents.find(d => d.id === id);
    if (!target) return false;

    setDocuments(prev => prev.map(d => d.id === id ? { ...d, isDeleted: true, deletedAt: new Date().toISOString() } : d));

    logAuditAction({
      actionType: 'delete',
      documentId: target.id,
      documentCode: target.archivalCode,
      detailsAr: `نقل الوثيقة ${target.archivalCode} إلى سلة المحذوفات المؤقتة`,
      detailsEn: `Moved document ${target.archivalCode} to temporary trash bin`,
      status: 'warning',
    });

    return true;
  };

  const restoreDocument = (id: string) => {
    const target = documents.find(d => d.id === id);
    if (!target) return;

    setDocuments(prev => prev.map(d => d.id === id ? { ...d, isDeleted: false, deletedAt: undefined } : d));

    logAuditAction({
      actionType: 'restore',
      documentId: target.id,
      documentCode: target.archivalCode,
      detailsAr: `استعادة الوثيقة ${target.archivalCode} من سلة المحذوفات إلى الأرشيف النشط`,
      detailsEn: `Restored document ${target.archivalCode} from trash to active archive`,
      status: 'success',
    });
  };

  const permanentlyDeleteDocument = (id: string): { success: boolean; reason?: string } => {
    const target = documents.find(d => d.id === id);
    if (!target) return { success: false, reason: 'Document not found' };

    // Enforce Legal Hold Protection!
    if (target.isPermanentHold) {
      logAuditAction({
        actionType: 'delete',
        documentId: target.id,
        documentCode: target.archivalCode,
        detailsAr: `محاولة محظورة لحذف وثيقة مشمولة بسياسة الحفظ الدائم (Legal Hold): ${target.archivalCode}`,
        detailsEn: `Blocked attempt to delete record under statutory Legal Hold: ${target.archivalCode}`,
        status: 'failed',
      });
      return { 
        success: false, 
        reason: language === 'ar' 
          ? 'محظور إتلاف هذه الوثيقة نهائياً بموجب سياسة الحفظ القانوني الدائم (Legal Hold).' 
          : 'Permanent destruction forbidden under statutory compliance Legal Hold.' 
      };
    }

    if (!currentUser.canPermanentlyDelete) {
      return { 
        success: false, 
        reason: language === 'ar' 
          ? 'ليس لديك صلاحية الحذف النهائي من النظام.' 
          : 'Unauthorized: You do not possess permanent disposal clearance.' 
      };
    }

    setDocuments(prev => prev.filter(d => d.id !== id));

    logAuditAction({
      actionType: 'delete',
      documentId: target.id,
      documentCode: target.archivalCode,
      detailsAr: `إتلاف نهائي للوثيقة ${target.archivalCode} وفقاً للائحة الحفظ`,
      detailsEn: `Permanently destroyed document ${target.archivalCode} in compliance with retention schedule`,
      status: 'warning',
    });

    return { success: true };
  };

  const approveWorkflowStep = (docId: string, comments: string = '') => {
    const target = documents.find(d => d.id === docId);
    if (!target) return;

    const currentStepIndex = target.workflow.findIndex(w => w.status === 'pending');
    let nextWorkflow = [...target.workflow];
    let nextStatus = target.status;

    if (currentStepIndex !== -1) {
      nextWorkflow[currentStepIndex] = {
        ...nextWorkflow[currentStepIndex],
        status: 'approved',
        comments: comments || (language === 'ar' ? 'تمت الموافقة والاعتماد' : 'Approved'),
        updatedAt: new Date().toISOString(),
      };
      
      const hasMorePending = nextWorkflow.slice(currentStepIndex + 1).some(w => w.status === 'pending');
      if (!hasMorePending) {
        nextStatus = 'approved';
      }
    } else {
      nextStatus = 'approved';
    }

    updateDocument(docId, {
      workflow: nextWorkflow,
      status: nextStatus,
    });

    logAuditAction({
      actionType: 'approve',
      documentId: target.id,
      documentCode: target.archivalCode,
      detailsAr: `اعتماد الوثيقة ${target.archivalCode} بواسطة ${currentUser.nameAr} (${currentUser.titleAr})`,
      detailsEn: `Approved document ${target.archivalCode} by ${currentUser.nameEn} (${currentUser.titleEn})`,
      status: 'success',
    });
  };

  const rejectWorkflowStep = (docId: string, comments: string = '') => {
    const target = documents.find(d => d.id === docId);
    if (!target) return;

    const currentStepIndex = target.workflow.findIndex(w => w.status === 'pending');
    let nextWorkflow = [...target.workflow];

    if (currentStepIndex !== -1) {
      nextWorkflow[currentStepIndex] = {
        ...nextWorkflow[currentStepIndex],
        status: 'rejected',
        comments: comments || (language === 'ar' ? 'تم الرفض' : 'Rejected'),
        updatedAt: new Date().toISOString(),
      };
    }

    updateDocument(docId, {
      workflow: nextWorkflow,
      status: 'rejected',
    });

    logAuditAction({
      actionType: 'reject',
      documentId: target.id,
      documentCode: target.archivalCode,
      detailsAr: `رفض اعتماد الوثيقة ${target.archivalCode}: ${comments}`,
      detailsEn: `Rejected document ${target.archivalCode}: ${comments}`,
      status: 'warning',
    });
  };

  const requestWorkflowRevision = (docId: string, comments: string = '') => {
    const target = documents.find(d => d.id === docId);
    if (!target) return;

    const currentStepIndex = target.workflow.findIndex(w => w.status === 'pending');
    let nextWorkflow = [...target.workflow];

    if (currentStepIndex !== -1) {
      nextWorkflow[currentStepIndex] = {
        ...nextWorkflow[currentStepIndex],
        status: 'revision_requested',
        comments: comments || (language === 'ar' ? 'مطلوب تعديل' : 'Revision required'),
        updatedAt: new Date().toISOString(),
      };
    }

    updateDocument(docId, {
      workflow: nextWorkflow,
      status: 'revision_requested',
    });

    logAuditAction({
      actionType: 'revision_requested',
      documentId: target.id,
      documentCode: target.archivalCode,
      detailsAr: `طلب تعديل على الوثيقة ${target.archivalCode}: ${comments}`,
      detailsEn: `Requested revision on document ${target.archivalCode}: ${comments}`,
      status: 'warning',
    });
  };

  const t = translations[language];

  return (
    <ArchiveContext.Provider
      value={{
        language,
        setLanguage,
        theme,
        toggleTheme,
        t,
        activePage,
        setActivePage,
        currentUser,
        users,
        setCurrentUserById,
        addUser,
        documents,
        activeDocuments,
        deletedDocuments,
        selectedDocument,
        setSelectedDocument,
        isUploadModalOpen,
        setIsUploadModalOpen,
        isPdfModalOpen,
        setIsPdfModalOpen,
        selectedPdfPage,
        setSelectedPdfPage,
        isMobileSidebarOpen,
        setIsMobileSidebarOpen,
        isSidebarCollapsed,
        setIsSidebarCollapsed,
        toggleSidebarCollapsed,
        globalSearchQuery,
        setGlobalSearchQuery,
        addDocument,
        updateDocument,
        updateDocumentMetadata,
        saveNewVersion,
        restoreVersion,
        softDeleteDocument,
        restoreDocument,
        permanentlyDeleteDocument,
        approveWorkflowStep,
        rejectWorkflowStep,
        requestWorkflowRevision,
        auditLogs,
        logAuditAction,
        notifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        settings,
        updateSettings,
        generateArchivalCode,
      }}
    >
      {children}
    </ArchiveContext.Provider>
  );
};

export const useArchive = () => {
  const context = useContext(ArchiveContext);
  if (!context) {
    throw new Error('useArchive must be used within an ArchiveProvider');
  }
  return context;
};
