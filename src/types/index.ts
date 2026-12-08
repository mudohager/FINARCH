/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type DocumentCategory =
  | 'contracts'
  | 'financial'
  | 'invoices'
  | 'board_decisions'
  | 'correspondence'
  | 'archive_registry';

export type CategoryCode = 'CON' | 'FIN' | 'INV' | 'BOD' | 'COR' | 'ARC';

export type ConfidentialityLevel = 'normal' | 'confidential' | 'top_secret';

export type DocumentStatus =
  | 'draft'
  | 'pending_review'
  | 'approved'
  | 'rejected'
  | 'archived';

export type UserRole =
  | 'admin'
  | 'board_chair'
  | 'accountant'
  | 'legal_advisor'
  | 'employee';

export interface User {
  id: string;
  nameAr: string;
  nameEn: string;
  role: UserRole;
  status?: 'active' | 'disabled';
  isTestSession?: boolean;
  linkedUid?: string;
  titleAr: string;
  titleEn: string;
  avatarUrl: string;
  email?: string;
  departmentAr: string;
  departmentEn: string;
  canViewTopSecret: boolean;
  canApproveWorkflows: boolean;
  canManageSettings: boolean;
  canManageUsers: boolean;
  canPermanentlyDelete: boolean;
}

export interface WorkflowStep {
  stepNumber: number;
  role: UserRole;
  roleNameAr: string;
  roleNameEn: string;
  assigneeNameAr: string;
  assigneeNameEn: string;
  status: 'pending' | 'approved' | 'rejected';
  comments?: string;
  updatedAt?: string;
}

export interface StatusHistoryEntry {
  action: 'upload' | 'ocr_run' | 'submit' | 'approve' | 'reject' | 'resubmit' | 'edit' | 'delete' | 'restore';
  actorUid: string;
  actorNameAr: string;
  actorNameEn: string;
  actorRole: UserRole;
  timestamp: string;
  comment?: string;
}

export type SupportedFileType = 'pdf' | 'docx' | 'xlsx' | 'image';

export interface ParsedSheet {
  name: string;
  rows: string[][];
}

export interface ArchiveDocument {
  id: string;
  archivalCode: string;
  referenceNumber: string;
  fileType: SupportedFileType;
  mimeType: string;
  fileName: string;
  fileSize: number;
  fileHash: string;
  storagePath: string;
  downloadUrl: string;
  category: DocumentCategory;
  categoryCode: CategoryCode;
  titleAr: string;
  titleEn: string;
  departmentAr: string;
  departmentEn: string;
  departmentKey: 'legal' | 'finance' | 'board' | 'customer_service' | 'archival_unit';
  year: number;
  date: string;
  relatedPartyAr: string;
  relatedPartyEn: string;
  confidentiality: ConfidentialityLevel;
  status: DocumentStatus;
  pageCount: number;
  ocrTextAr: string;
  ocrTextEn: string;
  summaryAr: string;
  summaryEn: string;
  keywords: string[];
  amount: number;
  currency: string;
  uploaderUid: string;
  uploaderNameAr: string;
  uploaderNameEn: string;
  assignedReviewerRole: UserRole;
  workflow: WorkflowStep[];
  statusHistory: StatusHistoryEntry[];
  rejectionReason: string;
  isPermanentHold: boolean;
  isDeleted: boolean;
  deletedAt: string;
  version: number;
  createdAt: string;
  updatedAt: string;

  // Optional hydrated preview data from /documents/{id}/preview/parsed
  previewHtml?: string;
  previewSheets?: ParsedSheet[];

  // Backward-compatible optional aliases used by detail subviews
  filePath?: string;
  currentAssigneeRole?: UserRole;
  currentAssigneeNameAr?: string;
  currentAssigneeNameEn?: string;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  userId: string;
  userNameAr: string;
  userNameEn: string;
  userRole: UserRole;
  actionType:
    | 'upload'
    | 'ocr_run'
    | 'edit'
    | 'submit'
    | 'approve'
    | 'reject'
    | 'resubmit'
    | 'view'
    | 'download'
    | 'delete'
    | 'restore'
    | 'setting_change'
    | 'user_role_change'
    | 'ai_query';
  documentId: string;
  documentCode: string;
  detailsAr: string;
  detailsEn: string;
  status: 'success' | 'failed' | 'warning';
}

export interface SystemNotification {
  id: string;
  timestamp: string;
  actorUid: string;
  targetUid: string;
  targetRole: UserRole | 'all';
  type: 'upload' | 'assignment' | 'approved' | 'rejected' | 'resubmitted' | 'expiry_alert' | 'security';
  titleAr: string;
  titleEn: string;
  messageAr: string;
  messageEn: string;
  read: boolean;
  documentId: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

export interface SystemSettings {
  companyNameAr: string;
  companyNameEn: string;
  companyLocationAr: string;
  companyLocationEn: string;
  companyCapitalEgp: number;
  companyActivityAr: string;
  companyActivityEn: string;
  logoUrl: string;
  autoOcrEnabled: boolean;
  smartClassificationEnabled: boolean;
  twoFactorEnabled: boolean;
  backupSchedule: 'daily' | 'weekly';
  storageRetentionPolicyYears: number;
  archivalPrefix: string;
}
