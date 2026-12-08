/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  CategoryCode,
  DocumentCategory,
  SystemSettings,
  UserRole,
  WorkflowStep,
} from '../types';

export const DEFAULT_SETTINGS: SystemSettings = {
  companyNameAr: 'FINARCH للاستثمار والأرشفة المؤسسية',
  companyNameEn: 'FINARCH Investments & Corporate Archive',
  companyLocationAr: 'القاهرة – جمهورية مصر العربية',
  companyLocationEn: 'Cairo – Egypt',
  companyCapitalEgp: 0,
  companyActivityAr: 'الاستثمار المالي وإدارة الوثائق المؤسسية',
  companyActivityEn: 'Financial Investments & Corporate Document Archiving',
  logoUrl: '/assets/aistudio/Gemini_Generated_Image_ivtzjfivtzjfivtz_03db5d79.jpg',
  autoOcrEnabled: true,
  smartClassificationEnabled: true,
  twoFactorEnabled: true,
  backupSchedule: 'daily',
  storageRetentionPolicyYears: 10,
  archivalPrefix: 'FIN',
};

export interface CategoryDescriptor {
  id: DocumentCategory;
  code: CategoryCode;
  nameAr: string;
  nameEn: string;
  departmentKey: 'legal' | 'finance' | 'board' | 'customer_service' | 'archival_unit';
  departmentAr: string;
  departmentEn: string;
}

export const ARCHIVE_CATEGORIES: CategoryDescriptor[] = [
  {
    id: 'contracts',
    code: 'CON',
    nameAr: 'العقود والاتفاقيات',
    nameEn: 'Contracts & Agreements',
    departmentKey: 'legal',
    departmentAr: 'الإدارة القانونية',
    departmentEn: 'Legal Department',
  },
  {
    id: 'financial',
    code: 'FIN',
    nameAr: 'التقارير والقوائم المالية',
    nameEn: 'Financial Reports',
    departmentKey: 'finance',
    departmentAr: 'الإدارة المالية',
    departmentEn: 'Finance Department',
  },
  {
    id: 'invoices',
    code: 'INV',
    nameAr: 'الفواتير والمدفوعات',
    nameEn: 'Invoices & Payments',
    departmentKey: 'finance',
    departmentAr: 'الإدارة المالية والمحاسبية',
    departmentEn: 'Accounting & Billing',
  },
  {
    id: 'board_decisions',
    code: 'BOD',
    nameAr: 'قرارات مجلس الإدارة',
    nameEn: 'Board Decisions',
    departmentKey: 'board',
    departmentAr: 'مجلس الإدارة',
    departmentEn: 'Board of Directors',
  },
  {
    id: 'correspondence',
    code: 'COR',
    nameAr: 'مراسلات العملاء والشركاء',
    nameEn: 'Client Correspondence',
    departmentKey: 'customer_service',
    departmentAr: 'المراسلات والعلاقات',
    departmentEn: 'Client Relations',
  },
  {
    id: 'archive_registry',
    code: 'ARC',
    nameAr: 'سجل الحصر والأرشيف',
    nameEn: 'Inventory & Archive Register',
    departmentKey: 'archival_unit',
    departmentAr: 'وحدة الأرشيف المركزي',
    departmentEn: 'Central Archive Unit',
  },
];

export function getCategoryMeta(category: DocumentCategory): CategoryDescriptor {
  return ARCHIVE_CATEGORIES.find((c) => c.id === category) || ARCHIVE_CATEGORIES[0];
}

export function buildWorkflowForCategory(category: DocumentCategory): {
  workflow: WorkflowStep[];
  initialAssigneeRole: UserRole;
} {
  if (category === 'contracts' || category === 'board_decisions') {
    return {
      initialAssigneeRole: 'legal_advisor',
      workflow: [
        {
          stepNumber: 1,
          role: 'legal_advisor',
          roleNameAr: 'المستشار القانوني',
          roleNameEn: 'Legal Advisor',
          assigneeNameAr: 'المراجعة القانونية',
          assigneeNameEn: 'Legal Review',
          status: 'pending',
        },
        {
          stepNumber: 2,
          role: 'board_chair',
          roleNameAr: 'رئيس مجلس الإدارة',
          roleNameEn: 'Chairman of the Board',
          assigneeNameAr: 'الاعتماد التنفيذي النهائي',
          assigneeNameEn: 'Executive Final Approval',
          status: 'pending',
        },
      ],
    };
  }

  if (category === 'financial' || category === 'invoices') {
    return {
      initialAssigneeRole: 'accountant',
      workflow: [
        {
          stepNumber: 1,
          role: 'accountant',
          roleNameAr: 'المحاسب والمدير المالي',
          roleNameEn: 'Financial Accountant',
          assigneeNameAr: 'المراجعة المالية',
          assigneeNameEn: 'Financial Review',
          status: 'pending',
        },
        {
          stepNumber: 2,
          role: 'board_chair',
          roleNameAr: 'رئيس مجلس الإدارة',
          roleNameEn: 'Chairman of the Board',
          assigneeNameAr: 'الاعتماد التنفيذي النهائي',
          assigneeNameEn: 'Executive Final Approval',
          status: 'pending',
        },
      ],
    };
  }

  return {
    initialAssigneeRole: 'board_chair',
    workflow: [
      {
        stepNumber: 1,
        role: 'board_chair',
        roleNameAr: 'رئيس مجلس الإدارة / الإدارة العليا',
        roleNameEn: 'Board Chair / Executive Approver',
        assigneeNameAr: 'اعتماد الأرشيف والإدارة',
        assigneeNameEn: 'Executive Archive Approval',
        status: 'pending',
      },
    ],
  };
}
