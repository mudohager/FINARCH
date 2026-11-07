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

export type CategoryCode = 'CON' | 'LEG' | 'FIN' | 'INV' | 'BOD' | 'ADM' | 'COR' | 'ARC';

export type ConfidentialityLevel = 'normal' | 'confidential' | 'top_secret';

export type DocumentStatus = 
  | 'draft' 
  | 'under_review' 
  | 'revision_requested' 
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
  titleAr: string;
  titleEn: string;
  avatarUrl: string;
  email: string;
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
  status: 'pending' | 'approved' | 'rejected' | 'revision_requested';
  comments?: string;
  updatedAt?: string;
}

export interface ContractDetails {
  contractRef: string;
  firstPartyAr: string;
  firstPartyEn: string;
  secondPartyAr: string;
  secondPartyEn: string;
  contractValue: number;
  currency: string;
  signingDate: string;
  startDate: string;
  endDate: string;
  durationMonths: number;
  subjectAr: string;
  subjectEn: string;
  obligationsAr: string[];
  obligationsEn: string[];
  legalClausesAr: string[];
  legalClausesEn: string[];
  paymentTermsAr?: string;
  paymentTermsEn?: string;
  renewalTermsAr?: string;
  renewalTermsEn?: string;
  alerts: {
    days60: boolean;
    days30: boolean;
    days7: boolean;
  };
  daysRemaining: number;
  executiveOfficerAr: string;
  executiveOfficerEn: string;
}

export interface FinancialDetails {
  reportRef: string;
  periodAr: string;
  periodEn: string;
  periodType: 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'H1' | 'H2' | 'annual';
  fiscalYear: number;
  issuanceDate: string;
  totalRevenues: number;
  operationalExpenses: number;
  adminExpenses: number;
  otherExpenses: number;
  totalExpenses: number;
  netProfit: number;
  netMarginPercent: number;
  financialAnalysisAr: string;
  financialAnalysisEn: string;
  recommendationsAr: string[];
  recommendationsEn: string[];
  attachmentsListAr: string[];
  attachmentsListEn: string[];
}

export interface InvoiceDetails {
  invoiceNumber: string;
  type: 'receivable' | 'payable';
  counterpartyAr: string;
  counterpartyEn: string;
  issueDate: string;
  dueDate: string;
  grossAmount: number;
  taxRate: number;
  taxAmount: number;
  discountAmount: number;
  netTotal: number;
  currency: string;
  paymentStatus: 'paid' | 'pending' | 'overdue';
  paymentDate?: string;
  paymentVoucherNo?: string;
  paymentProofUrl?: string;
  notesAr?: string;
  notesEn?: string;
}

export interface BoardDecisionDetails {
  resolutionNumber: string;
  resolutionYear: number;
  meetingRef: string;
  issueDate: string;
  issuingBodyAr: string;
  issuingBodyEn: string;
  subjectAr: string;
  subjectEn: string;
  decisionTextAr: string;
  decisionTextEn: string;
  executiveOwnerAr: string;
  executiveOwnerEn: string;
  startDate: string;
  deadline: string;
  budgetAllocated?: number;
  executionStatus: 'in_progress' | 'completed' | 'pending';
  committeeMembersAr?: string[];
  committeeMembersEn?: string[];
  deliverablesAr?: string;
  deliverablesEn?: string;
  attachmentsAr?: string[];
  attachmentsEn?: string[];
}

export interface CorrespondenceDetails {
  direction: 'inbound' | 'outbound';
  messageNumber: string;
  date: string;
  senderAr: string;
  senderEn: string;
  recipientAr: string;
  recipientEn: string;
  subjectAr: string;
  subjectEn: string;
  linkedDocRef?: string;
  investmentValue?: number;
  letterBodyAr: string;
  letterBodyEn: string;
  actionTakenAr: string;
  actionTakenEn: string;
  replyDate?: string;
  responsibleDeptAr: string;
  responsibleDeptEn: string;
  deliveryMethodAr: string;
  deliveryMethodEn: string;
}

export interface ArchiveRegistryDetails {
  inventoryCode: string;
  recordCategoryAr: string;
  recordCategoryEn: string;
  itemCount: number;
  physicalFormatAr: string;
  physicalFormatEn: string;
  storageCabinetAr: string;
  storageCabinetEn: string;
  retentionPeriodAr: string;
  retentionPeriodEn: string;
  retentionYears: number;
  hashChecksum: string;
  backupStatus: 'verified' | 'pending';
}

export interface DocumentVersion {
  versionNumber: number;
  createdAt: string;
  authorId: string;
  authorNameAr: string;
  authorNameEn: string;
  authorRole: UserRole;
  changeSummaryAr: string;
  changeSummaryEn: string;
  titleAr: string;
  titleEn: string;
  metadataSnapshot: Partial<ArchiveDocument>;
  contentSnapshot?: string;
  filePath?: string;
  isOriginal?: boolean;
}

export type SupportedFileType = 'pdf' | 'docx' | 'xlsx' | 'pptx' | 'image';

export type ArchivalGroupCode = 
  | 'AFD-LEG-001' 
  | 'AFD-FIN-002' 
  | 'AFD-ADM-003' 
  | 'AFD-COR-004' 
  | 'AFD-ARC-005';

export interface ArchiveDocument {
  id: string;
  archivalCode: string; // e.g. FIN-CON-2025-0001 or AFD-LEG-001
  referenceNumber: string; // e.g. LEG/2025/001
  archivalGroupCode?: ArchivalGroupCode;
  archivalGroupNameAr?: string;
  archivalGroupNameEn?: string;
  fileType?: SupportedFileType;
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
  pdfPageRange?: [number, number]; // 1-indexed page range in uploaded PDF
  filePath: string;
  originalFilePath?: string;
  ocrTextAr: string;
  ocrTextEn: string;
  summaryAr: string;
  summaryEn: string;
  keywords: string[];
  amount?: number;
  currency?: string;
  isPermanentHold: boolean;
  isDeleted: boolean;
  deletedAt?: string;
  workflow: WorkflowStep[];
  currentAssigneeRole: UserRole;
  currentAssigneeNameAr: string;
  currentAssigneeNameEn: string;
  version: number;
  versions?: DocumentVersion[];
  contentData?: any;
  createdAt: string;
  updatedAt: string;
  
  // Specific sub-type payload
  contractDetails?: ContractDetails;
  financialDetails?: FinancialDetails;
  invoiceDetails?: InvoiceDetails;
  boardDecisionDetails?: BoardDecisionDetails;
  correspondenceDetails?: CorrespondenceDetails;
  archiveRegistryDetails?: ArchiveRegistryDetails;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  userId: string;
  userNameAr: string;
  userNameEn: string;
  userRole: UserRole;
  actionType: 
    | 'create' 
    | 'update' 
    | 'approve' 
    | 'reject' 
    | 'revision_requested' 
    | 'delete' 
    | 'restore' 
    | 'export' 
    | 'ocr_process' 
    | 'setting_change' 
    | 'ai_query';
  documentId?: string;
  documentCode?: string;
  detailsAr: string;
  detailsEn: string;
  oldValue?: string;
  newValue?: string;
  ipAddress: string;
  status: 'success' | 'failed' | 'warning';
}

export interface SystemNotification {
  id: string;
  timestamp: string;
  type: 'upload' | 'assignment' | 'approved' | 'rejected' | 'revision' | 'overdue' | 'expiry_alert' | 'security';
  titleAr: string;
  titleEn: string;
  messageAr: string;
  messageEn: string;
  read: boolean;
  documentId?: string;
  actionUrl?: string;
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
  founderNameAr: string;
  founderNameEn: string;
  founderTitleAr: string;
  founderTitleEn: string;
  founderAvatarUrl: string;
  autoOcrEnabled: boolean;
  smartClassificationEnabled: boolean;
  twoFactorEnabled: boolean;
  backupSchedule: 'daily' | 'weekly';
  lastBackupDate: string;
  storageRetentionPolicyYears: number;
  archivalPrefix: string;
}
