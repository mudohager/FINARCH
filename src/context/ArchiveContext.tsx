/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInAnonymously,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { deleteObject, ref } from 'firebase/storage';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isBootstrappedAdminEmail,
  OperationType,
  REQUIRE_LOGIN,
  storage,
} from '../firebase';
import {
  ArchiveDocument,
  AuditLogItem,
  CategoryCode,
  ConfidentialityLevel,
  DocumentCategory,
  ParsedSheet,
  StatusHistoryEntry,
  SupportedFileType,
  SystemNotification,
  SystemSettings,
  User,
  UserRole,
  WorkflowStep,
} from '../types';
import {
  buildWorkflowForCategory,
  DEFAULT_SETTINGS,
  getCategoryMeta,
} from '../data/initialData';
import { translations } from '../locales/translations';

export interface SubmitUploadedDocumentInput {
  docId: string;
  category: DocumentCategory;
  fileType: SupportedFileType;
  mimeType: string;
  fileName: string;
  fileSize: number;
  fileHash: string;
  storagePath: string;
  downloadUrl: string;
  titleAr: string;
  titleEn: string;
  referenceNumber: string;
  relatedPartyAr: string;
  relatedPartyEn: string;
  amount: number;
  currency: string;
  date: string;
  confidentiality: ConfidentialityLevel;
  summaryAr: string;
  summaryEn: string;
  ocrTextAr: string;
  ocrTextEn: string;
  keywords: string[];
  pageCount: number;
  previewHtml?: string;
  previewSheets?: ParsedSheet[];
}

interface ArchiveContextType {
  language: 'ar' | 'en';
  setLanguage: (lang: 'ar' | 'en') => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  t: typeof translations['ar'];

  // Auth State
  requireLogin: boolean;
  firebaseUser: FirebaseUser | null;
  authReady: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  changeUserPassword: (newPass: string) => Promise<void>;
  resetUserPasswordByAdmin: (targetUid: string, newPass: string) => Promise<void>;

  // Navigation
  activePage: string;
  setActivePage: (page: string) => void;

  // User & RBAC
  currentUser: User | null;
  users: User[];
  switchTestRole: (roleOrEmail: UserRole | string) => Promise<void>;
  updateUserRoleAndPermissions: (targetUid: string, updates: Partial<User>) => Promise<void>;
  addUserAccount: (input: {
    nameAr: string;
    nameEn: string;
    email: string;
    role: UserRole;
    departmentAr?: string;
    departmentEn?: string;
    status?: 'active' | 'disabled';
    avatarUrl?: string;
    canViewTopSecret?: boolean;
    canApproveWorkflows?: boolean;
    canManageSettings?: boolean;
    canManageUsers?: boolean;
    canPermanentlyDelete?: boolean;
  }) => Promise<void>;
  updateUserAccount: (targetUid: string, updates: Partial<User>) => Promise<void>;
  deleteUserAccount: (targetUid: string) => Promise<void>;

  // Documents
  documents: ArchiveDocument[];
  approvedDocuments: ArchiveDocument[];
  mySubmissions: ArchiveDocument[];
  pendingReviewDocuments: ArchiveDocument[];
  activeDocuments: ArchiveDocument[];
  deletedDocuments: ArchiveDocument[];
  selectedDocument: ArchiveDocument | null;
  setSelectedDocument: (doc: ArchiveDocument | null) => void;

  // Upload & Edit Modals
  isUploadModalOpen: boolean;
  setIsUploadModalOpen: (open: boolean) => void;
  editingDocument: ArchiveDocument | null;
  setEditingDocument: (doc: ArchiveDocument | null) => void;
  isMobileSidebarOpen: boolean;
  setIsMobileSidebarOpen: (open: boolean) => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (collapsed: boolean | ((prev: boolean) => boolean)) => void;
  toggleSidebarCollapsed: () => void;

  // Search
  globalSearchQuery: string;
  setGlobalSearchQuery: (q: string) => void;

  // Document Operations
  findDuplicateByHash: (fileHash: string) => Promise<ArchiveDocument | null>;
  submitUploadedDocument: (input: SubmitUploadedDocumentInput) => Promise<ArchiveDocument>;
  resubmitRejectedDocument: (
    docId: string,
    updates: Partial<ArchiveDocument>,
    comment?: string
  ) => Promise<void>;
  updateDocumentMetadata: (id: string, updates: Partial<ArchiveDocument>) => Promise<{ success: boolean }>;
  loadDocumentPreview: (docId: string) => Promise<{ htmlContent: string; sheets: ParsedSheet[] } | null>;
  softDeleteDocument: (id: string) => Promise<boolean>;
  restoreDocument: (id: string) => Promise<void>;
  permanentlyDeleteDocument: (id: string) => Promise<{ success: boolean; reason?: string }>;
  approveWorkflowStep: (docId: string, comments?: string) => Promise<void>;
  rejectWorkflowStep: (docId: string, comments: string) => Promise<void>;

  // Audit Logs & Notifications
  auditLogs: AuditLogItem[];
  logAuditAction: (
    action: Omit<AuditLogItem, 'id' | 'timestamp' | 'userId' | 'userNameAr' | 'userNameEn' | 'userRole'>
  ) => Promise<void>;
  logDocumentView: (docItem: ArchiveDocument) => Promise<void>;
  logDocumentDownload: (docItem: ArchiveDocument) => Promise<void>;
  notifications: SystemNotification[];
  markNotificationAsRead: (id: string) => Promise<void>;
  markAllNotificationsAsRead: () => Promise<void>;

  // Settings
  settings: SystemSettings;
  updateSettings: (updates: Partial<SystemSettings>) => Promise<void>;
}

const ArchiveContext = createContext<ArchiveContextType | undefined>(undefined);

function tsToIso(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof (val as any)?.toDate === 'function') return (val as any).toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function mapDocSnapshot(id: string, data: Record<string, any>): ArchiveDocument {
  const cat = (data.category as DocumentCategory) || 'contracts';
  const catMeta = getCategoryMeta(cat);
  return {
    id,
    archivalCode: data.archivalCode || '',
    referenceNumber: data.referenceNumber || '',
    fileType: (data.fileType as SupportedFileType) || 'pdf',
    mimeType: data.mimeType || 'application/pdf',
    fileName: data.fileName || '',
    fileSize: typeof data.fileSize === 'number' ? data.fileSize : 0,
    fileHash: data.fileHash || '',
    storagePath: data.storagePath || '',
    downloadUrl: data.downloadUrl || '',
    filePath: data.downloadUrl || '',
    category: cat,
    categoryCode: (data.categoryCode as CategoryCode) || catMeta.code,
    titleAr: data.titleAr || '',
    titleEn: data.titleEn || data.titleAr || '',
    departmentAr: data.departmentAr || catMeta.departmentAr,
    departmentEn: data.departmentEn || catMeta.departmentEn,
    departmentKey: data.departmentKey || catMeta.departmentKey,
    year: typeof data.year === 'number' ? data.year : new Date().getFullYear(),
    date: data.date || '',
    relatedPartyAr: data.relatedPartyAr || '',
    relatedPartyEn: data.relatedPartyEn || '',
    confidentiality: (data.confidentiality as ConfidentialityLevel) || 'normal',
    status: data.status || 'pending_review',
    pageCount: typeof data.pageCount === 'number' ? data.pageCount : 1,
    ocrTextAr: data.ocrTextAr || '',
    ocrTextEn: data.ocrTextEn || '',
    summaryAr: data.summaryAr || '',
    summaryEn: data.summaryEn || '',
    keywords: Array.isArray(data.keywords) ? data.keywords : [],
    amount: typeof data.amount === 'number' ? data.amount : 0,
    currency: data.currency || 'EGP',
    uploaderUid: data.uploaderUid || '',
    uploaderNameAr: data.uploaderNameAr || '',
    uploaderNameEn: data.uploaderNameEn || '',
    assignedReviewerRole: (data.assignedReviewerRole as UserRole) || 'board_chair',
    currentAssigneeRole: (data.assignedReviewerRole as UserRole) || 'board_chair',
    workflow: Array.isArray(data.workflow) ? data.workflow : [],
    statusHistory: Array.isArray(data.statusHistory) ? data.statusHistory : [],
    rejectionReason: data.rejectionReason || '',
    isPermanentHold: !!data.isPermanentHold,
    isDeleted: !!data.isDeleted,
    deletedAt: data.deletedAt || '',
    version: typeof data.version === 'number' ? data.version : 1,
    createdAt: tsToIso(data.createdAt),
    updatedAt: tsToIso(data.updatedAt),
  };
}

function getRoleTitles(role: UserRole): { titleAr: string; titleEn: string; deptAr: string; deptEn: string } {
  switch (role) {
    case 'admin':
      return {
        titleAr: 'مؤسس ومدير النظام',
        titleEn: 'Founder & System Administrator',
        deptAr: 'الإدارة العليا ونظم المعلومات',
        deptEn: 'Executive Management & IT',
      };
    case 'board_chair':
      return {
        titleAr: 'رئيس مجلس الإدارة',
        titleEn: 'Chairman of the Board',
        deptAr: 'مجلس الإدارة',
        deptEn: 'Board of Directors',
      };
    case 'legal_advisor':
      return {
        titleAr: 'مدير الإدارة القانونية والمستشار العام',
        titleEn: 'Legal Counsel & General Counsel',
        deptAr: 'الإدارة القانونية',
        deptEn: 'Legal Department',
      };
    case 'accountant':
      return {
        titleAr: 'المدير المالي والمحاسبي',
        titleEn: 'Financial & Accounting Director',
        deptAr: 'الإدارة المالية والمحاسبية',
        deptEn: 'Finance & Accounting Department',
      };
    default:
      return {
        titleAr: 'أخصائي الوثائق والأرشيف الإلكتروني',
        titleEn: 'Electronic Archival Specialist',
        deptAr: 'وحدة الأرشيف والسجلات',
        deptEn: 'Archive & Records Unit',
      };
  }
}

export function emailToUserDocId(email: string): string {
  return `email_${email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_')}`.slice(0, 128);
}

function getRoleCapabilities(role: UserRole) {
  return {
    canViewTopSecret: role === 'admin' || role === 'board_chair' || role === 'legal_advisor' || role === 'accountant',
    canApproveWorkflows: role !== 'employee',
    canManageSettings: role === 'admin',
    canManageUsers: role === 'admin',
    canPermanentlyDelete: role === 'admin',
  };
}

function buildDefaultAnonUser(uid: string, role: UserRole = 'admin'): User {
  const titles = getRoleTitles(role);
  const caps = getRoleCapabilities(role);
  return {
    id: uid,
    nameAr: 'محمود وليد حجر',
    nameEn: 'Mahmoud Waleed Hagar',
    role,
    status: 'active',
    isTestSession: true,
    linkedUid: '',
    titleAr: titles.titleAr,
    titleEn: titles.titleEn,
    departmentAr: titles.deptAr,
    departmentEn: titles.deptEn,
    avatarUrl: '/public/assets/aistudio/___________82b55052.jpg',
    email: 'm.hagar@finarch.investments',
    ...caps,
  };
}

// The Five Original FINARCH Users to seed in Firestore if missing
const ORIGINAL_FINARCH_USERS = [
  {
    id: emailToUserDocId('m.hagar@finarch.investments'),
    nameAr: 'محمود وليد حجر',
    nameEn: 'Mahmoud Waleed Hagar',
    email: 'm.hagar@finarch.investments',
    role: 'admin' as UserRole,
    status: 'active' as const,
    isTestSession: false,
    linkedUid: '',
    titleAr: 'مؤسس ومدير النظام',
    titleEn: 'Founder & System Administrator',
    departmentAr: 'الإدارة العليا ونظم المعلومات',
    departmentEn: 'Executive Management & IT',
    avatarUrl: '/public/assets/aistudio/___________82b55052.jpg',
    canViewTopSecret: true,
    canApproveWorkflows: true,
    canManageSettings: true,
    canManageUsers: true,
    canPermanentlyDelete: true,
  },
  {
    id: emailToUserDocId('ali.naqeeb@ofok-invest.com'),
    nameAr: 'علي يوسف النقيب',
    nameEn: 'Ali Youssef Al-Naqeeb',
    email: 'ali.naqeeb@ofok-invest.com',
    role: 'board_chair' as UserRole,
    status: 'active' as const,
    isTestSession: false,
    linkedUid: '',
    titleAr: 'رئيس مجلس الإدارة',
    titleEn: 'Chairman of the Board',
    departmentAr: 'مجلس الإدارة',
    departmentEn: 'Board of Directors',
    avatarUrl: '/public/assets/aistudio/_________6c640de1.jpeg',
    canViewTopSecret: true,
    canApproveWorkflows: true,
    canManageSettings: false,
    canManageUsers: false,
    canPermanentlyDelete: false,
  },
  {
    id: emailToUserDocId('mona.elashmawy@ofok-invest.com'),
    nameAr: 'منى ماهر العشماوي',
    nameEn: 'Mona Maher El-Ashmawy',
    email: 'mona.elashmawy@ofok-invest.com',
    role: 'legal_advisor' as UserRole,
    status: 'active' as const,
    isTestSession: false,
    linkedUid: '',
    titleAr: 'مدير الإدارة القانونية والمستشار العام',
    titleEn: 'Legal Counsel & General Counsel',
    departmentAr: 'الإدارة القانونية',
    departmentEn: 'Legal Department',
    avatarUrl: '/public/assets/aistudio/__________________0fef5781.jpeg',
    canViewTopSecret: true,
    canApproveWorkflows: true,
    canManageSettings: false,
    canManageUsers: false,
    canPermanentlyDelete: false,
  },
  {
    id: emailToUserDocId('shahd.abouzaid@ofok-invest.com'),
    nameAr: 'شهد ماهر أبو زيد',
    nameEn: 'Shahd Maher Abouzaid',
    email: 'shahd.abouzaid@ofok-invest.com',
    role: 'accountant' as UserRole,
    status: 'active' as const,
    isTestSession: false,
    linkedUid: '',
    titleAr: 'المدير المالي والمحاسبي',
    titleEn: 'Financial & Accounting Director',
    departmentAr: 'الإدارة المالية والمحاسبية',
    departmentEn: 'Finance & Accounting Department',
    avatarUrl: '/public/assets/aistudio/_________b69174d5.jpeg',
    canViewTopSecret: true,
    canApproveWorkflows: true,
    canManageSettings: false,
    canManageUsers: false,
    canPermanentlyDelete: false,
  },
  {
    id: emailToUserDocId('sara.mansour@ofok-invest.com'),
    nameAr: 'أ. سارة منصور',
    nameEn: 'Sara Mansour',
    email: 'sara.mansour@ofok-invest.com',
    role: 'employee' as UserRole,
    status: 'active' as const,
    isTestSession: false,
    linkedUid: '',
    titleAr: 'أخصائي الوثائق والأرشيف الإلكتروني',
    titleEn: 'Electronic Archival Specialist',
    departmentAr: 'وحدة الأرشيف والسجلات',
    departmentEn: 'Archive & Records Unit',
    avatarUrl: '',
    canViewTopSecret: false,
    canApproveWorkflows: false,
    canManageSettings: false,
    canManageUsers: false,
    canPermanentlyDelete: false,
  },
];

export const ArchiveProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. UI Language & Theme Preferences
  const [language, setLanguageState] = useState<'ar' | 'en'>(() => {
    const saved = localStorage.getItem('finarch_lang');
    return saved === 'en' || saved === 'ar' ? saved : 'ar';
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

  // 2. Navigation & Modal State
  const [activePage, setActivePage] = useState<string>('dashboard');
  const [selectedDocument, setSelectedDocument] = useState<ArchiveDocument | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [editingDocument, setEditingDocument] = useState<ArchiveDocument | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const toggleSidebarCollapsed = () => setIsSidebarCollapsed((prev) => !prev);
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');

  // 3. Firebase Auth State
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(!REQUIRE_LOGIN);
  const [authError, setAuthError] = useState<string | null>(null);
  const anonAttemptedRef = React.useRef<boolean>(false);

  const [currentUser, setCurrentUser] = useState<User | null>(() =>
    REQUIRE_LOGIN ? null : buildDefaultAnonUser('session_admin', 'admin')
  );
  const [users, setUsers] = useState<User[]>([]);
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_SETTINGS);

  const [approvedDocsMap, setApprovedDocsMap] = useState<Record<string, ArchiveDocument>>({});
  const [archivedDocsMap, setArchivedDocsMap] = useState<Record<string, ArchiveDocument>>({});
  const [myDocsMap, setMyDocsMap] = useState<Record<string, ArchiveDocument>>({});
  const [pendingDocsMap, setPendingDocsMap] = useState<Record<string, ArchiveDocument>>({});
  const [deletedDocsMap, setDeletedDocsMap] = useState<Record<string, ArchiveDocument>>({});

  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);

  // Seed Original 5 Users into Firestore if missing
  useEffect(() => {
    const seedOriginalUsers = async () => {
      try {
        for (const u of ORIGINAL_FINARCH_USERS) {
          const uRef = doc(db, 'users', u.id);
          const snap = await getDoc(uRef);
          if (!snap.exists()) {
            await setDoc(uRef, {
              ...u,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
      } catch (err) {
        console.error('Error seeding original users:', err);
      }
    };
    seedOriginalUsers();
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      setAuthError(err?.message || 'Google sign-in failed');
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), pass);
    } catch (err: any) {
      setAuthError(err?.message || 'Email sign-in failed');
      throw err;
    }
  };

  const changeUserPassword = async (newPass: string) => {
    if (!auth.currentUser) throw new Error('No authenticated user');
    try {
      await updatePassword(auth.currentUser, newPass);
    } catch (err: any) {
      throw new Error(err?.message || 'Failed to update password');
    }
  };

  const resetUserPasswordByAdmin = async (targetUid: string, newPass: string) => {
    if (!currentUser || (currentUser.role !== 'admin' && !currentUser.canManageUsers)) {
      throw new Error('Admin permission required');
    }
    // Since Firebase Client SDK cannot admin-reset passwords without Admin SDK,
    // we log the action and update a timestamp / note in Firestore user doc
    await updateDoc(doc(db, 'users', targetUid), {
      passwordResetRequestedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logAuditAction({
      actionType: 'user_role_change',
      documentId: targetUid,
      documentCode: 'RESET_PASS',
      detailsAr: `إصدار طلب إعادة تعيين كلمة المرور للمستخدم ${targetUid}`,
      detailsEn: `Requested password reset for user ${targetUid}`,
      status: 'success',
    });
  };

  const signOutUser = async () => {
    await signOut(auth);
    if (REQUIRE_LOGIN) {
      setCurrentUser(null);
    } else {
      anonAttemptedRef.current = false;
      setCurrentUser(buildDefaultAnonUser('session_admin', 'admin'));
    }
    setUsers([]);
    setApprovedDocsMap({});
    setArchivedDocsMap({});
    setMyDocsMap({});
    setPendingDocsMap({});
    setDeletedDocsMap({});
    setAuditLogs([]);
    setNotifications([]);
    setSelectedDocument(null);
  };

  // Bootstrap authenticated user profile
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (!fbUser) {
        if (!REQUIRE_LOGIN) {
          setCurrentUser((prev) => prev || buildDefaultAnonUser('session_admin', 'admin'));
          if (!anonAttemptedRef.current) {
            anonAttemptedRef.current = true;
            try {
              await signInAnonymously(auth);
              return;
            } catch (err: any) {
              const code = err?.code || '';
              if (code === 'auth/admin-restricted-operation' || code === 'auth/operation-not-allowed') {
                setAuthError(
                  language === 'ar'
                    ? 'المصادقة المجهولة (Anonymous Auth) غير مفعّلة في إعدادات Firebase Authentication.'
                    : 'Firebase Anonymous Authentication is disabled in Firebase Console.'
                );
              }
            }
          }
          setAuthReady(true);
          return;
        }
        setCurrentUser(null);
        setAuthReady(true);
        return;
      }

      setAuthError(null);
      const uid = fbUser.uid;
      const isAnon = fbUser.isAnonymous;
      const emailLower = (fbUser.email || '').trim().toLowerCase();
      const isBootstrapAdmin = !isAnon && isBootstrappedAdminEmail(emailLower) && fbUser.emailVerified;
      const userRef = doc(db, 'users', uid);

      try {
        const snap = await getDoc(userRef);

        let emailPreprovisionSnap: any = null;
        if (!isAnon && emailLower) {
          try {
            const eSnap = await getDoc(doc(db, 'users', emailToUserDocId(emailLower)));
            if (eSnap.exists()) {
              emailPreprovisionSnap = eSnap;
            }
          } catch {}
        }

        const existingStatus = snap.exists()
          ? snap.data().status
          : emailPreprovisionSnap?.data()?.status;
        if (!isAnon && existingStatus === 'disabled') {
          setAuthError(
            language === 'ar'
              ? 'تم تعطيل هذا الحساب من قِبل مدير النظام.'
              : 'This account has been disabled by an administrator.'
          );
          await signOut(auth);
          setCurrentUser(null);
          setAuthReady(true);
          return;
        }

        if (!snap.exists()) {
          const preData = emailPreprovisionSnap?.data();
          const initialRole: UserRole = isAnon
            ? 'admin'
            : (preData?.role as UserRole) || (isBootstrapAdmin ? 'admin' : 'employee');
          const titles = getRoleTitles(initialRole);
          const defaultCaps = getRoleCapabilities(initialRole);
          const resolvedCaps = preData
            ? {
                canViewTopSecret: !!preData.canViewTopSecret,
                canApproveWorkflows: !!preData.canApproveWorkflows,
                canManageSettings: !!preData.canManageSettings,
                canManageUsers: !!preData.canManageUsers,
                canPermanentlyDelete: !!preData.canPermanentlyDelete,
              }
            : defaultCaps;

          const profilePayload = {
            id: uid,
            nameAr: isAnon
              ? 'محمود وليد حجر'
              : preData?.nameAr || fbUser.displayName || emailLower.split('@')[0] || 'مستخدم FINARCH',
            nameEn: isAnon
              ? 'Mahmoud Waleed Hagar'
              : preData?.nameEn || fbUser.displayName || emailLower.split('@')[0] || 'FINARCH User',
            email: isAnon ? '' : emailLower,
            role: initialRole,
            status: 'active' as const,
            isTestSession: isAnon,
            linkedUid: isAnon ? '' : uid,
            titleAr: preData?.titleAr || titles.titleAr,
            titleEn: preData?.titleEn || titles.titleEn,
            departmentAr: preData?.departmentAr || titles.deptAr,
            departmentEn: preData?.departmentEn || titles.deptEn,
            avatarUrl: preData?.avatarUrl || fbUser.photoURL || '',
            ...resolvedCaps,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, profilePayload);

          if (!isAnon && emailPreprovisionSnap && !preData?.linkedUid) {
            try {
              await updateDoc(doc(db, 'users', emailPreprovisionSnap.id), {
                linkedUid: uid,
                updatedAt: serverTimestamp(),
              });
            } catch {}
          }

          setCurrentUser({ ...profilePayload } as unknown as User);
        } else {
          const data = snap.data();
          const storedRole = (data.role as UserRole) || (isAnon || isBootstrapAdmin ? 'admin' : 'employee');
          setCurrentUser({
            id: uid,
            nameAr: data.nameAr || (isAnon ? 'محمود وليد حجر' : fbUser.displayName || 'مستخدم FINARCH'),
            nameEn: data.nameEn || (isAnon ? 'Mahmoud Waleed Hagar' : fbUser.displayName || 'FINARCH User'),
            role: storedRole,
            status: data.status === 'disabled' ? 'disabled' : 'active',
            isTestSession: typeof data.isTestSession === 'boolean' ? data.isTestSession : isAnon,
            linkedUid: data.linkedUid || '',
            titleAr: data.titleAr || getRoleTitles(storedRole).titleAr,
            titleEn: data.titleEn || getRoleTitles(storedRole).titleEn,
            avatarUrl: data.avatarUrl || fbUser.photoURL || '',
            email: data.email || emailLower || '',
            departmentAr: data.departmentAr || getRoleTitles(storedRole).deptAr,
            departmentEn: data.departmentEn || getRoleTitles(storedRole).deptEn,
            canViewTopSecret: !!data.canViewTopSecret || isBootstrapAdmin,
            canApproveWorkflows: !!data.canApproveWorkflows || isBootstrapAdmin,
            canManageSettings: !!data.canManageSettings || isBootstrapAdmin,
            canManageUsers: !!data.canManageUsers || isBootstrapAdmin,
            canPermanentlyDelete: !!data.canPermanentlyDelete || isBootstrapAdmin,
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  // Subscribe to current user profile updates + users directory + settings
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    const uid = firebaseUser.uid;
    const isAdminUser = currentUser?.role === 'admin' || isBootstrappedAdminEmail(firebaseUser.email);
    const canListAllUsers = isAdminUser || !REQUIRE_LOGIN;

    const unsubSelf = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        setCurrentUser((prev) => ({
          id: uid,
          nameAr: data.nameAr || prev?.nameAr || '',
          nameEn: data.nameEn || prev?.nameEn || '',
          role: (data.role as UserRole) || 'employee',
          status: data.status === 'disabled' ? 'disabled' : 'active',
          isTestSession: typeof data.isTestSession === 'boolean' ? data.isTestSession : prev?.isTestSession,
          linkedUid: data.linkedUid || '',
          titleAr: data.titleAr || '',
          titleEn: data.titleEn || '',
          avatarUrl: data.avatarUrl || firebaseUser.photoURL || '',
          email: data.email || firebaseUser.email || '',
          departmentAr: data.departmentAr || '',
          departmentEn: data.departmentEn || '',
          canViewTopSecret: !!data.canViewTopSecret || isBootstrappedAdminEmail(firebaseUser.email),
          canApproveWorkflows: !!data.canApproveWorkflows || isBootstrappedAdminEmail(firebaseUser.email),
          canManageSettings: !!data.canManageSettings || isBootstrappedAdminEmail(firebaseUser.email),
          canManageUsers: !!data.canManageUsers || isBootstrappedAdminEmail(firebaseUser.email),
          canPermanentlyDelete: !!data.canPermanentlyDelete || isBootstrappedAdminEmail(firebaseUser.email),
        }));
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    );

    const usersQuery = canListAllUsers
      ? query(collection(db, 'users'), limit(100))
      : query(collection(db, 'users'), where('id', '==', uid), limit(1));

    const unsubUsers = onSnapshot(
      usersQuery,
      (snap) => {
        const rawDocs = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            nameAr: data.nameAr || '',
            nameEn: data.nameEn || '',
            email: data.email || '',
            role: (data.role as UserRole) || 'employee',
            status: (data.status === 'disabled' ? 'disabled' : 'active') as 'active' | 'disabled',
            isTestSession: !!data.isTestSession,
            linkedUid: data.linkedUid || '',
            titleAr: data.titleAr || '',
            titleEn: data.titleEn || '',
            avatarUrl: data.avatarUrl || '',
            departmentAr: data.departmentAr || '',
            departmentEn: data.departmentEn || '',
            canViewTopSecret: !!data.canViewTopSecret,
            canApproveWorkflows: !!data.canApproveWorkflows,
            canManageSettings: !!data.canManageSettings,
            canManageUsers: !!data.canManageUsers,
            canPermanentlyDelete: !!data.canPermanentlyDelete,
          };
        });
        const uidSet = new Set(rawDocs.filter((u) => !u.id.startsWith('email_')).map((u) => u.id));
        const deduplicated = rawDocs.filter(
          (u) => !(u.id.startsWith('email_') && u.linkedUid && uidSet.has(u.linkedUid))
        );
        setUsers(deduplicated);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'users')
    );

    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'corporate'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setSettings({
            ...DEFAULT_SETTINGS,
            companyNameAr: d.companyNameAr || DEFAULT_SETTINGS.companyNameAr,
            companyNameEn: d.companyNameEn || DEFAULT_SETTINGS.companyNameEn,
            companyLocationAr: d.companyLocationAr || DEFAULT_SETTINGS.companyLocationAr,
            companyLocationEn: d.companyLocationEn || DEFAULT_SETTINGS.companyLocationEn,
            companyCapitalEgp: typeof d.companyCapitalEgp === 'number' ? d.companyCapitalEgp : 0,
            companyActivityAr: d.companyActivityAr || DEFAULT_SETTINGS.companyActivityAr,
            companyActivityEn: d.companyActivityEn || DEFAULT_SETTINGS.companyActivityEn,
            autoOcrEnabled: typeof d.autoOcrEnabled === 'boolean' ? d.autoOcrEnabled : true,
            smartClassificationEnabled:
              typeof d.smartClassificationEnabled === 'boolean' ? d.smartClassificationEnabled : true,
            twoFactorEnabled: typeof d.twoFactorEnabled === 'boolean' ? d.twoFactorEnabled : true,
            backupSchedule: d.backupSchedule === 'weekly' ? 'weekly' : 'daily',
            storageRetentionPolicyYears:
              typeof d.storageRetentionPolicyYears === 'number' ? d.storageRetentionPolicyYears : 10,
            archivalPrefix: d.archivalPrefix || 'FIN',
          });
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, 'settings/corporate')
    );

    return () => {
      unsubSelf();
      unsubUsers();
      unsubSettings();
    };
  }, [authReady, firebaseUser?.uid, currentUser?.role]);

  // Scoped Firestore listeners matching security rules
  useEffect(() => {
    if (!authReady || !firebaseUser || !currentUser) return;
    const uid = firebaseUser.uid;
    const role = currentUser.role;
    const canTopSecret = currentUser.canViewTopSecret || role === 'admin' || role === 'board_chair' || role === 'legal_advisor' || role === 'accountant';

    const approvedConstraints: any[] = [
      where('status', '==', 'approved'),
      where('isDeleted', '==', false),
      limit(100),
    ];
    if (!canTopSecret) {
      approvedConstraints.unshift(where('confidentiality', 'in', ['normal', 'confidential']));
    }
    const unsubApproved = onSnapshot(
      query(collection(db, 'documents'), ...approvedConstraints),
      (snap) => {
        const next: Record<string, ArchiveDocument> = {};
        snap.docs.forEach((d) => {
          next[d.id] = mapDocSnapshot(d.id, d.data());
        });
        setApprovedDocsMap(next);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'documents/approved')
    );

    const archivedConstraints: any[] = [
      where('status', '==', 'archived'),
      where('isDeleted', '==', false),
      limit(50),
    ];
    if (!canTopSecret) {
      archivedConstraints.unshift(where('confidentiality', 'in', ['normal', 'confidential']));
    }
    const unsubArchived = onSnapshot(
      query(collection(db, 'documents'), ...archivedConstraints),
      (snap) => {
        const next: Record<string, ArchiveDocument> = {};
        snap.docs.forEach((d) => {
          next[d.id] = mapDocSnapshot(d.id, d.data());
        });
        setArchivedDocsMap(next);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'documents/archived')
    );

    const unsubMine = onSnapshot(
      query(collection(db, 'documents'), where('uploaderUid', '==', uid), limit(100)),
      (snap) => {
        const next: Record<string, ArchiveDocument> = {};
        snap.docs.forEach((d) => {
          next[d.id] = mapDocSnapshot(d.id, d.data());
        });
        setMyDocsMap(next);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'documents/mine')
    );

    let unsubPending: (() => void) | undefined;
    if (role === 'admin' || role === 'board_chair' || role === 'legal_advisor' || role === 'accountant') {
      const pendingConstraints: any[] = [where('status', '==', 'pending_review'), limit(100)];
      if (role === 'legal_advisor') {
        pendingConstraints.push(where('category', 'in', ['contracts', 'board_decisions']));
      } else if (role === 'accountant') {
        pendingConstraints.push(where('category', 'in', ['financial', 'invoices']));
      } else if (!canTopSecret) {
        pendingConstraints.push(where('confidentiality', 'in', ['normal', 'confidential']));
      }

      unsubPending = onSnapshot(
        query(collection(db, 'documents'), ...pendingConstraints),
        (snap) => {
          const next: Record<string, ArchiveDocument> = {};
          snap.docs.forEach((d) => {
            const docObj = mapDocSnapshot(d.id, d.data());
            if (!docObj.isDeleted && (canTopSecret || docObj.confidentiality !== 'top_secret')) {
              next[d.id] = docObj;
            }
          });
          setPendingDocsMap(next);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'documents/pending_review')
      );
    } else {
      setPendingDocsMap({});
    }

    let unsubDeleted: (() => void) | undefined;
    if (role === 'admin' || currentUser.canPermanentlyDelete) {
      unsubDeleted = onSnapshot(
        query(collection(db, 'documents'), where('isDeleted', '==', true), limit(50)),
        (snap) => {
          const next: Record<string, ArchiveDocument> = {};
          snap.docs.forEach((d) => {
            next[d.id] = mapDocSnapshot(d.id, d.data());
          });
          setDeletedDocsMap(next);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'documents/deleted')
      );
    } else {
      setDeletedDocsMap({});
    }

    const logsQuery =
      role === 'admin' || role === 'board_chair'
        ? query(collection(db, 'activityLogs'), orderBy('timestamp', 'desc'), limit(60))
        : query(collection(db, 'activityLogs'), where('userId', '==', uid), limit(60));

    const unsubLogs = onSnapshot(
      logsQuery,
      (snap) => {
        const logs: AuditLogItem[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              timestamp: tsToIso(data.timestamp),
              userId: data.userId || '',
              userNameAr: data.userNameAr || '',
              userNameEn: data.userNameEn || '',
              userRole: data.userRole || 'employee',
              actionType: data.actionType || 'upload',
              documentId: data.documentId || '',
              documentCode: data.documentCode || '',
              detailsAr: data.detailsAr || '',
              detailsEn: data.detailsEn || '',
              status: data.status || 'success',
            };
          })
          .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
        setAuditLogs(logs);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'activityLogs')
    );

    const notifQuery =
      role === 'admin'
        ? query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(40))
        : query(
            collection(db, 'notifications'),
            where('targetRole', 'in', [role, 'all']),
            limit(40)
          );

    const unsubNotifs = onSnapshot(
      notifQuery,
      (snap) => {
        const list: SystemNotification[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              timestamp: tsToIso(data.createdAt),
              actorUid: data.actorUid || '',
              targetUid: data.targetUid || '',
              targetRole: data.targetRole || 'all',
              type: data.type || 'upload',
              titleAr: data.titleAr || '',
              titleEn: data.titleEn || '',
              messageAr: data.messageAr || '',
              messageEn: data.messageEn || '',
              read: !!data.read,
              documentId: data.documentId || '',
              priority: data.priority || 'medium',
            };
          })
          .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
        setNotifications(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
    );

    return () => {
      unsubApproved();
      unsubArchived();
      unsubMine();
      unsubPending?.();
      unsubDeleted?.();
      unsubLogs();
      unsubNotifs();
    };
  }, [authReady, firebaseUser?.uid, currentUser?.role, currentUser?.canViewTopSecret, currentUser?.canPermanentlyDelete]);

  // Derived Document Collections
  const approvedDocuments = useMemo(() => {
    const combined = { ...approvedDocsMap, ...archivedDocsMap };
    return Object.values(combined)
      .filter((d) => !d.isDeleted)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [approvedDocsMap, archivedDocsMap]);

  const mySubmissions = useMemo(() => {
    return Object.values(myDocsMap)
      .filter((d) => !d.isDeleted)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [myDocsMap]);

  const pendingReviewDocuments = useMemo(() => {
    return Object.values(pendingDocsMap)
      .filter((d) => !d.isDeleted && d.status === 'pending_review')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [pendingDocsMap]);

  const deletedDocuments = useMemo(() => {
    const merged: Record<string, ArchiveDocument> = { ...deletedDocsMap };
    Object.values(myDocsMap).forEach((d) => {
      if (d.isDeleted) merged[d.id] = d;
    });
    return Object.values(merged).sort((a, b) => b.deletedAt.localeCompare(a.deletedAt));
  }, [deletedDocsMap, myDocsMap]);

  const documents = useMemo(() => {
    const all: Record<string, ArchiveDocument> = {
      ...approvedDocsMap,
      ...archivedDocsMap,
      ...myDocsMap,
      ...pendingDocsMap,
      ...deletedDocsMap,
    };
    return Object.values(all).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [approvedDocsMap, archivedDocsMap, myDocsMap, pendingDocsMap, deletedDocsMap]);

  const activeDocuments = approvedDocuments;

  useEffect(() => {
    if (!selectedDocument) return;
    const latest = documents.find((d) => d.id === selectedDocument.id);
    if (latest && latest.updatedAt !== selectedDocument.updatedAt) {
      setSelectedDocument((prev) =>
        prev
          ? {
              ...latest,
              previewHtml: prev.previewHtml,
              previewSheets: prev.previewSheets,
            }
          : null
      );
    }
  }, [documents, selectedDocument?.id]);

  // Activity Log Writer
  const logAuditAction = useCallback(
    async (
      action: Omit<AuditLogItem, 'id' | 'timestamp' | 'userId' | 'userNameAr' | 'userNameEn' | 'userRole'>
    ) => {
      if (!firebaseUser || !currentUser) return;
      const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const logPath = `activityLogs/${logId}`;
      try {
        await setDoc(doc(db, 'activityLogs', logId), {
          id: logId,
          userId: firebaseUser.uid,
          userNameAr: currentUser.nameAr.slice(0, 150),
          userNameEn: currentUser.nameEn.slice(0, 150),
          userRole: currentUser.role,
          actionType: action.actionType,
          documentId: (action.documentId || '').slice(0, 128),
          documentCode: (action.documentCode || '').slice(0, 64),
          detailsAr: action.detailsAr.slice(0, 1000),
          detailsEn: action.detailsEn.slice(0, 1000),
          status: action.status,
          timestamp: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, logPath);
      }
    },
    [firebaseUser?.uid, currentUser]
  );

  const logDocumentView = useCallback(
    async (docItem: ArchiveDocument) => {
      await logAuditAction({
        actionType: 'view',
        documentId: docItem.id,
        documentCode: docItem.archivalCode,
        detailsAr: `معاينة الوثيقة ${docItem.archivalCode}: ${docItem.titleAr}`,
        detailsEn: `Viewed document ${docItem.archivalCode}: ${docItem.titleEn || docItem.titleAr}`,
        status: 'success',
      });
    },
    [logAuditAction]
  );

  const logDocumentDownload = useCallback(
    async (docItem: ArchiveDocument) => {
      await logAuditAction({
        actionType: 'download',
        documentId: docItem.id,
        documentCode: docItem.archivalCode,
        detailsAr: `تنزيل الملف الأصلي للوثيقة ${docItem.archivalCode} (${docItem.fileName})`,
        detailsEn: `Downloaded original file for ${docItem.archivalCode} (${docItem.fileName})`,
        status: 'success',
      });
    },
    [logAuditAction]
  );

  const findDuplicateByHash = useCallback(
    async (fileHash: string): Promise<ArchiveDocument | null> => {
      const localMatch = documents.find((d) => !d.isDeleted && d.fileHash === fileHash);
      if (localMatch) return localMatch;

      if (!firebaseUser) return null;
      try {
        const snap = await getDocs(
          query(
            collection(db, 'documents'),
            where('fileHash', '==', fileHash),
            where('status', '==', 'approved'),
            where('isDeleted', '==', false),
            limit(1)
          )
        );
        if (!snap.empty) {
          return mapDocSnapshot(snap.docs[0].id, snap.docs[0].data());
        }
      } catch {}
      return null;
    },
    [documents, firebaseUser?.uid]
  );

  const submitUploadedDocument = useCallback(
    async (input: SubmitUploadedDocumentInput): Promise<ArchiveDocument> => {
      if (!firebaseUser || !currentUser) {
        throw new Error('Authentication required before submitting document.');
      }

      const catMeta = getCategoryMeta(input.category);
      const year = input.date && /^\d{4}/.test(input.date)
        ? Number(input.date.slice(0, 4))
        : new Date().getFullYear();
      const prefix = (settings.archivalPrefix || 'FIN').replace(/[^A-Z0-9]/gi, '').toUpperCase() || 'FIN';
      const counterId = `${prefix}-${catMeta.code}-${year}`;
      const counterRef = doc(db, 'counters', counterId);
      const docRef = doc(db, 'documents', input.docId);

      const { workflow, initialAssigneeRole } = buildWorkflowForCategory(input.category);
      const nowIso = new Date().toISOString();

      const statusHistory: StatusHistoryEntry[] = [
        {
          action: 'upload',
          actorUid: firebaseUser.uid,
          actorNameAr: currentUser.nameAr,
          actorNameEn: currentUser.nameEn,
          actorRole: currentUser.role,
          timestamp: nowIso,
          comment: input.fileName,
        },
        {
          action: 'submit',
          actorUid: firebaseUser.uid,
          actorNameAr: currentUser.nameAr,
          actorNameEn: currentUser.nameEn,
          actorRole: currentUser.role,
          timestamp: nowIso,
        },
      ];

      let generatedCode = '';

      try {
        await runTransaction(db, async (tx) => {
          const counterSnap = await tx.get(counterRef);
          const nextSeq = counterSnap.exists() ? (Number(counterSnap.data().lastSeq) || 0) + 1 : 1;
          generatedCode = `${prefix}-${catMeta.code}-${year}-${String(nextSeq).padStart(6, '0')}`;

          if (counterSnap.exists()) {
            tx.update(counterRef, {
              lastSeq: nextSeq,
              updatedBy: firebaseUser.uid,
              updatedAt: serverTimestamp(),
            });
          } else {
            tx.set(counterRef, {
              categoryCode: catMeta.code,
              year,
              lastSeq: 1,
              updatedBy: firebaseUser.uid,
              updatedAt: serverTimestamp(),
            });
          }

          tx.set(docRef, {
            id: input.docId,
            archivalCode: generatedCode,
            referenceNumber: (input.referenceNumber || '').slice(0, 120),
            category: input.category,
            categoryCode: catMeta.code,
            fileType: input.fileType,
            mimeType: input.mimeType.slice(0, 150),
            fileName: input.fileName.slice(0, 255),
            fileSize: input.fileSize,
            fileHash: input.fileHash,
            storagePath: input.storagePath.slice(0, 500),
            downloadUrl: input.downloadUrl.slice(0, 2048),
            titleAr: input.titleAr.trim().slice(0, 300),
            titleEn: (input.titleEn || input.titleAr).trim().slice(0, 300),
            departmentAr: catMeta.departmentAr,
            departmentEn: catMeta.departmentEn,
            departmentKey: catMeta.departmentKey,
            year,
            date: (input.date || nowIso.slice(0, 10)).slice(0, 40),
            relatedPartyAr: (input.relatedPartyAr || '').trim().slice(0, 200),
            relatedPartyEn: (input.relatedPartyEn || '').trim().slice(0, 200),
            confidentiality: input.confidentiality,
            status: 'pending_review',
            pageCount: Math.max(1, Math.min(5000, Math.round(input.pageCount || 1))),
            ocrTextAr: (input.ocrTextAr || '').slice(0, 100000),
            ocrTextEn: (input.ocrTextEn || '').slice(0, 100000),
            summaryAr: (input.summaryAr || '').slice(0, 5000),
            summaryEn: (input.summaryEn || '').slice(0, 5000),
            keywords: (input.keywords || []).filter(Boolean).slice(0, 25).map((k) => String(k).slice(0, 80)),
            amount: Number.isFinite(input.amount) && input.amount >= 0 ? input.amount : 0,
            currency: (input.currency || 'EGP').slice(0, 16),
            uploaderUid: firebaseUser.uid,
            uploaderNameAr: currentUser.nameAr.slice(0, 150),
            uploaderNameEn: currentUser.nameEn.slice(0, 150),
            assignedReviewerRole: initialAssigneeRole,
            workflow,
            statusHistory,
            rejectionReason: '',
            isPermanentHold: false,
            isDeleted: false,
            deletedAt: '',
            version: 1,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });

        if (input.previewHtml || (input.previewSheets && input.previewSheets.length > 0)) {
          await setDoc(doc(db, 'documents', input.docId, 'preview', 'parsed'), {
            docId: input.docId,
            uploaderUid: firebaseUser.uid,
            fileType: input.fileType,
            htmlContent: (input.previewHtml || '').slice(0, 400000),
            sheetsJson: input.previewSheets ? JSON.stringify(input.previewSheets).slice(0, 400000) : '',
            updatedAt: serverTimestamp(),
          });
        }

        await logAuditAction({
          actionType: 'submit',
          documentId: input.docId,
          documentCode: generatedCode,
          detailsAr: `تأكيد رفع وأرشفة الوثيقة ${generatedCode} (${input.titleAr}) وإرسالها للاعتماد`,
          detailsEn: `Submitted uploaded document ${generatedCode} (${input.titleEn || input.titleAr}) for approval`,
          status: 'success',
        });

        const notifId = `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        await setDoc(doc(db, 'notifications', notifId), {
          id: notifId,
          actorUid: firebaseUser.uid,
          targetUid: '',
          targetRole: initialAssigneeRole,
          type: 'assignment',
          titleAr: 'وثيقة جديدة بانتظار المراجعة',
          titleEn: 'New Document Awaiting Review',
          messageAr: `تم تقديم الوثيقة (${generatedCode}) - ${input.titleAr} للمراجعة والاعتماد.`,
          messageEn: `Document (${generatedCode}) - ${input.titleEn || input.titleAr} submitted for review.`,
          read: false,
          documentId: input.docId,
          priority: 'high',
          createdAt: serverTimestamp(),
        });

        return {
          ...input,
          id: input.docId,
          archivalCode: generatedCode,
          categoryCode: catMeta.code,
          departmentAr: catMeta.departmentAr,
          departmentEn: catMeta.departmentEn,
          departmentKey: catMeta.departmentKey,
          year,
          status: 'pending_review',
          uploaderUid: firebaseUser.uid,
          uploaderNameAr: currentUser.nameAr,
          uploaderNameEn: currentUser.nameEn,
          assignedReviewerRole: initialAssigneeRole,
          workflow,
          statusHistory,
          rejectionReason: '',
          isPermanentHold: false,
          isDeleted: false,
          deletedAt: '',
          version: 1,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `documents/${input.docId}`);
      }
    },
    [firebaseUser, currentUser, settings.archivalPrefix, logAuditAction]
  );

  const resubmitRejectedDocument = useCallback(
    async (docId: string, updates: Partial<ArchiveDocument>, comment?: string) => {
      if (!firebaseUser || !currentUser) return;
      const target = documents.find((d) => d.id === docId);
      if (!target) throw new Error('Document not found');

      const { workflow, initialAssigneeRole } = buildWorkflowForCategory(target.category);
      const nowIso = new Date().toISOString();
      const nextHistory: StatusHistoryEntry[] = [
        ...(target.statusHistory || []),
        {
          action: 'resubmit' as const,
          actorUid: firebaseUser.uid,
          actorNameAr: currentUser.nameAr,
          actorNameEn: currentUser.nameEn,
          actorRole: currentUser.role,
          timestamp: nowIso,
          comment: comment || '',
        },
      ].slice(-50);

      const path = `documents/${docId}`;
      try {
        await updateDoc(doc(db, 'documents', docId), {
          titleAr: (updates.titleAr ?? target.titleAr).slice(0, 300),
          titleEn: (updates.titleEn ?? target.titleEn).slice(0, 300),
          referenceNumber: (updates.referenceNumber ?? target.referenceNumber).slice(0, 120),
          category: updates.category ?? target.category,
          confidentiality: updates.confidentiality ?? target.confidentiality,
          summaryAr: (updates.summaryAr ?? target.summaryAr).slice(0, 5000),
          summaryEn: (updates.summaryEn ?? target.summaryEn).slice(0, 5000),
          status: 'pending_review',
          assignedReviewerRole: initialAssigneeRole,
          workflow,
          statusHistory: nextHistory,
          rejectionReason: '',
          updatedAt: serverTimestamp(),
        });
        await logAuditAction({
          actionType: 'resubmit',
          documentId: docId,
          documentCode: target.archivalCode,
          detailsAr: `إعادة تقديم الوثيقة المرفوضة ${target.archivalCode} للاعتماد`,
          detailsEn: `Resubmitted rejected document ${target.archivalCode} for approval`,
          status: 'success',
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [documents, firebaseUser, currentUser, logAuditAction]
  );

  const updateDocumentMetadata = useCallback(
    async (id: string, updates: Partial<ArchiveDocument>): Promise<{ success: boolean }> => {
      if (!firebaseUser || !currentUser) return { success: false };
      const target = documents.find((d) => d.id === id);
      if (!target) return { success: false };

      const path = `documents/${id}`;
      try {
        await updateDoc(doc(db, 'documents', id), {
          titleAr: updates.titleAr !== undefined ? updates.titleAr.slice(0, 300) : target.titleAr,
          titleEn: updates.titleEn !== undefined ? updates.titleEn.slice(0, 300) : target.titleEn,
          referenceNumber: updates.referenceNumber !== undefined ? updates.referenceNumber.slice(0, 120) : target.referenceNumber,
          relatedPartyAr: updates.relatedPartyAr !== undefined ? updates.relatedPartyAr.slice(0, 200) : target.relatedPartyAr,
          relatedPartyEn: updates.relatedPartyEn !== undefined ? updates.relatedPartyEn.slice(0, 200) : target.relatedPartyEn,
          confidentiality: updates.confidentiality ?? target.confidentiality,
          summaryAr: updates.summaryAr !== undefined ? updates.summaryAr.slice(0, 5000) : target.summaryAr,
          summaryEn: updates.summaryEn !== undefined ? updates.summaryEn.slice(0, 5000) : target.summaryEn,
          updatedAt: serverTimestamp(),
        });
        await logAuditAction({
          actionType: 'edit',
          documentId: id,
          documentCode: target.archivalCode,
          detailsAr: `تعديل بيانات وصف الوثيقة ${target.archivalCode}`,
          detailsEn: `Updated metadata for document ${target.archivalCode}`,
          status: 'success',
        });
        return { success: true };
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [documents, firebaseUser, currentUser, logAuditAction]
  );

  const loadDocumentPreview = useCallback(
    async (docId: string): Promise<{ htmlContent: string; sheets: ParsedSheet[] } | null> => {
      try {
        const previewSnap = await getDoc(doc(db, 'documents', docId, 'preview', 'parsed'));
        if (previewSnap.exists()) {
          const d = previewSnap.data();
          let parsedSheets: ParsedSheet[] = [];
          if (d.sheetsJson) {
            try {
              parsedSheets = JSON.parse(d.sheetsJson);
            } catch {}
          }
          return {
            htmlContent: d.htmlContent || '',
            sheets: parsedSheets,
          };
        }
      } catch {}
      return null;
    },
    []
  );

  const softDeleteDocument = useCallback(
    async (id: string): Promise<boolean> => {
      if (!firebaseUser || !currentUser) return false;
      const target = documents.find((d) => d.id === id);
      if (!target) return false;
      if (target.isPermanentHold && currentUser.role !== 'admin') {
        throw new Error('Document is under permanent legal hold and cannot be deleted.');
      }

      const nowIso = new Date().toISOString();
      const path = `documents/${id}`;
      try {
        await updateDoc(doc(db, 'documents', id), {
          isDeleted: true,
          deletedAt: nowIso,
          updatedAt: serverTimestamp(),
        });
        await logAuditAction({
          actionType: 'delete',
          documentId: id,
          documentCode: target.archivalCode,
          detailsAr: `نقل الوثيقة ${target.archivalCode} إلى سلة المحذوفات المؤقتة`,
          detailsEn: `Moved document ${target.archivalCode} to trash`,
          status: 'warning',
        });
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [documents, firebaseUser, currentUser, logAuditAction]
  );

  const restoreDocument = useCallback(
    async (id: string) => {
      if (!firebaseUser || !currentUser) return;
      const target = documents.find((d) => d.id === id);
      if (!target) return;

      const path = `documents/${id}`;
      try {
        await updateDoc(doc(db, 'documents', id), {
          isDeleted: false,
          deletedAt: '',
          updatedAt: serverTimestamp(),
        });
        await logAuditAction({
          actionType: 'restore',
          documentId: id,
          documentCode: target.archivalCode,
          detailsAr: `استعادة الوثيقة ${target.archivalCode} من سلة المحذوفات`,
          detailsEn: `Restored document ${target.archivalCode} from trash`,
          status: 'success',
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [documents, firebaseUser, currentUser, logAuditAction]
  );

  const permanentlyDeleteDocument = useCallback(
    async (id: string): Promise<{ success: boolean; reason?: string }> => {
      if (!firebaseUser || !currentUser || (currentUser.role !== 'admin' && !currentUser.canPermanentlyDelete)) {
        throw new Error('System Admin permission required for permanent disposal.');
      }
      const target = documents.find((d) => d.id === id);
      if (!target) return { success: false, reason: 'Document not found' };
      if (target.isPermanentHold) {
        return { success: false, reason: 'Document is under legal hold' };
      }

      try {
        if (target.storagePath) {
          try {
            await deleteObject(ref(storage, target.storagePath));
          } catch {}
        }
        await deleteDoc(doc(db, 'documents', id));
        await logAuditAction({
          actionType: 'delete',
          documentId: id,
          documentCode: target.archivalCode,
          detailsAr: `إتلاف نهائي للوثيقة ${target.archivalCode} وملفها السحابي`,
          detailsEn: `Permanently deleted ${target.archivalCode} and storage object`,
          status: 'warning',
        });
        return { success: true };
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `documents/${id}`);
      }
    },
    [documents, firebaseUser, currentUser, logAuditAction]
  );

  const approveWorkflowStep = useCallback(
    async (docId: string, comments?: string) => {
      if (!firebaseUser || !currentUser) return;
      const target = documents.find((d) => d.id === docId);
      if (!target) throw new Error('Document not found');

      const workflow = [...(target.workflow || [])];
      const activeIdx = workflow.findIndex((w) => w.status === 'pending');
      if (activeIdx === -1) throw new Error('No pending workflow step');

      const step = workflow[activeIdx];
      const isAuthorizedReviewer =
        currentUser.role === 'admin' ||
        currentUser.role === 'board_chair' ||
        step.role === currentUser.role;

      if (!isAuthorizedReviewer) {
        throw new Error('You are not authorized to approve this workflow step.');
      }

      workflow[activeIdx] = {
        ...step,
        status: 'approved',
        assigneeNameAr: currentUser.nameAr,
        assigneeNameEn: currentUser.nameEn,
        comments: comments || '',
        updatedAt: new Date().toISOString(),
      };

      const isLastStep = activeIdx === workflow.length - 1;
      const nextStatus = isLastStep ? 'approved' : 'pending_review';
      const nowIso = new Date().toISOString();

      const nextHistory: StatusHistoryEntry[] = [
        ...(target.statusHistory || []),
        {
          action: 'approve',
          actorUid: firebaseUser.uid,
          actorNameAr: currentUser.nameAr,
          actorNameEn: currentUser.nameEn,
          actorRole: currentUser.role,
          timestamp: nowIso,
          comment: comments || '',
        },
      ];

      const path = `documents/${docId}`;
      try {
        await updateDoc(doc(db, 'documents', docId), {
          workflow,
          status: nextStatus,
          assignedReviewerRole: isLastStep ? target.assignedReviewerRole : workflow[activeIdx + 1].role,
          statusHistory: nextHistory,
          updatedAt: serverTimestamp(),
        });
        await logAuditAction({
          actionType: 'approve',
          documentId: docId,
          documentCode: target.archivalCode,
          detailsAr: `اعتماد خطوة مراجعة الوثيقة ${target.archivalCode} (${step.roleNameAr})`,
          detailsEn: `Approved workflow step for ${target.archivalCode} (${step.roleNameEn})`,
          status: 'success',
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [documents, firebaseUser, currentUser, logAuditAction]
  );

  const rejectWorkflowStep = useCallback(
    async (docId: string, comments: string) => {
      if (!firebaseUser || !currentUser) return;
      if (!comments.trim()) throw new Error('Rejection reason comment is required.');
      const target = documents.find((d) => d.id === docId);
      if (!target) throw new Error('Document not found');

      const workflow = [...(target.workflow || [])];
      const activeIdx = workflow.findIndex((w) => w.status === 'pending');
      if (activeIdx !== -1) {
        workflow[activeIdx] = {
          ...workflow[activeIdx],
          status: 'rejected',
          assigneeNameAr: currentUser.nameAr,
          assigneeNameEn: currentUser.nameEn,
          comments,
          updatedAt: new Date().toISOString(),
        };
      }

      const nowIso = new Date().toISOString();
      const nextHistory: StatusHistoryEntry[] = [
        ...(target.statusHistory || []),
        {
          action: 'reject',
          actorUid: firebaseUser.uid,
          actorNameAr: currentUser.nameAr,
          actorNameEn: currentUser.nameEn,
          actorRole: currentUser.role,
          timestamp: nowIso,
          comment: comments,
        },
      ];

      const path = `documents/${docId}`;
      try {
        await updateDoc(doc(db, 'documents', docId), {
          workflow,
          status: 'rejected',
          rejectionReason: comments,
          statusHistory: nextHistory,
          updatedAt: serverTimestamp(),
        });
        await logAuditAction({
          actionType: 'reject',
          documentId: docId,
          documentCode: target.archivalCode,
          detailsAr: `رفض الوثيقة ${target.archivalCode} والسبب: ${comments}`,
          detailsEn: `Rejected document ${target.archivalCode}, reason: ${comments}`,
          status: 'warning',
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [documents, firebaseUser, currentUser, logAuditAction]
  );

  const addUserAccount = useCallback(
    async (input: {
      nameAr: string;
      nameEn: string;
      email: string;
      role: UserRole;
      departmentAr?: string;
      departmentEn?: string;
      status?: 'active' | 'disabled';
      avatarUrl?: string;
      canViewTopSecret?: boolean;
      canApproveWorkflows?: boolean;
      canManageSettings?: boolean;
      canManageUsers?: boolean;
      canPermanentlyDelete?: boolean;
    }) => {
      if (!firebaseUser || !currentUser || (currentUser.role !== 'admin' && !currentUser.canManageUsers)) {
        throw new Error(language === 'ar' ? 'صلاحية مدير النظام مطلوبة.' : 'System Admin permission required.');
      }
      const cleanEmail = input.email.trim().toLowerCase();
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        throw new Error(language === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.');
      }
      const docId = emailToUserDocId(cleanEmail);
      const userRef = doc(db, 'users', docId);
      const existingSnap = await getDoc(userRef);
      if (existingSnap.exists()) {
        throw new Error(
          language === 'ar'
            ? 'يوجد مستخدم مسجل بهذا البريد الإلكتروني بالفعل.'
            : 'A user with this email already exists in Firestore.'
        );
      }

      const titles = getRoleTitles(input.role);
      const defaultCaps = getRoleCapabilities(input.role);
      try {
        await setDoc(userRef, {
          id: docId,
          nameAr: input.nameAr.trim().slice(0, 150),
          nameEn: (input.nameEn || input.nameAr).trim().slice(0, 150),
          email: cleanEmail.slice(0, 320),
          role: input.role,
          status: input.status || 'active',
          isTestSession: false,
          linkedUid: '',
          titleAr: titles.titleAr,
          titleEn: titles.titleEn,
          departmentAr: (input.departmentAr || titles.deptAr).trim().slice(0, 150),
          departmentEn: (input.departmentEn || titles.deptEn).trim().slice(0, 150),
          avatarUrl: input.avatarUrl || '',
          canViewTopSecret: input.canViewTopSecret ?? defaultCaps.canViewTopSecret,
          canApproveWorkflows: input.canApproveWorkflows ?? defaultCaps.canApproveWorkflows,
          canManageSettings: input.canManageSettings ?? defaultCaps.canManageSettings,
          canManageUsers: input.canManageUsers ?? defaultCaps.canManageUsers,
          canPermanentlyDelete: input.canPermanentlyDelete ?? defaultCaps.canPermanentlyDelete,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await logAuditAction({
          actionType: 'user_role_change',
          documentId: docId,
          documentCode: input.role,
          detailsAr: `إضافة المستخدم ${input.nameAr.trim()} (${cleanEmail}) بدور ${titles.titleAr}`,
          detailsEn: `Added user ${input.nameEn || input.nameAr} (${cleanEmail}) with role ${input.role}`,
          status: 'success',
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${docId}`);
      }
    },
    [firebaseUser, currentUser, language, logAuditAction]
  );

  const updateUserAccount = useCallback(
    async (targetUid: string, updates: Partial<User>) => {
      if (!firebaseUser || !currentUser || (currentUser.role !== 'admin' && !currentUser.canManageUsers)) {
        throw new Error(language === 'ar' ? 'صلاحية مدير النظام مطلوبة.' : 'System Admin permission required.');
      }
      const target = users.find((u) => u.id === targetUid);
      if (!target) return;

      const role = updates.role || target.role;
      const titles = getRoleTitles(role);
      const nextEmail = updates.email !== undefined ? updates.email.trim().toLowerCase() : (target.email || '');
      const payload = {
        nameAr: (updates.nameAr ?? target.nameAr).trim().slice(0, 150),
        nameEn: (updates.nameEn ?? target.nameEn).trim().slice(0, 150),
        email: nextEmail.slice(0, 320),
        role,
        status: updates.status ?? target.status ?? 'active',
        isTestSession: !!target.isTestSession,
        linkedUid: target.linkedUid || '',
        titleAr: updates.titleAr ?? titles.titleAr,
        titleEn: updates.titleEn ?? titles.titleEn,
        departmentAr: (updates.departmentAr ?? (updates.role ? titles.deptAr : target.departmentAr)).slice(0, 150),
        departmentEn: (updates.departmentEn ?? (updates.role ? titles.deptEn : target.departmentEn)).slice(0, 150),
        avatarUrl: updates.avatarUrl ?? target.avatarUrl ?? '',
        canViewTopSecret: updates.canViewTopSecret ?? target.canViewTopSecret,
        canApproveWorkflows: updates.canApproveWorkflows ?? target.canApproveWorkflows,
        canManageSettings: updates.canManageSettings ?? target.canManageSettings,
        canManageUsers: updates.canManageUsers ?? target.canManageUsers,
        canPermanentlyDelete: updates.canPermanentlyDelete ?? target.canPermanentlyDelete,
        updatedAt: serverTimestamp(),
      };

      try {
        await updateDoc(doc(db, 'users', targetUid), payload);
        if (nextEmail && emailToUserDocId(nextEmail) !== targetUid) {
          const emailRef = doc(db, 'users', emailToUserDocId(nextEmail));
          const emailSnap = await getDoc(emailRef);
          if (emailSnap.exists()) {
            await updateDoc(emailRef, {
              ...payload,
              linkedUid: target.id,
            });
          }
        }

        await logAuditAction({
          actionType: 'user_role_change',
          documentId: targetUid,
          documentCode: role,
          detailsAr: `تحديث بيانات/صلاحيات المستخدم ${payload.nameAr} (${titles.titleAr} - ${payload.status})`,
          detailsEn: `Updated user ${payload.nameEn} (${role}, status: ${payload.status})`,
          status: 'success',
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
      }
    },
    [users, firebaseUser, currentUser, language, logAuditAction]
  );

  const updateUserRoleAndPermissions = useCallback(
    async (targetUid: string, updates: Partial<User>) => {
      await updateUserAccount(targetUid, updates);
    },
    [updateUserAccount]
  );

  const deleteUserAccount = useCallback(
    async (targetUid: string) => {
      if (!firebaseUser || !currentUser || (currentUser.role !== 'admin' && !currentUser.canManageUsers)) {
        throw new Error(language === 'ar' ? 'صلاحية مدير النظام مطلوبة.' : 'System Admin permission required.');
      }
      const target = users.find((u) => u.id === targetUid);
      if (!target) return;
      if (targetUid === firebaseUser.uid || target.isTestSession) {
        throw new Error(
          language === 'ar'
            ? 'لا يمكن حذف الجلسة الحالية أو مستخدم وضع الاختبار.'
            : 'Cannot delete the active session or temporary test user.'
        );
      }

      try {
        await deleteDoc(doc(db, 'users', targetUid));
        if (target.email) {
          const pairedId = emailToUserDocId(target.email);
          if (pairedId !== targetUid) {
            try {
              await deleteDoc(doc(db, 'users', pairedId));
            } catch {}
          }
        }
        await logAuditAction({
          actionType: 'delete',
          documentId: targetUid,
          documentCode: target.role,
          detailsAr: `حذف حساب المستخدم ${target.nameAr} (${target.email || targetUid}) من قاعدة البيانات`,
          detailsEn: `Deleted user ${target.nameEn} (${target.email || targetUid}) from Firestore`,
          status: 'warning',
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${targetUid}`);
      }
    },
    [users, firebaseUser, currentUser, language, logAuditAction]
  );

  const markNotificationAsRead = useCallback(async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), { read: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `notifications/${id}`);
    }
  }, []);

  const markAllNotificationsAsRead = useCallback(async () => {
    const unread = notifications.filter((n) => !n.read);
    for (const n of unread) {
      await markNotificationAsRead(n.id);
    }
  }, [notifications, markNotificationAsRead]);

  const updateSettings = useCallback(
    async (updates: Partial<SystemSettings>) => {
      const merged = { ...settings, ...updates };
      try {
        await setDoc(doc(db, 'settings', 'corporate'), {
          id: 'corporate',
          companyNameAr: merged.companyNameAr.slice(0, 200),
          companyNameEn: merged.companyNameEn.slice(0, 200),
          companyLocationAr: merged.companyLocationAr.slice(0, 200),
          companyLocationEn: merged.companyLocationEn.slice(0, 200),
          companyCapitalEgp: Number(merged.companyCapitalEgp) || 0,
          companyActivityAr: merged.companyActivityAr.slice(0, 300),
          companyActivityEn: merged.companyActivityEn.slice(0, 300),
          autoOcrEnabled: !!merged.autoOcrEnabled,
          smartClassificationEnabled: !!merged.smartClassificationEnabled,
          twoFactorEnabled: !!merged.twoFactorEnabled,
          backupSchedule: merged.backupSchedule === 'weekly' ? 'weekly' : 'daily',
          storageRetentionPolicyYears: Number(merged.storageRetentionPolicyYears) || 10,
          archivalPrefix: (merged.archivalPrefix || 'FIN').slice(0, 12),
          updatedAt: serverTimestamp(),
        });
        await logAuditAction({
          actionType: 'setting_change',
          documentId: 'corporate',
          documentCode: merged.archivalPrefix || 'SETTINGS',
          detailsAr: 'تحديث إعدادات النظام وقواعد الترقيم في قاعدة البيانات',
          detailsEn: 'Updated corporate archive settings in database',
          status: 'success',
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'settings/corporate');
      }
    },
    [settings, logAuditAction]
  );

  const switchTestRole = useCallback(
    async (roleOrEmail: UserRole | string) => {
      if (REQUIRE_LOGIN) return;

      // Check if user clicked a specific user email or role
      let targetUser = users.find((u) => u.email?.toLowerCase() === String(roleOrEmail).toLowerCase());
      if (!targetUser) {
        targetUser = users.find((u) => u.role === roleOrEmail);
      }

      const newRole: UserRole = targetUser ? targetUser.role : (roleOrEmail as UserRole);
      const titles = targetUser
        ? { titleAr: targetUser.titleAr, titleEn: targetUser.titleEn, deptAr: targetUser.departmentAr, deptEn: targetUser.departmentEn }
        : getRoleTitles(newRole);
      const caps = targetUser
        ? {
            canViewTopSecret: targetUser.canViewTopSecret,
            canApproveWorkflows: targetUser.canApproveWorkflows,
            canManageSettings: targetUser.canManageSettings,
            canManageUsers: targetUser.canManageUsers,
            canPermanentlyDelete: targetUser.canPermanentlyDelete,
          }
        : getRoleCapabilities(newRole);

      const activeUid = firebaseUser?.uid || currentUser?.id || 'session_admin';
      const actorNameAr = targetUser ? targetUser.nameAr : 'محمود وليد حجر';
      const actorNameEn = targetUser ? targetUser.nameEn : 'Mahmoud Waleed Hagar';
      const avatarUrl = targetUser ? targetUser.avatarUrl : '';

      setCurrentUser((prev) => ({
        id: activeUid,
        nameAr: actorNameAr,
        nameEn: actorNameEn,
        role: newRole,
        status: 'active',
        isTestSession: true,
        linkedUid: targetUser?.id || '',
        titleAr: titles.titleAr,
        titleEn: titles.titleEn,
        departmentAr: titles.deptAr,
        departmentEn: titles.deptEn,
        avatarUrl,
        email: targetUser?.email || '',
        ...caps,
      }));

      if (firebaseUser) {
        const userPath = `users/${firebaseUser.uid}`;
        try {
          await updateDoc(doc(db, 'users', firebaseUser.uid), {
            nameAr: actorNameAr,
            nameEn: actorNameEn,
            role: newRole,
            titleAr: titles.titleAr,
            titleEn: titles.titleEn,
            departmentAr: titles.deptAr,
            departmentEn: titles.deptEn,
            avatarUrl,
            email: targetUser?.email || '',
            ...caps,
            updatedAt: serverTimestamp(),
          });

          const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
          await setDoc(doc(db, 'activityLogs', logId), {
            id: logId,
            userId: firebaseUser.uid,
            userNameAr: actorNameAr,
            userNameEn: actorNameEn,
            userRole: newRole,
            actionType: 'user_role_change',
            documentId: firebaseUser.uid,
            documentCode: newRole.toUpperCase(),
            detailsAr: `دخول الجلسة بدور (${titles.titleAr} - ${actorNameAr})`,
            detailsEn: `Entered session as (${titles.titleEn} - ${actorNameEn})`,
            status: 'success',
            timestamp: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, userPath);
        }
      }
    },
    [firebaseUser, currentUser, users]
  );

  const t = translations[language];

  return (
    <ArchiveContext.Provider
      value={{
        language,
        setLanguage,
        theme,
        toggleTheme,
        t,
        requireLogin: REQUIRE_LOGIN,
        firebaseUser,
        authReady,
        authError,
        signInWithGoogle,
        signInWithEmail,
        signOutUser,
        changeUserPassword,
        resetUserPasswordByAdmin,
        activePage,
        setActivePage,
        currentUser,
        users,
        switchTestRole,
        updateUserRoleAndPermissions,
        addUserAccount,
        updateUserAccount,
        deleteUserAccount,
        documents,
        approvedDocuments,
        mySubmissions,
        pendingReviewDocuments,
        activeDocuments,
        deletedDocuments,
        selectedDocument,
        setSelectedDocument,
        isUploadModalOpen,
        setIsUploadModalOpen,
        editingDocument,
        setEditingDocument,
        isMobileSidebarOpen,
        setIsMobileSidebarOpen,
        isSidebarCollapsed,
        setIsSidebarCollapsed,
        toggleSidebarCollapsed,
        globalSearchQuery,
        setGlobalSearchQuery,
        findDuplicateByHash,
        submitUploadedDocument,
        resubmitRejectedDocument,
        updateDocumentMetadata,
        loadDocumentPreview,
        softDeleteDocument,
        restoreDocument,
        permanentlyDeleteDocument,
        approveWorkflowStep,
        rejectWorkflowStep,
        auditLogs,
        logAuditAction,
        logDocumentView,
        logDocumentDownload,
        notifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        settings,
        updateSettings,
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
