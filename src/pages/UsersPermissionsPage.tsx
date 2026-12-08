/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { useArchive } from '../context/ArchiveContext';
import {
  Users,
  ShieldCheck,
  Check,
  X,
  Info,
  UserPlus,
  Edit3,
  Trash2,
  Ban,
  CheckCircle2,
  Search,
  FlaskConical,
  Mail,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import { User, UserRole } from '../types';

const ROLE_OPTIONS: UserRole[] = [
  'admin',
  'board_chair',
  'accountant',
  'legal_advisor',
  'employee',
];

function defaultCapsForRole(role: UserRole) {
  return {
    canViewTopSecret: role === 'admin' || role === 'board_chair',
    canApproveWorkflows: role !== 'employee',
    canManageSettings: role === 'admin',
    canManageUsers: role === 'admin',
    canPermanentlyDelete: role === 'admin',
  };
}

function defaultDepartmentsForRole(role: UserRole): { ar: string; en: string } {
  switch (role) {
    case 'admin':
      return { ar: 'الإدارة العليا ونظم المعلومات', en: 'Executive Management & IT' };
    case 'board_chair':
      return { ar: 'مجلس الإدارة', en: 'Board of Directors' };
    case 'legal_advisor':
      return { ar: 'الإدارة القانونية', en: 'Legal Department' };
    case 'accountant':
      return { ar: 'الإدارة المالية', en: 'Finance Department' };
    default:
      return { ar: 'وحدة الأرشيف المركزي', en: 'Central Archive Unit' };
  }
}

interface UserFormState {
  nameAr: string;
  nameEn: string;
  email: string;
  role: UserRole;
  departmentAr: string;
  departmentEn: string;
  status: 'active' | 'disabled';
  canViewTopSecret: boolean;
  canApproveWorkflows: boolean;
  canManageSettings: boolean;
  canManageUsers: boolean;
  canPermanentlyDelete: boolean;
}

const createEmptyForm = (): UserFormState => {
  const dept = defaultDepartmentsForRole('employee');
  const caps = defaultCapsForRole('employee');
  return {
    nameAr: '',
    nameEn: '',
    email: '',
    role: 'employee',
    departmentAr: dept.ar,
    departmentEn: dept.en,
    status: 'active',
    ...caps,
  };
};

export const UsersPermissionsPage: React.FC = () => {
  const {
    t,
    language,
    theme,
    users,
    currentUser,
    requireLogin,
    addUserAccount,
    updateUserAccount,
    updateUserRoleAndPermissions,
    deleteUserAccount,
  } = useArchive();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);

  // Add / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formState, setFormState] = useState<UserFormState>(createEmptyForm);
  const [deptTouched, setDeptTouched] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [isSavingModal, setIsSavingModal] = useState(false);

  const realUsers = useMemo(() => {
    return users
      .filter((u) => !u.isTestSession)
      .sort((a, b) => (a.nameAr || a.nameEn || a.email || '').localeCompare(b.nameAr || b.nameEn || b.email || ''));
  }, [users]);

  const filteredRealUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return realUsers.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        (u.nameAr || '').toLowerCase().includes(q) ||
        (u.nameEn || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.departmentAr || '').toLowerCase().includes(q) ||
        (u.departmentEn || '').toLowerCase().includes(q)
      );
    });
  }, [realUsers, searchQuery, roleFilter]);

  if (!currentUser) return null;

  const isAdmin = currentUser.role === 'admin';
  const isDark = theme === 'dark';

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return t.role_admin;
      case 'board_chair':
        return t.role_board_chair;
      case 'accountant':
        return t.role_accountant;
      case 'legal_advisor':
        return t.role_legal_advisor;
      default:
        return t.role_employee;
    }
  };

  const showNotice = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => {
      setStatusMessage((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const openAddModal = () => {
    setEditingUser(null);
    setFormState(createEmptyForm());
    setDeptTouched(false);
    setModalError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (target: User) => {
    setEditingUser(target);
    setFormState({
      nameAr: target.nameAr || '',
      nameEn: target.nameEn || '',
      email: target.email || '',
      role: target.role,
      departmentAr: target.departmentAr || '',
      departmentEn: target.departmentEn || '',
      status: target.status === 'disabled' ? 'disabled' : 'active',
      canViewTopSecret: !!target.canViewTopSecret,
      canApproveWorkflows: !!target.canApproveWorkflows,
      canManageSettings: !!target.canManageSettings,
      canManageUsers: !!target.canManageUsers,
      canPermanentlyDelete: !!target.canPermanentlyDelete,
    });
    setDeptTouched(true);
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleModalRoleSelect = (nextRole: UserRole) => {
    const caps = defaultCapsForRole(nextRole);
    const dept = defaultDepartmentsForRole(nextRole);
    setFormState((prev) => ({
      ...prev,
      role: nextRole,
      ...(deptTouched ? {} : { departmentAr: dept.ar, departmentEn: dept.en }),
      ...caps,
    }));
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setModalError(null);

    const cleanNameAr = formState.nameAr.trim();
    const cleanNameEn = formState.nameEn.trim() || cleanNameAr;
    const cleanEmail = formState.email.trim().toLowerCase();

    if (!cleanNameAr) {
      setModalError(language === 'ar' ? 'يرجى إدخال اسم المستخدم.' : 'Please enter the user name.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setModalError(language === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.');
      return;
    }

    if (!editingUser) {
      const duplicate = realUsers.find((u) => (u.email || '').trim().toLowerCase() === cleanEmail);
      if (duplicate) {
        setModalError(
          language === 'ar'
            ? 'يوجد مستخدم مسجل بهذا البريد الإلكتروني بالفعل في قاعدة البيانات.'
            : 'A user with this email already exists in Firestore.'
        );
        return;
      }
    }

    setIsSavingModal(true);
    try {
      if (editingUser) {
        await updateUserAccount(editingUser.id, {
          nameAr: cleanNameAr,
          nameEn: cleanNameEn,
          email: editingUser.id.startsWith('email_') ? editingUser.email : cleanEmail,
          role: formState.role,
          departmentAr: formState.departmentAr.trim(),
          departmentEn: formState.departmentEn.trim(),
          status: formState.status,
          canViewTopSecret: formState.canViewTopSecret,
          canApproveWorkflows: formState.canApproveWorkflows,
          canManageSettings: formState.canManageSettings,
          canManageUsers: formState.canManageUsers,
          canPermanentlyDelete: formState.canPermanentlyDelete,
        });
        showNotice(
          'success',
          language === 'ar'
            ? `تم تحديث بيانات وصلاحيات (${cleanNameAr}) في Firestore.`
            : `Updated user "${cleanNameEn}" in Firestore.`
        );
      } else {
        await addUserAccount({
          nameAr: cleanNameAr,
          nameEn: cleanNameEn,
          email: cleanEmail,
          role: formState.role,
          departmentAr: formState.departmentAr.trim(),
          departmentEn: formState.departmentEn.trim(),
          status: formState.status,
          canViewTopSecret: formState.canViewTopSecret,
          canApproveWorkflows: formState.canApproveWorkflows,
          canManageSettings: formState.canManageSettings,
          canManageUsers: formState.canManageUsers,
          canPermanentlyDelete: formState.canPermanentlyDelete,
        });
        showNotice(
          'success',
          language === 'ar'
            ? `تمت إضافة المستخدم (${cleanNameAr}) وربطه بالبريد الإلكتروني (${cleanEmail}).`
            : `Added user "${cleanNameEn}" linked to email ${cleanEmail}.`
        );
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setModalError(err?.message || (language === 'ar' ? 'تعذر حفظ بيانات المستخدم.' : 'Failed to save user.'));
    } finally {
      setIsSavingModal(false);
    }
  };

  const handleRoleChange = async (target: User, role: UserRole) => {
    if (!isAdmin) return;
    setUpdatingUid(target.id);
    try {
      const caps = defaultCapsForRole(role);
      await updateUserRoleAndPermissions(target.id, {
        role,
        ...caps,
      });
      showNotice(
        'success',
        language === 'ar'
          ? `تم تحديث دور (${target.nameAr}) إلى ${getRoleLabel(role)}.`
          : `Updated ${target.nameEn}'s role to ${getRoleLabel(role)}.`
      );
    } catch (err: any) {
      showNotice('error', err?.message || 'Permission update failed');
    } finally {
      setUpdatingUid(null);
    }
  };

  const handleTogglePermission = async (
    targetUid: string,
    field: 'canViewTopSecret' | 'canApproveWorkflows' | 'canPermanentlyDelete',
    currentVal: boolean
  ) => {
    if (!isAdmin) return;
    setUpdatingUid(targetUid);
    try {
      await updateUserRoleAndPermissions(targetUid, { [field]: !currentVal });
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to update permission');
    } finally {
      setUpdatingUid(null);
    }
  };

  const handleToggleStatus = async (target: User) => {
    if (!isAdmin) return;
    if (target.id === currentUser.id) {
      showNotice(
        'error',
        language === 'ar' ? 'لا يمكنك تعطيل حسابك النشط حالياً.' : 'You cannot disable your own active account.'
      );
      return;
    }
    const nextStatus = target.status === 'disabled' ? 'active' : 'disabled';
    setUpdatingUid(target.id);
    try {
      await updateUserAccount(target.id, { status: nextStatus });
      showNotice(
        'success',
        nextStatus === 'disabled'
          ? language === 'ar'
            ? `تم تعطيل حساب (${target.nameAr}).`
            : `Disabled account for ${target.nameEn}.`
          : language === 'ar'
            ? `تم تفعيل حساب (${target.nameAr}).`
            : `Re-activated account for ${target.nameEn}.`
      );
    } catch (err: any) {
      showNotice('error', err?.message || 'Status update failed');
    } finally {
      setUpdatingUid(null);
    }
  };

  const handleDeleteUser = async (target: User) => {
    if (!isAdmin) return;
    setUpdatingUid(target.id);
    try {
      await deleteUserAccount(target.id);
      setConfirmDeleteUid(null);
      showNotice(
        'success',
        language === 'ar'
          ? `تم حذف المستخدم (${target.nameAr}) من قاعدة البيانات.`
          : `Deleted user "${target.nameEn}" from Firestore.`
      );
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to delete user');
    } finally {
      setUpdatingUid(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-5 h-5 text-[#205D4E] dark:text-[#25A66A]" />
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {t.usersTitle}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
              {realUsers.length}
            </span>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">{t.usersSubtitle}</p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#176B45] hover:bg-[#145C3B] text-white shadow-sm transition-colors cursor-pointer shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>{language === 'ar' ? 'إضافة مستخدم جديد' : 'Add User'}</span>
          </button>
        )}
      </div>

      {/* Email-Linked Authentication Notice */}
      <div
        className={`p-4 rounded-2xl border flex items-start gap-3 text-xs ${
          isDark
            ? 'bg-[#0E1713] border-[#24382D] text-slate-300'
            : 'bg-[#F6F8F5] border-[#DCE3DC] text-[#29352E]'
        }`}
      >
        <Info className="w-4 h-4 text-[#176B45] dark:text-[#25A66A] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p>
            {language === 'ar'
              ? 'يتم حفظ جميع المستخدمين وأدوارهم وحالاتهم في قاعدة بيانات Firestore وربطهم تلقائياً بالبريد الإلكتروني. عند تفعيل تسجيل الدخول بحساب Google، يحصل كل شخص يسجل دخوله على الدور والصلاحيات المحفوظة لبريده الإلكتروني تلقائياً، وتُمنع الحسابات المعطلة من الدخول.'
              : 'All directory users, roles, and active/disabled statuses are persisted in Firestore and matched by email. When Google login is enabled, each user automatically inherits the exact role and permissions saved for their email, and disabled accounts are blocked.'}
          </p>
          {!isAdmin && (
            <p className="text-amber-600 dark:text-amber-400 font-semibold">
              {language === 'ar'
                ? 'وضع القراءة فقط: تبديل دور الجلسة الحالية لغير مدير النظام يعرض المستخدمين دون السماح بالتعديل أو الحذف.'
                : 'Read-only view: Only System Administrators can add, edit, disable, or delete user records.'}
            </p>
          )}
        </div>
      </div>

      {/* Toast / Status Banner */}
      {statusMessage && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Active / Temporary Test Session Card */}
      {!requireLogin || currentUser.isTestSession ? (
        <div
          className={`p-5 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            isDark
              ? 'bg-gradient-to-r from-[#0A1C16] to-[#0E1713] border-amber-500/30'
              : 'bg-gradient-to-r from-[#FFFBEB] to-[#F6F8F5] border-amber-300'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
              <FlaskConical className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                  {language === 'ar' ? 'مستخدم اختبار مؤقت' : 'Temporary Test User'}
                </span>
                <span className="text-xs font-bold text-[#176B45] dark:text-[#25A66A]">
                  {getRoleLabel(currentUser.role)}
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-black text-gray-900 dark:text-white">
                {language === 'ar' ? currentUser.nameAr : currentUser.nameEn}
              </h2>
              <p className="text-[11px] text-slate-600 dark:text-[#A6B7AC]">
                {language === 'ar'
                  ? 'مبدّل الدور في الشريط العلوي يغيّر دور هذه الجلسة المؤقتة فقط ولا يعدّل أو يخفي المستخدمين الحقيقيين أدناه.'
                  : 'The header Test mode switcher modifies only this temporary session and never alters or hides real directory users below.'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`p-5 rounded-3xl border flex flex-col sm:flex-row items-center gap-5 ${
            isDark
              ? 'bg-gradient-to-r from-[#071714] to-[#0E1713] border-[#24382D]'
              : 'bg-gradient-to-r from-[#E5EEE7] to-white border-[#DCE3DC]'
          }`}
        >
          <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#D4AF37] bg-[#176B45] flex items-center justify-center text-white font-black text-lg shrink-0">
            {currentUser.avatarUrl ? (
              <img src={currentUser.avatarUrl} alt={currentUser.nameEn} className="w-full h-full object-cover" />
            ) : (
              <span>{(currentUser.nameAr || 'U').slice(0, 2)}</span>
            )}
          </div>
          <div className="text-center sm:text-start">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#176B45] dark:text-[#25A66A] mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>{t.activeUser}</span>
            </div>
            <h2 className="text-base font-black text-gray-900 dark:text-white">
              {language === 'ar' ? currentUser.nameAr : currentUser.nameEn}
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#A6B7AC]">
              {language === 'ar' ? currentUser.titleAr : currentUser.titleEn}
              {currentUser.email ? ` • ${currentUser.email}` : ''}
            </p>
          </div>
        </div>
      )}

      {/* Search & Role Filter Bar */}
      <div
        className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-stretch sm:items-center gap-3 ${
          isDark ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
        }`}
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              language === 'ar'
                ? 'ابحث بالاسم أو البريد الإلكتروني أو الإدارة...'
                : 'Search by name, email, or department...'
            }
            className={`w-full ps-10 pe-3 py-2 rounded-xl text-xs border outline-none transition-colors ${
              isDark
                ? 'bg-[#080D0B] border-[#24382D] text-white placeholder:text-gray-500 focus:border-[#25A66A]'
                : 'bg-[#F6F8F5] border-[#DCE3DC] text-[#29352E] placeholder:text-gray-400 focus:border-[#176B45]'
            }`}
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className={`px-3 py-2 rounded-xl text-xs border outline-none ${
            isDark
              ? 'bg-[#080D0B] border-[#24382D] text-white'
              : 'bg-[#F6F8F5] border-[#DCE3DC] text-[#29352E]'
          }`}
        >
          <option value="all">{language === 'ar' ? 'جميع الأدوار الوظيفية' : 'All Roles'}</option>
          {ROLE_OPTIONS.map((r) => (
            <option key={r} value={r}>
              {getRoleLabel(r)}
            </option>
          ))}
        </select>
      </div>

      {/* Real Directory Users Table */}
      <div
        className={`rounded-3xl border overflow-hidden ${
          isDark ? 'bg-[#132019] border-[#24382D]' : 'bg-white border-[#DCE3DC] shadow-xs'
        }`}
      >
        {filteredRealUsers.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#176B45]/10 text-[#176B45] dark:text-[#25A66A] flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-black text-gray-900 dark:text-white">
              {realUsers.length === 0
                ? language === 'ar'
                  ? 'لا يوجد مستخدمون مسجلون في قاعدة البيانات حالياً'
                  : 'No directory users stored in Firestore yet'
                : language === 'ar'
                  ? 'لا توجد نتائج مطابقة للبحث'
                  : 'No matching users found'}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 max-w-md mx-auto">
              {realUsers.length === 0
                ? language === 'ar'
                  ? 'أضف مستخدمي الفريق مع بريدهم الإلكتروني ودورهم الوظيفي ليتم حفظهم في Firestore وربطهم تلقائياً عند تسجيل الدخول.'
                  : 'Add team members with their email and role to persist them in Firestore and link them automatically on Google Sign-In.'
                : language === 'ar'
                  ? 'جرّب تعديل كلمات البحث أو تصفية الدور.'
                  : 'Try clearing your search filter.'}
            </p>
            {realUsers.length === 0 && isAdmin && (
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#176B45] hover:bg-[#145C3B] text-white cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{language === 'ar' ? 'إضافة أول مستخدم' : 'Add First User'}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead
                className={`border-b text-[10px] tracking-wider uppercase font-bold ${
                  isDark
                    ? 'border-[#24382D] text-[#A6B7AC] bg-[#0E1713]'
                    : 'border-[#DCE3DC] text-[#29352E] bg-[#F6F8F5]'
                }`}
              >
                <tr>
                  <th className="py-3 px-4 text-start">{t.userName}</th>
                  <th className="py-3 px-4 text-start">{t.userRole}</th>
                  <th className="py-3 px-4 text-start">{t.userDepartment}</th>
                  <th className="py-3 px-4 text-center">{language === 'ar' ? 'الحالة' : 'Status'}</th>
                  <th className="py-3 px-4 text-center">{t.canViewSecret}</th>
                  <th className="py-3 px-4 text-center">{t.canApprove}</th>
                  <th className="py-3 px-4 text-center">{t.canDelete}</th>
                  {isAdmin && (
                    <th className="py-3 px-4 text-center">{language === 'ar' ? 'إجراءات' : 'Actions'}</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-[#1D2F26]">
                {filteredRealUsers.map((u) => {
                  const isDisabled = u.status === 'disabled';
                  const isSelf = u.id === currentUser.id;
                  const isBusy = updatingUid === u.id;
                  const isConfirmingDelete = confirmDeleteUid === u.id;

                  return (
                    <tr
                      key={u.id}
                      className={`transition-colors ${
                        isDisabled
                          ? 'opacity-65 bg-rose-500/[0.03]'
                          : 'hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full overflow-hidden border border-[#205D4E] bg-[#176B45] flex items-center justify-center text-white text-[11px] font-bold shrink-0">
                            {u.avatarUrl ? (
                              <img src={u.avatarUrl} alt={u.nameEn} className="w-full h-full object-cover" />
                            ) : (
                              <span>{(u.nameAr || u.nameEn || 'U').slice(0, 2)}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <p className="font-bold text-gray-900 dark:text-gray-100 truncate">
                                {language === 'ar' ? u.nameAr : u.nameEn || u.nameAr}
                              </p>
                              {u.id.startsWith('email_') && !u.linkedUid ? (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-sky-500/15 text-sky-600 dark:text-sky-300">
                                  {language === 'ar' ? 'بانتظار دخول Google' : 'Pre-provisioned'}
                                </span>
                              ) : (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                  {language === 'ar' ? 'حساب مربوط' : 'Linked'}
                                </span>
                              )}
                            </div>
                            {u.email && (
                              <div className="flex items-center gap-1 text-[10px] text-gray-500 dark:text-gray-400 font-mono">
                                <Mail className="w-3 h-3 shrink-0" />
                                <span className="truncate">{u.email}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {isAdmin ? (
                          <select
                            value={u.role}
                            disabled={isBusy}
                            onChange={(e) => handleRoleChange(u, e.target.value as UserRole)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs border outline-none ${
                              isDark
                                ? 'bg-[#080D0B] border-[#24382D] text-white'
                                : 'bg-white border-[#DCE3DC] text-[#29352E]'
                            }`}
                          >
                            {ROLE_OPTIONS.map((r) => (
                              <option key={r} value={r}>
                                {getRoleLabel(r)}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="font-semibold text-gray-800 dark:text-[#a2e8d7]">
                            {getRoleLabel(u.role)}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-gray-600 dark:text-gray-300">
                        {language === 'ar' ? u.departmentAr : u.departmentEn}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            isDisabled
                              ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {isDisabled
                            ? language === 'ar'
                              ? 'معطّل'
                              : 'Disabled'
                            : language === 'ar'
                              ? 'نشط'
                              : 'Active'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          disabled={!isAdmin || isBusy}
                          onClick={() => handleTogglePermission(u.id, 'canViewTopSecret', u.canViewTopSecret)}
                          className={`inline-flex p-1.5 rounded-md ${
                            u.canViewTopSecret
                              ? 'bg-emerald-500/20 text-emerald-500'
                              : 'bg-gray-500/15 text-gray-400'
                          } ${isAdmin ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}`}
                        >
                          {u.canViewTopSecret ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          disabled={!isAdmin || isBusy}
                          onClick={() =>
                            handleTogglePermission(u.id, 'canApproveWorkflows', u.canApproveWorkflows)
                          }
                          className={`inline-flex p-1.5 rounded-md ${
                            u.canApproveWorkflows
                              ? 'bg-emerald-500/20 text-emerald-500'
                              : 'bg-gray-500/15 text-gray-400'
                          } ${isAdmin ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}`}
                        >
                          {u.canApproveWorkflows ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          disabled={!isAdmin || isBusy}
                          onClick={() =>
                            handleTogglePermission(u.id, 'canPermanentlyDelete', u.canPermanentlyDelete)
                          }
                          className={`inline-flex p-1.5 rounded-md ${
                            u.canPermanentlyDelete
                              ? 'bg-emerald-500/20 text-emerald-500'
                              : 'bg-gray-500/15 text-gray-400'
                          } ${isAdmin ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}`}
                        >
                          {u.canPermanentlyDelete ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                        </button>
                      </td>

                      {isAdmin && (
                        <td className="py-3.5 px-4">
                          {isConfirmingDelete ? (
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDeleteUser(u)}
                                className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold cursor-pointer"
                              >
                                {language === 'ar' ? 'تأكيد الحذف' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmDeleteUid(null)}
                                className="px-2 py-1 rounded-lg bg-gray-500/20 text-gray-600 dark:text-gray-300 text-[10px] font-bold cursor-pointer"
                              >
                                {language === 'ar' ? 'إلغاء' : 'Cancel'}
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                title={language === 'ar' ? 'تعديل المستخدم' : 'Edit user'}
                                disabled={isBusy}
                                onClick={() => openEditModal(u)}
                                className="p-1.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 hover:bg-sky-500/20 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                title={
                                  isDisabled
                                    ? language === 'ar'
                                      ? 'تفعيل الحساب'
                                      : 'Enable account'
                                    : language === 'ar'
                                      ? 'تعطيل الحساب'
                                      : 'Disable account'
                                }
                                disabled={isBusy || isSelf}
                                onClick={() => handleToggleStatus(u)}
                                className={`p-1.5 rounded-lg cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                                  isDisabled
                                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25'
                                    : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 hover:bg-amber-500/25'
                                }`}
                              >
                                {isDisabled ? (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                ) : (
                                  <Ban className="w-3.5 h-3.5" />
                                )}
                              </button>

                              <button
                                type="button"
                                title={language === 'ar' ? 'حذف المستخدم' : 'Delete user'}
                                disabled={isBusy || isSelf}
                                onClick={() => setConfirmDeleteUid(u.id)}
                                className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit User Modal */}
      {isModalOpen && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs">
          <div
            className={`w-full max-w-xl rounded-3xl border shadow-2xl overflow-hidden ${
              isDark ? 'bg-[#0E1713] border-[#24382D] text-white' : 'bg-white border-[#DCE3DC] text-[#29352E]'
            }`}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-[#24382D]">
              <div className="flex items-center gap-2.5">
                <UserPlus className="w-5 h-5 text-[#176B45] dark:text-[#25A66A]" />
                <h2 className="text-base font-black">
                  {editingUser
                    ? language === 'ar'
                      ? 'تعديل بيانات وصلاحيات المستخدم'
                      : 'Edit User & Permissions'
                    : language === 'ar'
                      ? 'إضافة مستخدم جديد إلى Firestore'
                      : 'Add New Directory User'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto text-xs">
              {modalError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold mb-1.5">
                    {language === 'ar' ? 'الاسم بالعربية *' : 'Arabic Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.nameAr}
                    onChange={(e) => setFormState((prev) => ({ ...prev, nameAr: e.target.value }))}
                    className={`w-full px-3 py-2.5 rounded-xl border outline-none ${
                      isDark ? 'bg-[#080D0B] border-[#24382D] text-white' : 'bg-[#F6F8F5] border-[#DCE3DC]'
                    }`}
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1.5">
                    {language === 'ar' ? 'الاسم بالإنجليزية' : 'English Name'}
                  </label>
                  <input
                    type="text"
                    value={formState.nameEn}
                    onChange={(e) => setFormState((prev) => ({ ...prev, nameEn: e.target.value }))}
                    className={`w-full px-3 py-2.5 rounded-xl border outline-none ${
                      isDark ? 'bg-[#080D0B] border-[#24382D] text-white' : 'bg-[#F6F8F5] border-[#DCE3DC]'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold mb-1.5">
                    {language === 'ar' ? 'البريد الإلكتروني (لربط Google) *' : 'Email (Google Sign-In Match) *'}
                  </label>
                  <input
                    type="email"
                    required
                    disabled={!!editingUser && editingUser.id.startsWith('email_')}
                    value={formState.email}
                    onChange={(e) => setFormState((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="name@finarch.com"
                    className={`w-full px-3 py-2.5 rounded-xl border outline-none font-mono disabled:opacity-60 ${
                      isDark ? 'bg-[#080D0B] border-[#24382D] text-white' : 'bg-[#F6F8F5] border-[#DCE3DC]'
                    }`}
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1.5">{t.userRole}</label>
                  <select
                    value={formState.role}
                    onChange={(e) => handleModalRoleSelect(e.target.value as UserRole)}
                    className={`w-full px-3 py-2.5 rounded-xl border outline-none ${
                      isDark ? 'bg-[#080D0B] border-[#24382D] text-white' : 'bg-[#F6F8F5] border-[#DCE3DC]'
                    }`}
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {getRoleLabel(r)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold mb-1.5">
                    {language === 'ar' ? 'الإدارة (عربي)' : 'Department (Arabic)'}
                  </label>
                  <input
                    type="text"
                    value={formState.departmentAr}
                    onChange={(e) => {
                      setDeptTouched(true);
                      setFormState((prev) => ({ ...prev, departmentAr: e.target.value }));
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl border outline-none ${
                      isDark ? 'bg-[#080D0B] border-[#24382D] text-white' : 'bg-[#F6F8F5] border-[#DCE3DC]'
                    }`}
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1.5">
                    {language === 'ar' ? 'الإدارة (إنجليزي)' : 'Department (English)'}
                  </label>
                  <input
                    type="text"
                    value={formState.departmentEn}
                    onChange={(e) => {
                      setDeptTouched(true);
                      setFormState((prev) => ({ ...prev, departmentEn: e.target.value }));
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl border outline-none ${
                      isDark ? 'bg-[#080D0B] border-[#24382D] text-white' : 'bg-[#F6F8F5] border-[#DCE3DC]'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1.5">
                  {language === 'ar' ? 'حالة الحساب' : 'Account Status'}
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setFormState((prev) => ({ ...prev, status: 'active' }))}
                    className={`flex-1 py-2 px-3 rounded-xl border font-bold cursor-pointer transition-colors ${
                      formState.status === 'active'
                        ? 'bg-emerald-500/15 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                        : 'border-gray-300 dark:border-[#24382D] opacity-70'
                    }`}
                  >
                    {language === 'ar' ? 'نشط' : 'Active'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormState((prev) => ({ ...prev, status: 'disabled' }))}
                    className={`flex-1 py-2 px-3 rounded-xl border font-bold cursor-pointer transition-colors ${
                      formState.status === 'disabled'
                        ? 'bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-400'
                        : 'border-gray-300 dark:border-[#24382D] opacity-70'
                    }`}
                  >
                    {language === 'ar' ? 'معطّل' : 'Disabled'}
                  </button>
                </div>
              </div>

              <div
                className={`p-4 rounded-2xl border space-y-2.5 ${
                  isDark ? 'bg-[#080D0B] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
                }`}
              >
                <p className="font-bold text-[11px] uppercase tracking-wider text-gray-500">
                  {t.userPermissions}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(
                    [
                      ['canViewTopSecret', t.canViewSecret],
                      ['canApproveWorkflows', t.canApprove],
                      ['canPermanentlyDelete', t.canDelete],
                      ['canManageUsers', language === 'ar' ? 'إدارة المستخدمين' : 'Manage Users'],
                      ['canManageSettings', language === 'ar' ? 'إدارة الإعدادات' : 'Manage Settings'],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={formState[key]}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, [key]: e.target.checked }))
                        }
                        className="accent-[#176B45] w-4 h-4"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-[#24382D] font-bold cursor-pointer hover:bg-black/5 dark:hover:bg-white/5"
                >
                  {language === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSavingModal}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#176B45] hover:bg-[#145C3B] text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  {isSavingModal && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {editingUser
                      ? language === 'ar'
                        ? 'حفظ التعديلات'
                        : 'Save Changes'
                      : language === 'ar'
                        ? 'حفظ المستخدم في Firestore'
                        : 'Save User to Firestore'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
