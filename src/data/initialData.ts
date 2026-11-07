/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArchiveDocument, User, SystemSettings, AuditLogItem, SystemNotification } from '../types';

export const FOUNDER_USER: User = {
  id: 'usr_founder_001',
  nameAr: 'محمود وليد حجر',
  nameEn: 'Mahmoud Waleed Hagar',
  role: 'admin',
  titleAr: 'مؤسس ومدير النظام',
  titleEn: 'Founder & System Administrator',
  avatarUrl: '/assets/aistudio/GU__12__82b55052.jpg',
  email: 'm.hagar@finarch.investments',
  departmentAr: 'الإدارة العليا ونظم المعلومات',
  departmentEn: 'Executive Management & Archival IT',
  canViewTopSecret: true,
  canApproveWorkflows: true,
  canManageSettings: true,
  canManageUsers: true,
  canPermanentlyDelete: true,
};

export const SYSTEM_USERS: User[] = [
  FOUNDER_USER,
  {
    id: 'usr_board_002',
    nameAr: 'م. طارق القباني',
    nameEn: 'Eng. Tarek El-Kabbani',
    role: 'board_chair',
    titleAr: 'رئيس مجلس الإدارة',
    titleEn: 'Chairman of the Board',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    email: 'tarek.kabbani@ofok-invest.com',
    departmentAr: 'مجلس الإدارة',
    departmentEn: 'Board of Directors',
    canViewTopSecret: true,
    canApproveWorkflows: true,
    canManageSettings: false,
    canManageUsers: false,
    canPermanentlyDelete: false,
  },
  {
    id: 'usr_legal_003',
    nameAr: 'المستشار نبيل فاروق',
    nameEn: 'Counselor Nabil Farouk',
    role: 'legal_advisor',
    titleAr: 'مدير الإدارة القانونية والمستشار العام',
    titleEn: 'Legal Director & General Counsel',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    email: 'nabil.farouk@ofok-invest.com',
    departmentAr: 'الإدارة القانونية',
    departmentEn: 'Legal Department',
    canViewTopSecret: true,
    canApproveWorkflows: true,
    canManageSettings: false,
    canManageUsers: false,
    canPermanentlyDelete: false,
  },
  {
    id: 'usr_finance_004',
    nameAr: 'أ. هاني عبد الرحمن',
    nameEn: 'Hany Abdel-Rahman, CPA',
    role: 'accountant',
    titleAr: 'المدير المالي والمحاسبي',
    titleEn: 'Chief Financial Officer & Head Accountant',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    email: 'hany.rahman@ofok-invest.com',
    departmentAr: 'الإدارة المالية والمحاسبية',
    departmentEn: 'Financial & Accounting Department',
    canViewTopSecret: true,
    canApproveWorkflows: true,
    canManageSettings: false,
    canManageUsers: false,
    canPermanentlyDelete: false,
  },
  {
    id: 'usr_employee_005',
    nameAr: 'أ. سارة منصور',
    nameEn: 'Sara Mansour',
    role: 'employee',
    titleAr: 'أخصائي الوثائق والأرشيف الإلكتروني',
    titleEn: 'Electronic Archival & Document Specialist',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    email: 'sara.mansour@ofok-invest.com',
    departmentAr: 'وحدة الأرشيف والسجلات',
    departmentEn: 'Archival & Records Unit',
    canViewTopSecret: false,
    canApproveWorkflows: false,
    canManageSettings: false,
    canManageUsers: false,
    canPermanentlyDelete: false,
  },
];

export const INITIAL_SETTINGS: SystemSettings = {
  companyNameAr: 'شركة أفق للاستثمار والتنمية',
  companyNameEn: 'Ofok Investment & Development Co.',
  companyLocationAr: 'القاهرة الجديدة – جمهورية مصر العربية',
  companyLocationEn: 'New Cairo – Egypt',
  companyCapitalEgp: 50000000,
  companyActivityAr: 'الاستثمار العقاري، وإدارة المشروعات، والتمويل الاستثماري',
  companyActivityEn: 'Real Estate Investment, Project Management & Venture Financing',
  logoUrl: '/assets/aistudio/Gemini_Generated_Image_ivtzjfivtzjfivtz_03db5d79.jpg',
  founderNameAr: 'محمود وليد حجر',
  founderNameEn: 'Mahmoud Waleed Hagar',
  founderTitleAr: 'Founder & System Administrator',
  founderTitleEn: 'Founder & System Administrator',
  founderAvatarUrl: '/assets/aistudio/GU__12__82b55052.jpg',
  autoOcrEnabled: true,
  smartClassificationEnabled: true,
  twoFactorEnabled: true,
  backupSchedule: 'daily',
  lastBackupDate: '2026-10-31 04:00 AM',
  storageRetentionPolicyYears: 10,
  archivalPrefix: 'FIN',
};

const PDF_ASSET_PATH = '/assets/aistudio/________________1__fadf7baf.pdf';

export const INITIAL_DOCUMENTS: ArchiveDocument[] = [
  // 1. CONTRACT 1 from PDF (LEG-001/2025)
  {
    id: 'doc_con_001',
    archivalCode: 'FIN-CON-2025-000101',
    referenceNumber: 'LEG-001/2025',
    category: 'contracts',
    categoryCode: 'CON',
    titleAr: 'عقد شراكة استثمارية – تطوير مشروع عقاري تجاري',
    titleEn: 'Investment Partnership Agreement – Commercial Real Estate Development',
    departmentAr: 'الإدارة القانونية',
    departmentEn: 'Legal Department',
    departmentKey: 'legal',
    year: 2025,
    date: '2025-01-15',
    relatedPartyAr: 'شركة النخبة للتطوير العقاري',
    relatedPartyEn: 'El Nokhbar Real Estate Development',
    confidentiality: 'confidential',
    status: 'approved',
    pageCount: 3,
    pdfPageRange: [1, 2],
    filePath: PDF_ASSET_PATH,
    amount: 12000000,
    currency: 'EGP',
    isPermanentHold: true,
    isDeleted: false,
    version: 1,
    createdAt: '2025-01-15T09:00:00Z',
    updatedAt: '2025-01-16T14:30:00Z',
    currentAssigneeRole: 'admin',
    currentAssigneeNameAr: 'محمود وليد حجر',
    currentAssigneeNameEn: 'Mahmoud Waleed Hagar',
    keywords: ['شراكة استثمارية', 'تطوير عقاري', 'القاهرة الجديدة', 'النخبة', '12 مليون'],
    summaryAr: 'إقامة شراكة استثمارية لتطوير مشروع عقاري تجاري بمنطقة القاهرة الجديدة بقيمة 12,000,000 جنيه مصري لمدة 3 سنوات قابلة للتجديد باتفاق الطرفين.',
    summaryEn: 'Strategic investment partnership to develop a prime commercial property in New Cairo valued at 12M EGP for a 3-year term with renewal options.',
    ocrTextAr: `شركة أفق للاستثمار والتنمية
الوثيقة الأولى: ملف العقود والاتفاقيات الاستثمارية (AFD-LEG-001 / LEG/2025/001)
العقد الأول: عقد شراكة استثمارية
رقم العقد: LEG-001/2025
تاريخ التوقيع: 15 يناير 2025
الطرف الأول: شركة أفق للاستثمار والتنمية.
الطرف الثاني: شركة النخبة للتطوير العقاري.
موضوع العقد: إقامة شراكة استثمارية لتطوير مشروع عقاري تجاري بمنطقة القاهرة الجديدة.
قيمة الاستثمار: 12,000,000 جنيه مصري.
مدة العقد: 3 سنوات قابلة للتجديد باتفاق الطرفين.
الالتزامات: توفير التمويل اللازم، والإشراف على تنفيذ المشروع، وتقديم تقارير دورية عن مراحل الإنجاز.
الشروط القانونية: عدم جواز التنازل عن الحقوق التعاقدية دون موافقة كتابية من الطرف الآخر، والالتزام ببنود السرية والتعويض عن الإخلال بالتعاقد.`,
    ocrTextEn: `Ofok Investment and Development Co.
Document 1: Investment Contracts File (AFD-LEG-001 / LEG/2025/001)
Contract 1: Investment Partnership Contract
Ref: LEG-001/2025
Signing Date: January 15, 2025
First Party: Ofok Investment and Development Co.
Second Party: El Nokhbar Real Estate Development.
Subject: Establishing investment partnership to develop a commercial real estate project in New Cairo.
Investment Value: 12,000,000 EGP.
Contract Term: 3 years renewable by mutual written consent.
Obligations: Provide necessary financing, oversee project execution, submit periodic milestone reports.
Legal Conditions: Non-assignment of contractual rights without prior written consent, adherence to confidentiality and breach compensations.`,
    workflow: [
      {
        stepNumber: 1,
        role: 'legal_advisor',
        roleNameAr: 'المستشار القانوني',
        roleNameEn: 'Legal Advisor',
        assigneeNameAr: 'المستشار نبيل فاروق',
        assigneeNameEn: 'Counselor Nabil Farouk',
        status: 'approved',
        comments: 'تمت المراجعة القانونية وصياغة بنود التحكيم والسرية بدقة.',
        updatedAt: '2025-01-15T11:00:00Z',
      },
      {
        stepNumber: 2,
        role: 'board_chair',
        roleNameAr: 'رئيس مجلس الإدارة',
        roleNameEn: 'Board Chairman',
        assigneeNameAr: 'م. طارق القباني',
        assigneeNameEn: 'Eng. Tarek El-Kabbani',
        status: 'approved',
        comments: 'معتمد وفقاً للقرار الاستراتيجي المالي لعام 2025.',
        updatedAt: '2025-01-16T14:30:00Z',
      },
    ],
    contractDetails: {
      contractRef: 'LEG-001/2025',
      firstPartyAr: 'شركة أفق للاستثمار والتنمية',
      firstPartyEn: 'Ofok Investment and Development Co.',
      secondPartyAr: 'شركة النخبة للتطوير العقاري',
      secondPartyEn: 'El Nokhbar Real Estate Development',
      contractValue: 12000000,
      currency: 'EGP',
      signingDate: '2025-01-15',
      startDate: '2025-01-15',
      endDate: '2028-01-14',
      durationMonths: 36,
      subjectAr: 'إقامة شراكة استثمارية لتطوير مشروع عقاري تجاري بمنطقة القاهرة الجديدة',
      subjectEn: 'Investment partnership to develop a commercial real estate project in New Cairo',
      obligationsAr: [
        'توفير التمويل الاستثماري المخصص للمشروع بمبلغ 12 مليون جنيه',
        'الإشراف الهندسي والمالي الدوري على مراحل تنفيذ الأعمال الإنشائية',
        'تقديم تقارير دورية ربع سنوية عن مراحل الإنجاز والتدفقات النقدية'
      ],
      obligationsEn: [
        'Provide earmarked project financing of 12M EGP',
        'Periodic technical and financial supervision over construction phases',
        'Submit quarterly milestone progress and cash flow reports'
      ],
      legalClausesAr: [
        'عدم جواز التنازل عن الحقوق التعاقدية دون موافقة كتابية مسبقة من الطرف الآخر',
        'الالتزام الصارم ببنود السرية التجارية وحماية الملكية الفكرية',
        'التعويض الكامل عن أي إخلال بأي بند من بنود التعاقد'
      ],
      legalClausesEn: [
        'No assignment of contractual rights without prior written consent',
        'Strict confidentiality of commercial terms and project blueprints',
        'Full compensation for breach of contractual clauses'
      ],
      alerts: { days60: false, days30: false, days7: false },
      daysRemaining: 440,
      executiveOfficerAr: 'المستشار نبيل فاروق',
      executiveOfficerEn: 'Counselor Nabil Farouk',
    },
  },

  // 2. CONTRACT 2 from PDF (LEG-002/2025)
  {
    id: 'doc_con_002',
    archivalCode: 'FIN-CON-2025-000102',
    referenceNumber: 'LEG-002/2025',
    category: 'contracts',
    categoryCode: 'CON',
    titleAr: 'عقد توريد معدات وتجهيزات صناعية للمشروع الإداري',
    titleEn: 'Supply Agreement – Industrial & Administrative Equipment',
    departmentAr: 'الإدارة القانونية',
    departmentEn: 'Legal Department',
    departmentKey: 'legal',
    year: 2025,
    date: '2025-03-10',
    relatedPartyAr: 'شركة المستقبل للتوريدات الصناعية',
    relatedPartyEn: 'El Mostaqbal Industrial Supplies',
    confidentiality: 'normal',
    status: 'approved',
    pageCount: 2,
    pdfPageRange: [2, 2],
    filePath: PDF_ASSET_PATH,
    amount: 3500000,
    currency: 'EGP',
    isPermanentHold: false,
    isDeleted: false,
    version: 1,
    createdAt: '2025-03-10T10:00:00Z',
    updatedAt: '2025-03-12T16:00:00Z',
    currentAssigneeRole: 'accountant',
    currentAssigneeNameAr: 'أ. هاني عبد الرحمن',
    currentAssigneeNameEn: 'Hany Abdel-Rahman, CPA',
    keywords: ['توريد معدات', 'أجهزة إدارية', 'المستقبل', '3.5 مليون', 'ضمان وصيانة'],
    summaryAr: 'توريد أجهزة ومعدات وتجهيزات لمشروع إداري تابع للشركة بقيمة 3,500,000 جنيه مصري خلال 90 يوماً.',
    summaryEn: 'Supply contract for equipment and technical fixtures for the administrative facility, total 3.5M EGP over 90 days.',
    ocrTextAr: `العقد الثاني: عقد توريد معدات وتجهيزات
رقم العقد: LEG-002/2025
تاريخ التوقيع: 10 مارس 2025
الطرف الأول: شركة أفق للاستثمار والتنمية.
الطرف الثاني: شركة المستقبل للتوريدات الصناعية.
موضوع العقد: توريد أجهزة ومعدات وتجهيزات لمشروع إداري تابع للشركة.
القيمة الإجمالية: 3,500,000 جنيه مصري.
مدة التنفيذ: 90 يوماً من تاريخ توقيع العقد.
طريقة السداد: %30 دفعة مقدمة، و%40 عند التسليم، و%30 بعد الفحص والاستلام النهائي.
شروط الاستلام: مطابقة المعدات للمواصفات الفنية المتفق عليها، وتقديم شهادات الضمان والصيانة.`,
    ocrTextEn: `Contract 2: Equipment & Fixtures Supply Agreement
Contract Ref: LEG-002/2025
Signing Date: March 10, 2025
First Party: Ofok Investment and Development Co.
Second Party: El Mostaqbal Industrial Supplies.
Subject: Supply of equipment and systems for company's administrative facility.
Total Value: 3,500,000 EGP.
Execution Period: 90 days from execution date.
Payment Schedule: 30% upfront, 40% upon delivery, 30% after final inspection.
Acceptance Conditions: Conformance to specifications, warranty and maintenance certificates.`,
    workflow: [
      {
        stepNumber: 1,
        role: 'legal_advisor',
        roleNameAr: 'المستشار القانوني',
        roleNameEn: 'Legal Advisor',
        assigneeNameAr: 'المستشار نبيل فاروق',
        assigneeNameEn: 'Counselor Nabil Farouk',
        status: 'approved',
        comments: 'معتمد وجدول السداد متوافق مع الموازنة.',
        updatedAt: '2025-03-11T12:00:00Z',
      },
      {
        stepNumber: 2,
        role: 'accountant',
        roleNameAr: 'المسؤول المالي',
        roleNameEn: 'Financial Officer',
        assigneeNameAr: 'أ. هاني عبد الرحمن',
        assigneeNameEn: 'Hany Abdel-Rahman, CPA',
        status: 'approved',
        comments: 'تم صرف الدفعة المقدمة بنسبة 30%.',
        updatedAt: '2025-03-12T16:00:00Z',
      },
    ],
    contractDetails: {
      contractRef: 'LEG-002/2025',
      firstPartyAr: 'شركة أفق للاستثمار والتنمية',
      firstPartyEn: 'Ofok Investment and Development Co.',
      secondPartyAr: 'شركة المستقبل للتوريدات الصناعية',
      secondPartyEn: 'El Mostaqbal Industrial Supplies',
      contractValue: 3500000,
      currency: 'EGP',
      signingDate: '2025-03-10',
      startDate: '2025-03-10',
      endDate: '2025-06-08',
      durationMonths: 3,
      subjectAr: 'توريد أجهزة ومعدات وتجهيزات لمشروع إداري تابع للشركة',
      subjectEn: 'Supply of equipment and fixtures for the administrative complex',
      obligationsAr: [
        'تسليم المعدات كاملة خلال 90 يوماً من توقيع العقد',
        'تقديم شهادات الضمان المعتمدة لمدة لا تقل عن سنتين',
        'توفير طاقم صيانة متخصص للتدريب الأولي'
      ],
      obligationsEn: [
        'Deliver complete equipment within 90 days of contract signing',
        'Provide certified warranty coverage for at least 2 years',
        'Provide technical staff for initial training and deployment'
      ],
      legalClausesAr: [
        'غرامة تأخير قدرها 1% عن كل أسبوع تأخير بحد أقصى 10%',
        'حق المشتري في رفض الشحنة غير المطابقة للشروط'
      ],
      legalClausesEn: [
        'Delay penalty of 1% per week up to a maximum of 10%',
        'Buyer reserve right to reject non-compliant inventory'
      ],
      alerts: { days60: false, days30: false, days7: false },
      daysRemaining: 0,
      executiveOfficerAr: 'أ. هاني عبد الرحمن',
      executiveOfficerEn: 'Hany Abdel-Rahman, CPA',
    },
  },

  // 3. CONTRACT 3 from PDF (LEG-003/2025)
  {
    id: 'doc_con_003',
    archivalCode: 'FIN-CON-2025-000103',
    referenceNumber: 'LEG-003/2025',
    category: 'contracts',
    categoryCode: 'CON',
    titleAr: 'عقد إدارة وتشغيل مشروع تجاري',
    titleEn: 'Commercial Project Management & Operation Agreement',
    departmentAr: 'الإدارة القانونية',
    departmentEn: 'Legal Department',
    departmentKey: 'legal',
    year: 2025,
    date: '2025-06-20',
    relatedPartyAr: 'شركة الريادة لإدارة المشروعات',
    relatedPartyEn: 'El Reyada Project Management',
    confidentiality: 'confidential',
    status: 'approved',
    pageCount: 2,
    pdfPageRange: [2, 3],
    filePath: PDF_ASSET_PATH,
    amount: 5000000,
    currency: 'EGP',
    isPermanentHold: true,
    isDeleted: false,
    version: 1,
    createdAt: '2025-06-20T11:00:00Z',
    updatedAt: '2025-06-22T13:00:00Z',
    currentAssigneeRole: 'admin',
    currentAssigneeNameAr: 'محمود وليد حجر',
    currentAssigneeNameEn: 'Mahmoud Waleed Hagar',
    keywords: ['إدارة وتشغيل', 'مشروع تجاري', 'الريادة', '5 سنوات', 'مؤشرات أداء'],
    summaryAr: 'إدارة وتشغيل أحد المشروعات التجارية المملوكة للشركة لمدة 5 سنوات، بقيمة تقديرية 5,000,000 جنيه خلال السنة الأولى.',
    summaryEn: 'Operation and management contract for commercial property for a 5-year duration, estimated 5M EGP first year budget.',
    ocrTextAr: `العقد الثالث: عقد إدارة وتشغيل مشروع تجاري
رقم العقد: LEG-003/2025
تاريخ التوقيع: 20 يونيو 2025
الطرف الأول: شركة أفق للاستثمار والتنمية.
الطرف الثاني: شركة الريادة لإدارة المشروعات.
موضوع العقد: إدارة وتشغيل أحد المشروعات التجارية المملوكة للشركة.
مدة العقد: 5 سنوات.
القيمة التقديرية للاتفاق: 5,000,000 جنيه خلال السنة الأولى وفقاً للموازنة التشغيلية الافتراضية.
الالتزامات: إدارة الموارد البشرية، ومتابعة الإيرادات والمصروفات، وإعداد تقارير تشغيل شهرية، والمحافظة على الأصول.
الشروط: الالتزام بمؤشرات الأداء المحددة، وتقديم كشف مالي دوري للإدارة المختصة.`,
    ocrTextEn: `Contract 3: Commercial Project Management and Operation Contract
Ref: LEG-003/2025
Signing Date: June 20, 2025
First Party: Ofok Investment and Development Co.
Second Party: El Reyada Project Management.
Subject: Operating and managing a commercial investment asset owned by the company.
Term: 5 years.
Estimated Value: 5,000,000 EGP for the first year based on operating budget.
Obligations: Human resource operations, monitoring revenue and expenses, monthly reports, asset maintenance.
Conditions: Compliance with KPIs and periodic financial reporting.`,
    workflow: [
      {
        stepNumber: 1,
        role: 'legal_advisor',
        roleNameAr: 'المستشار القانوني',
        roleNameEn: 'Legal Advisor',
        assigneeNameAr: 'المستشار نبيل فاروق',
        assigneeNameEn: 'Counselor Nabil Farouk',
        status: 'approved',
        comments: 'معتمد مع تدقيق بنود تقاسم الإيرادات ونسب التشغيل.',
        updatedAt: '2025-06-21T10:00:00Z',
      },
    ],
    contractDetails: {
      contractRef: 'LEG-003/2025',
      firstPartyAr: 'شركة أفق للاستثمار والتنمية',
      firstPartyEn: 'Ofok Investment and Development Co.',
      secondPartyAr: 'شركة الريادة لإدارة المشروعات',
      secondPartyEn: 'El Reyada Project Management',
      contractValue: 5000000,
      currency: 'EGP',
      signingDate: '2025-06-20',
      startDate: '2025-06-20',
      endDate: '2030-06-19',
      durationMonths: 60,
      subjectAr: 'إدارة وتشغيل أحد المشروعات التجارية المملوكة للشركة',
      subjectEn: 'Operation and management of prime commercial property',
      obligationsAr: [
        'إدارة الموارد البشرية والتشغيل اليومي للمركز التجاري',
        'متابعة التحصيلات والإيرادات والمصروفات التشغيلية',
        'إعداد تقارير أداء دورية شهرية للإدارة العليا'
      ],
      obligationsEn: [
        'HR and facility daily operations management',
        'Collections, revenues and operational OPEX oversight',
        'Monthly detailed management reports for executive board'
      ],
      legalClausesAr: [
        'الالتزام الصارم بمؤشرات قياس الأداء (KPIs)',
        'فسخ العقد فوراً في حال عدم تحقيق نسب الإشغال التعاقدية'
      ],
      legalClausesEn: [
        'Mandatory compliance with performance KPIs',
        'Immediate termination trigger on consecutive occupancy shortfall'
      ],
      alerts: { days60: false, days30: false, days7: false },
      daysRemaining: 1320,
      executiveOfficerAr: 'محمود وليد حجر',
      executiveOfficerEn: 'Mahmoud Waleed Hagar',
    },
  },

  // 4. CONTRACT 4 from PDF (LEG-004/2025)
  {
    id: 'doc_con_004',
    archivalCode: 'FIN-CON-2025-000104',
    referenceNumber: 'LEG-004/2025',
    category: 'contracts',
    categoryCode: 'CON',
    titleAr: 'عقد تمويل وتسهيلات استثمارية للتوسع',
    titleEn: 'Investment Financing & Credit Facility Agreement',
    departmentAr: 'الإدارة القانونية',
    departmentEn: 'Legal Department',
    departmentKey: 'legal',
    year: 2025,
    date: '2025-09-05',
    relatedPartyAr: 'شركة التمويل المتقدم',
    relatedPartyEn: 'Advanced Financing Co.',
    confidentiality: 'top_secret',
    status: 'approved',
    pageCount: 2,
    pdfPageRange: [3, 3],
    filePath: PDF_ASSET_PATH,
    amount: 8000000,
    currency: 'EGP',
    isPermanentHold: true,
    isDeleted: false,
    version: 1,
    createdAt: '2025-09-05T09:30:00Z',
    updatedAt: '2025-09-07T11:00:00Z',
    currentAssigneeRole: 'board_chair',
    currentAssigneeNameAr: 'م. طارق القباني',
    currentAssigneeNameEn: 'Eng. Tarek El-Kabbani',
    keywords: ['تمويل استثماري', 'تسهيلات', 'التمويل المتقدم', '8 ملايين', 'أصول وتوسعات'],
    summaryAr: 'توفير تمويل استثماري بقيمة 8,000,000 جنيه مصري لمدة 24 شهراً لشراء أصول وتجهيزات جديدة وتغطية تكاليف التوسع.',
    summaryEn: 'Credit facility for 8M EGP over 24 months to finance asset acquisition and corporate expansion projects.',
    ocrTextAr: `العقد الرابع: عقد تمويل استثماري
رقم العقد: LEG-004/2025
تاريخ التوقيع: 5 سبتمبر 2025
الطرف الأول: شركة أفق للاستثمار والتنمية.
الطرف الثاني: شركة التمويل المتقدم.
موضوع العقد: توفير تمويل لدعم التوسع في المشروعات الاستثمارية.
قيمة التمويل: 8,000,000 جنيه مصري.
مدة التمويل: 24 شهراً.
الغرض: تمويل شراء أصول وتجهيزات جديدة وتغطية جزء من تكاليف التوسع.
الالتزامات: استخدام التمويل في الأغراض المحددة، وتقديم تقارير عن أوجه الإنفاق، والالتزام بجدول السداد المتفق عليه.`,
    ocrTextEn: `Contract 4: Investment Financing Contract
Ref: LEG-004/2025
Signing Date: September 5, 2025
First Party: Ofok Investment and Development Co.
Second Party: Advanced Financing Co.
Subject: Providing financing to support investment project expansion.
Value: 8,000,000 EGP.
Financing Term: 24 months.
Purpose: Fund acquisition of new assets and equipment and cover expansion costs.
Obligations: Dedicated usage for stated purpose, expenditure breakdown reports, adherence to amortization schedule.`,
    workflow: [
      {
        stepNumber: 1,
        role: 'accountant',
        roleNameAr: 'المسؤول المالي',
        roleNameEn: 'Financial Officer',
        assigneeNameAr: 'أ. هاني عبد الرحمن',
        assigneeNameEn: 'Hany Abdel-Rahman, CPA',
        status: 'approved',
        comments: 'معدل الفائدة وجدول السداد ملائم للتدفقات النقدية السنوية.',
        updatedAt: '2025-09-06T14:00:00Z',
      },
      {
        stepNumber: 2,
        role: 'board_chair',
        roleNameAr: 'رئيس مجلس الإدارة',
        roleNameEn: 'Board Chairman',
        assigneeNameAr: 'م. طارق القباني',
        assigneeNameEn: 'Eng. Tarek El-Kabbani',
        status: 'approved',
        comments: 'معتمد بناء على موافقة مجلس الإدارة.',
        updatedAt: '2025-09-07T11:00:00Z',
      },
    ],
    contractDetails: {
      contractRef: 'LEG-004/2025',
      firstPartyAr: 'شركة أفق للاستثمار والتنمية',
      firstPartyEn: 'Ofok Investment and Development Co.',
      secondPartyAr: 'شركة التمويل المتقدم',
      secondPartyEn: 'Advanced Financing Co.',
      contractValue: 8000000,
      currency: 'EGP',
      signingDate: '2025-09-05',
      startDate: '2025-09-05',
      endDate: '2027-09-04',
      durationMonths: 24,
      subjectAr: 'توفير تمويل استثماري لدعم التوسع في المشروعات القائمة والجديدة',
      subjectEn: 'Investment financing facility for expansion of existing and new ventures',
      obligationsAr: [
        'استخدام التمويل حصرياً في شراء الأصول والتجهيزات الرأسمالية',
        'تقديم تقارير مراجعة محاسبية ربع سنوية لأوجه الصرف',
        'الالتزام بسداد الأقساط الربع سنوية في مواعيدها المحددة'
      ],
      obligationsEn: [
        'Exclusively allocate funds for capital assets and equipment',
        'Submit quarterly certified disbursement audits',
        'Strictly adhere to quarterly debt service amortization schedule'
      ],
      legalClausesAr: [
        'رهن تجاري على الأصول المشتراة لصالح جهة التمويل',
        'استحقاق كامل المتبقي في حال التخلف عن سداد قسطين متتاليين'
      ],
      legalClausesEn: [
        'Commercial lien on purchased equipment until full settlement',
        'Acceleration clause triggers if two consecutive payments default'
      ],
      alerts: { days60: false, days30: false, days7: false },
      daysRemaining: 308,
      executiveOfficerAr: 'أ. هاني عبد الرحمن',
      executiveOfficerEn: 'Hany Abdel-Rahman, CPA',
    },
  },

  // 5. FINANCIAL REPORT 1: Q1/2025 (FIN-Q1/2025)
  {
    id: 'doc_fin_001',
    archivalCode: 'FIN-FIN-2025-000201',
    referenceNumber: 'FIN-Q1/2025',
    category: 'financial',
    categoryCode: 'FIN',
    titleAr: 'تقرير الأداء المالي للربع الأول 2025',
    titleEn: 'Q1 2025 Financial Performance Report',
    departmentAr: 'الإدارة المالية والمحاسبية',
    departmentEn: 'Financial & Accounting Department',
    departmentKey: 'finance',
    year: 2025,
    date: '2025-04-10',
    relatedPartyAr: 'شركة أفق للاستثمار – الإدارة المالية',
    relatedPartyEn: 'Ofok Investment – Finance Dept',
    confidentiality: 'top_secret',
    status: 'approved',
    pageCount: 3,
    pdfPageRange: [3, 4],
    filePath: PDF_ASSET_PATH,
    amount: 6500000,
    currency: 'EGP',
    isPermanentHold: true,
    isDeleted: false,
    version: 1,
    createdAt: '2025-04-10T08:00:00Z',
    updatedAt: '2025-04-12T15:00:00Z',
    currentAssigneeRole: 'board_chair',
    currentAssigneeNameAr: 'م. طارق القباني',
    currentAssigneeNameEn: 'Eng. Tarek El-Kabbani',
    keywords: ['الربع الأول', 'إيرادات 6.5 مليون', 'صافي ربح 2.3 مليون', 'أداء مالي', 'Q1-2025'],
    summaryAr: 'تقرير الأداء المالي للربع الأول 2025: إجمالي الإيرادات 6.5 مليون جنيه، إجمالي المصروفات 4.2 مليون جنيه، صافي الربح 2.3 مليون جنيه بنسبة هامش ربح 35.4%.',
    summaryEn: 'Q1 2025 Financial Performance: 6.5M EGP gross revenue, 4.2M EGP total expenses, 2.3M EGP net profit (35.4% net margin).',
    ocrTextAr: `الوثيقة الثانية: ملف التقارير والقوائم المالية (AFD-FIN-002 / FIN/2025/002)
التقرير الأول: تقرير الأداء المالي للربع الأول
رقم التقرير: FIN-Q1/2025.
تاريخ الإصدار: 10 أبريل 2025.
الفترة المغطاة: يناير – مارس 2025.
البيانات المالية:
- إجمالي الإيرادات: 6,500,000 جنيه مصري
- المصروفات التشغيلية: 2,700,000 جنيه مصري
- المصروفات الإدارية: 900,000 جنيه مصري
- المصروفات الأخرى: 600,000 جنيه مصري
- إجمالي المصروفات: 4,200,000 جنيه مصري
- صافي الربح: 2,300,000 جنيه مصري
التحليل المالي: أظهر التقرير تحقيق الشركة أرباحاً خلال الربع الأول نتيجة الإيرادات الناتجة عن الأنشطة الاستثمارية والتعاقدات الجديدة. كما أوصى التقرير بزيادة الرقابة على المصروفات التشغيلية وتحسين كفاءة استخدام الموارد المالية.`,
    ocrTextEn: `Document 2: Financial Reports and Statements (AFD-FIN-002 / FIN/2025/002)
Report 1: Q1 Financial Performance Report
Ref: FIN-Q1/2025
Issuance Date: April 10, 2025
Period Covered: January – March 2025
Financial Data:
- Gross Revenue: 6,500,000 EGP
- Operational Expenses: 2,700,000 EGP
- Administrative Expenses: 900,000 EGP
- Other Expenses: 600,000 EGP
- Total Expenses: 4,200,000 EGP
- Net Profit: 2,300,000 EGP
Financial Analysis: Demonstrated robust quarterly earnings driven by investment activities and new contracts. Recommended stricter control over operational expenses.`,
    workflow: [
      {
        stepNumber: 1,
        role: 'accountant',
        roleNameAr: 'المحاسب المالي',
        roleNameEn: 'Head Accountant',
        assigneeNameAr: 'أ. هاني عبد الرحمن',
        assigneeNameEn: 'Hany Abdel-Rahman, CPA',
        status: 'approved',
        comments: 'مطابق للقوائم البنكية وميزان المراجعة.',
        updatedAt: '2025-04-10T12:00:00Z',
      },
      {
        stepNumber: 2,
        role: 'board_chair',
        roleNameAr: 'رئيس مجلس الإدارة',
        roleNameEn: 'Board Chairman',
        assigneeNameAr: 'م. طارق القباني',
        assigneeNameEn: 'Eng. Tarek El-Kabbani',
        status: 'approved',
        comments: 'تمت المصادقة وعرضه على لجنة التدقيق الداخلي.',
        updatedAt: '2025-04-12T15:00:00Z',
      },
    ],
    financialDetails: {
      reportRef: 'FIN-Q1/2025',
      periodAr: 'الربع الأول (يناير – مارس 2025)',
      periodEn: 'Q1 (January – March 2025)',
      periodType: 'Q1',
      fiscalYear: 2025,
      issuanceDate: '2025-04-10',
      totalRevenues: 6500000,
      operationalExpenses: 2700000,
      adminExpenses: 900000,
      otherExpenses: 600000,
      totalExpenses: 4200000,
      netProfit: 2300000,
      netMarginPercent: 35.38,
      financialAnalysisAr: 'أظهر التقرير تحقيق الشركة أرباحاً قوية خلال الربع الأول نتيجة الإيرادات الناتجة عن الأنشطة الاستثمارية والتعاقدات الجديدة وخاصة مشروع الشراكة العقارية.',
      financialAnalysisEn: 'The report exhibited strong profitability driven by initial revenues from new commercial partnerships in New Cairo.',
      recommendationsAr: [
        'زيادة الرقابة المحاسبية على المصروفات التشغيلية',
        'تحسين كفاءة استخدام الموارد المالية وإدارة السيولة',
        'متابعة تحصيل الدفعات الاستثمارية المستحقة'
      ],
      recommendationsEn: [
        'Tighten operational expenditure controls',
        'Optimize working capital and short-term liquidity yields',
        'Accelerate inbound partner receivables collection'
      ],
      attachmentsListAr: [
        'قائمة الدخل للربع الأول',
        'كشف الحسابات البنكية المجمعة',
        'ملخص التدفقات النقدية'
      ],
      attachmentsListEn: [
        'Q1 Income Statement',
        'Consolidated Bank Ledger',
        'Cash Flow Breakdown'
      ],
    },
  },

  // 6. FINANCIAL REPORT 2: H1/2025 (FIN-H1/2025)
  {
    id: 'doc_fin_002',
    archivalCode: 'FIN-FIN-2025-000202',
    referenceNumber: 'FIN-H1/2025',
    category: 'financial',
    categoryCode: 'FIN',
    titleAr: 'تقرير الأداء المالي للنصف الأول 2025',
    titleEn: 'H1 2025 Semi-Annual Financial Performance Report',
    departmentAr: 'الإدارة المالية والمحاسبية',
    departmentEn: 'Financial & Accounting Department',
    departmentKey: 'finance',
    year: 2025,
    date: '2025-07-15',
    relatedPartyAr: 'شركة أفق للاستثمار – الإدارة المالية',
    relatedPartyEn: 'Ofok Investment – Finance Dept',
    confidentiality: 'top_secret',
    status: 'approved',
    pageCount: 3,
    pdfPageRange: [4, 5],
    filePath: PDF_ASSET_PATH,
    amount: 14000000,
    currency: 'EGP',
    isPermanentHold: true,
    isDeleted: false,
    version: 1,
    createdAt: '2025-07-15T09:00:00Z',
    updatedAt: '2025-07-17T11:30:00Z',
    currentAssigneeRole: 'board_chair',
    currentAssigneeNameAr: 'م. طارق القباني',
    currentAssigneeNameEn: 'Eng. Tarek El-Kabbani',
    keywords: ['النصف الأول', 'إيرادات 14 مليون', 'صافي ربح 5 ملايين', 'H1-2025'],
    summaryAr: 'تقرير الأداء المالي للنصف الأول 2025: إجمالي الإيرادات 14,000,000 جنيه، إجمالي المصروفات 9,000,000 جنيه، صافي الربح 5,000,000 جنيه بنسبة هامش 35.7%.',
    summaryEn: 'H1 2025 Semi-Annual Report: 14M EGP gross revenue, 9M EGP expenses, 5M EGP net profit (35.7% net margin).',
    ocrTextAr: `التقرير الثاني: تقرير الأداء المالي للنصف الأول
رقم التقرير: FIN-H1/2025.
تاريخ الإصدار: 15 يوليو 2025.
الفترة المغطاة: يناير – يونيو 2025.
البيانات المالية:
- إجمالي الإيرادات: 14,000,000 جنيه مصري
- إجمالي المصروفات: 9,000,000 جنيه مصري
- صافي الربح: 5,000,000 جنيه مصري
التحليل المالي: يعكس التقرير تحسن الأداء المالي للشركة خلال النصف الأول، ويرتبط ذلك بتقدم تنفيذ مشروع الشراكة العقارية وتوسع الأنشطة التشغيلية. كما أوصى بمتابعة الالتزامات المالية الناشئة عن عقود التوريد والشراكة.`,
    ocrTextEn: `Report 2: H1 Financial Performance Report
Ref: FIN-H1/2025
Issuance Date: July 15, 2025
Period: January – June 2025
Financials:
- Total Revenue: 14,000,000 EGP
- Total Expenses: 9,000,000 EGP
- Net Profit: 5,000,000 EGP
Analysis: Reflects accelerating momentum and execution progress in the real estate joint venture.`,
    workflow: [
      {
        stepNumber: 1,
        role: 'accountant',
        roleNameAr: 'المحاسب المالي',
        roleNameEn: 'Head Accountant',
        assigneeNameAr: 'أ. هاني عبد الرحمن',
        assigneeNameEn: 'Hany Abdel-Rahman, CPA',
        status: 'approved',
        comments: 'معتمد وجاهز للنشر المالي الداخلي.',
        updatedAt: '2025-07-15T14:00:00Z',
      },
    ],
    financialDetails: {
      reportRef: 'FIN-H1/2025',
      periodAr: 'النصف الأول (يناير – يونيو 2025)',
      periodEn: 'H1 (January – June 2025)',
      periodType: 'H1',
      fiscalYear: 2025,
      issuanceDate: '2025-07-15',
      totalRevenues: 14000000,
      operationalExpenses: 5800000,
      adminExpenses: 2000000,
      otherExpenses: 1200000,
      totalExpenses: 9000000,
      netProfit: 5000000,
      netMarginPercent: 35.71,
      financialAnalysisAr: 'يعكس التقرير تحسن الأداء المالي للشركة خلال النصف الأول، ويرتبط ذلك بتقدم تنفيذ مشروع الشراكة العقارية وتوسع الأنشطة التشغيلية.',
      financialAnalysisEn: 'Significant acceleration in operational performance attributed to the real estate development milestones in New Cairo.',
      recommendationsAr: [
        'متابعة الالتزامات المالية الناشئة عن عقود التوريد والشراكة',
        'مراقبة التدفقات النقدية اللازمة للدفعات القادمة لعقود التوريد'
      ],
      recommendationsEn: [
        'Monitor liabilities arising from supply and partnership contracts',
        'Maintain dedicated escrow reserves for supply milestones'
      ],
      attachmentsListAr: [
        'ميزان المراجعة للنصف الأول',
        'كشف أصول ومعدات الشركة'
      ],
      attachmentsListEn: [
        'H1 Trial Balance',
        'Fixed Assets Registry'
      ],
    },
  },

  // 7. FINANCIAL REPORT 3: ANNUAL 2025 (FIN-AN/2025)
  {
    id: 'doc_fin_003',
    archivalCode: 'FIN-FIN-2025-000203',
    referenceNumber: 'FIN-AN/2025',
    category: 'financial',
    categoryCode: 'FIN',
    titleAr: 'التقرير والقوائم المالية السنوية لعام 2025',
    titleEn: 'Annual Financial Report & Audited Statements 2025',
    departmentAr: 'الإدارة المالية والمحاسبية',
    departmentEn: 'Financial & Accounting Department',
    departmentKey: 'finance',
    year: 2025,
    date: '2026-01-15',
    relatedPartyAr: 'شركة أفق للاستثمار – الجمعية العمومية والمراجع الخارجي',
    relatedPartyEn: 'Ofok Investment – General Assembly & Auditor',
    confidentiality: 'top_secret',
    status: 'approved',
    pageCount: 3,
    pdfPageRange: [5, 6],
    filePath: PDF_ASSET_PATH,
    amount: 32000000,
    currency: 'EGP',
    isPermanentHold: true,
    isDeleted: false,
    version: 1,
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-01-18T16:00:00Z',
    currentAssigneeRole: 'board_chair',
    currentAssigneeNameAr: 'م. طارق القباني',
    currentAssigneeNameEn: 'Eng. Tarek El-Kabbani',
    keywords: ['التقرير السنوي', 'إيرادات 32 مليون', 'أرباح 9 ملايين', '2025', 'ميزانية معتمدة'],
    summaryAr: 'التقرير المالي السنوي 2025: إجمالي الإيرادات 32,000,000 جنيه، إجمالي المصروفات 23,000,000 جنيه، صافي الربح 9,000,000 جنيه مصري بارتفاع قياسي.',
    summaryEn: 'Annual Financial Statements 2025: Record 32M EGP gross revenue, 23M EGP expenses, and 9M EGP net profit.',
    ocrTextAr: `التقرير الثالث: التقرير المالي السنوي
رقم التقرير: FIN-AN/2025.
تاريخ الإصدار: 15 يناير 2026.
الفترة المغطاة: يناير – ديسمبر 2025.
البيانات المالية:
- إجمالي الإيرادات: 32,000,000 جنيه مصري
- إجمالي المصروفات: 23,000,000 جنيه مصري
- صافي الربح: 9,000,000 جنيه مصري
التحليل المالي: حققت الشركة صافي ربح قدره 9 ملايين جنيه خلال السنة المالية، وهو ما يعكس نمو النشاط الاستثماري وتحسن مستوى الإيرادات. وأوصى التقرير بإعادة استثمار جزء من الأرباح في المشروعات القائمة، مع تخصيص احتياطي لمواجهة الالتزامات المستقبلية.
المرفقات: قائمة الدخل، بيان الأصول الثابتة والمتداولة، بيان الالتزامات قصيرة وطويلة الأجل، كشوف الحسابات البنكية، ملخص التدفقات النقدية، توقيع معد التقرير والمدير المالي، اعتماد المراجعة الداخلية.`,
    ocrTextEn: `Report 3: Annual Financial Report
Ref: FIN-AN/2025
Issuance Date: January 15, 2026
Period: January – December 2025
Financials:
- Total Revenue: 32,000,000 EGP
- Total Expenses: 23,000,000 EGP
- Net Profit: 9,000,000 EGP
Analysis: The firm achieved 9M EGP net earnings across 2025, validating robust portfolio expansion. Recommended reinvesting retained earnings while maintaining contingency reserves.`,
    workflow: [
      {
        stepNumber: 1,
        role: 'accountant',
        roleNameAr: 'المحاسب المالي',
        roleNameEn: 'Head Accountant',
        assigneeNameAr: 'أ. هاني عبد الرحمن',
        assigneeNameEn: 'Hany Abdel-Rahman, CPA',
        status: 'approved',
        comments: 'تم تدقيق كافة الدفاتر والقوائم وإرفاق تقرير مراقب الحسابات المستقل.',
        updatedAt: '2026-01-16T12:00:00Z',
      },
      {
        stepNumber: 2,
        role: 'board_chair',
        roleNameAr: 'رئيس مجلس الإدارة',
        roleNameEn: 'Board Chairman',
        assigneeNameAr: 'م. طارق القباني',
        assigneeNameEn: 'Eng. Tarek El-Kabbani',
        status: 'approved',
        comments: 'مصادق عليه بالإجماع في اجتماع مجلس الإدارة السنوي.',
        updatedAt: '2026-01-18T16:00:00Z',
      },
    ],
    financialDetails: {
      reportRef: 'FIN-AN/2025',
      periodAr: 'السنة المالية الكاملة 2025 (يناير – ديسمبر)',
      periodEn: 'Full Fiscal Year 2025 (Jan – Dec)',
      periodType: 'annual',
      fiscalYear: 2025,
      issuanceDate: '2026-01-15',
      totalRevenues: 32000000,
      operationalExpenses: 15000000,
      adminExpenses: 5200000,
      otherExpenses: 2800000,
      totalExpenses: 23000000,
      netProfit: 9000000,
      netMarginPercent: 28.125,
      financialAnalysisAr: 'حققت الشركة صافي ربح قدره 9 ملايين جنيه خلال السنة المالية، وهو ما يعكس نمو النشاط الاستثماري وتحسن مستوى الإيرادات.',
      financialAnalysisEn: 'Annual net income of 9M EGP highlights disciplined financial control and strong revenue velocity across real estate portfolios.',
      recommendationsAr: [
        'إعادة استثمار 60% من صافي الأرباح في المشروعات القائمة وتوسعة التمويل',
        'تخصيص احتياطي نظامي بقيمة 2.5 مليون جنيه لمواجهة تقلبات السيولة',
        'استكمال سداد الدفعات التعاقدية لشركات التوريد والإدارة'
      ],
      recommendationsEn: [
        'Reinvest 60% of net profit into ongoing projects and capital expansion',
        'Set aside a statutory reserve of 2.5M EGP for liquidity buffers',
        'Complete supplier obligations and debt service amortizations'
      ],
      attachmentsListAr: [
        'قائمة الدخل والإيرادات والمصروفات',
        'بيان الأصول الثابتة والمتداولة',
        'بيان الالتزامات المالية قصيرة وطويلة الأجل',
        'كشوف الحسابات البنكية المجمعة',
        'ملخص التدفقات النقدية السنوية'
      ],
      attachmentsListEn: [
        'Income & Expenditure Statement',
        'Balance Sheet of Fixed and Current Assets',
        'Schedule of Short & Long-term Liabilities',
        'Audited Bank Reconciliations',
        'Annual Cash Flow Summary'
      ],
    },
  },

  // 8. BOARD RESOLUTION 1: Resolution 12 for 2025 (ADM-012/2025)
  {
    id: 'doc_bod_001',
    archivalCode: 'FIN-BOD-2025-000301',
    referenceNumber: 'ADM/2025/003 - Res 12',
    category: 'board_decisions',
    categoryCode: 'BOD',
    titleAr: 'قرار مجلس الإدارة رقم 12 لسنة 2025 – اعتماد ميزانية المشروع العقاري',
    titleEn: 'Board Resolution No. 12 of 2025 – Real Estate Project Budget Approval',
    departmentAr: 'مجلس الإدارة',
    departmentEn: 'Board of Directors',
    departmentKey: 'board',
    year: 2025,
    date: '2025-02-02',
    relatedPartyAr: 'مجلس إدارة شركة أفق للاستثمار والتنمية',
    relatedPartyEn: 'Board of Directors – Ofok Investment',
    confidentiality: 'confidential',
    status: 'approved',
    pageCount: 2,
    pdfPageRange: [6, 7],
    filePath: PDF_ASSET_PATH,
    amount: 10000000,
    currency: 'EGP',
    isPermanentHold: true,
    isDeleted: false,
    version: 1,
    createdAt: '2025-02-02T10:00:00Z',
    updatedAt: '2025-02-03T12:00:00Z',
    currentAssigneeRole: 'board_chair',
    currentAssigneeNameAr: 'م. طارق القباني',
    currentAssigneeNameEn: 'Eng. Tarek El-Kabbani',
    keywords: ['قرار مجلس إدارة', 'ميزانية 10 ملايين', 'مشروع عقاري', 'المرحلة الأولى', 'القرار 12'],
    summaryAr: 'اعتماد مبلغ 10,000,000 جنيه مصري كميزانية تقديرية مخصصة لتنفيذ المرحلة الأولى من مشروع التطوير العقاري وتكليف الإدارة المالية والمشروعات بالتنفيذ.',
    summaryEn: 'Approved an allocation of 10M EGP estimated budget for Phase 1 execution of the real estate investment venture.',
    ocrTextAr: `الوثيقة الثالثة: ملف القرارات الإدارية والمالية (AFD-ADM-003 / ADM/2025/003)
القرار الإداري الأول:
رقم القرار: 12 لسنة 2025.
تاريخ الإصدار: 2 فبراير 2025.
الجهة المصدرة: مجلس إدارة الشركة.
الموضوع: اعتماد الميزانية التقديرية لمشروع الاستثمار العقاري.
نص القرار الافتراضي:
بعد الاطلاع على خطة العمل الاستثمارية للشركة، ودراسة التكاليف المتوقعة لمشروع التطوير العقاري، ومراجعة المقترحات المقدمة من الإدارة المالية، تقرر اعتماد مبلغ 10,000,000 جنيه مصري كميزانية تقديرية مخصصة لتنفيذ المرحلة الأولى من المشروع.
كما تقرر تكليف الإدارة المالية بمتابعة أوجه الصرف، وتكليف إدارة المشروعات بإعداد تقارير دورية عن معدلات التنفيذ، على أن يتم تقديم تقرير متابعة كل ثلاثة أشهر إلى مجلس الإدارة.
الجهة المسؤولة عن التنفيذ: الإدارة المالية وإدارة المشروعات.
تاريخ بدء التنفيذ: 5 فبراير 2025.
المرفقات: دراسة الجدوى، والموازنة التقديرية، وخطة التنفيذ.`,
    ocrTextEn: `Document 3: Administrative and Financial Board Resolutions (AFD-ADM-003 / ADM/2025/003)
Resolution 1:
Resolution No.: 12 of 2025
Issue Date: February 2, 2025
Issuing Authority: Board of Directors
Subject: Approving Estimated Budget for Real Estate Investment Project
Text: Resolved to allocate 10,000,000 EGP for Phase 1 execution. Finance dept tasked with spending oversight; Projects dept tasked with milestone reporting quarterly.
Effective Date: February 5, 2025.
Attachments: Feasibility study, budget matrix, execution timeline.`,
    workflow: [
      {
        stepNumber: 1,
        role: 'board_chair',
        roleNameAr: 'رئيس مجلس الإدارة',
        roleNameEn: 'Board Chairman',
        assigneeNameAr: 'م. طارق القباني',
        assigneeNameEn: 'Eng. Tarek El-Kabbani',
        status: 'approved',
        comments: 'صدر القرار في اجتماع مجلس الإدارة رقم (2) لعام 2025.',
        updatedAt: '2025-02-02T13:00:00Z',
      },
    ],
    boardDecisionDetails: {
      resolutionNumber: '12 / 2025',
      resolutionYear: 2025,
      meetingRef: 'اجتماع مجلس الإدارة رقم 2 لسنة 2025',
      issueDate: '2025-02-02',
      issuingBodyAr: 'مجلس إدارة شركة أفق للاستثمار والتنمية',
      issuingBodyEn: 'Board of Directors – Ofok Investment & Development',
      subjectAr: 'اعتماد الميزانية التقديرية لمشروع الاستثمار العقاري',
      subjectEn: 'Approval of Estimated Budget for Real Estate Investment Project',
      decisionTextAr: 'بعد الاطلاع على خطة العمل الاستثمارية للشركة، ودراسة التكاليف المتوقعة لمشروع التطوير العقاري، ومراجعة المقترحات المقدمة من الإدارة المالية، تقرر اعتماد مبلغ 10,000,000 جنيه مصري كميزانية تقديرية مخصصة لتنفيذ المرحلة الأولى من المشروع.',
      decisionTextEn: 'Having reviewed the company investment business plan and projected development costs, it is resolved to approve 10,000,000 EGP as the estimated budget for Phase 1.',
      executiveOwnerAr: 'الإدارة المالية وإدارة المشروعات',
      executiveOwnerEn: 'Finance Department & Project Management',
      startDate: '2025-02-05',
      deadline: '2025-12-31',
      budgetAllocated: 10000000,
      executionStatus: 'completed',
      deliverablesAr: 'دراسة الجدوى، والموازنة التقديرية، وخطة التنفيذ المعتمدة، وتقارير المتابعة الربع سنوية',
      deliverablesEn: 'Feasibility study, approved budget matrix, execution timetable and quarterly status filings',
      attachmentsAr: ['دراسة الجدوى المعتمدة', 'الموازنة التقديرية التفصيلية', 'خطة التنفيذ الإنشائية'],
      attachmentsEn: ['Approved Feasibility Study', 'Itemized Budget Matrix', 'Construction Execution Plan'],
    },
  },

  // 9. BOARD RESOLUTION 2: Resolution 27 for 2025 (ADM-027/2025)
  {
    id: 'doc_bod_002',
    archivalCode: 'FIN-BOD-2025-000302',
    referenceNumber: 'ADM/2025/003 - Res 27',
    category: 'board_decisions',
    categoryCode: 'BOD',
    titleAr: 'قرار مجلس الإدارة رقم 27 لسنة 2025 – تشكيل لجنة مراجعة العقود والالتزامات',
    titleEn: 'Board Resolution No. 27 of 2025 – Committee on Contracts & Financial Audit',
    departmentAr: 'مجلس الإدارة',
    departmentEn: 'Board of Directors',
    departmentKey: 'board',
    year: 2025,
    date: '2025-08-15',
    relatedPartyAr: 'مجلس إدارة شركة أفق للاستثمار والتنمية',
    relatedPartyEn: 'Board of Directors – Ofok Investment',
    confidentiality: 'confidential',
    status: 'approved',
    pageCount: 2,
    pdfPageRange: [7, 7],
    filePath: PDF_ASSET_PATH,
    amount: 0,
    currency: 'EGP',
    isPermanentHold: true,
    isDeleted: false,
    version: 1,
    createdAt: '2025-08-15T11:00:00Z',
    updatedAt: '2025-08-16T14:00:00Z',
    currentAssigneeRole: 'legal_advisor',
    currentAssigneeNameAr: 'المستشار نبيل فاروق',
    currentAssigneeNameEn: 'Counselor Nabil Farouk',
    keywords: ['قرار مجلس إدارة', 'لجنة مراجعة', 'عقود والتزامات مالية', 'القرار 27'],
    summaryAr: 'تشكيل لجنة داخلية لمراجعة العقود الاستثمارية والاتفاقيات المالية المبرمة برئاسة مدير الإدارة القانونية وعضوية المدير المالي ومدير المراجعة الداخلية.',
    summaryEn: 'Formation of an internal audit committee chaired by the Legal Director with CFO and Internal Auditor to audit all 2025 contractual commitments.',
    ocrTextAr: `القرار الإداري الثاني:
رقم القرار: 27 لسنة 2025.
تاريخ الإصدار: 15 أغسطس 2025.
الجهة المصدرة: مجلس إدارة الشركة.
الموضوع: تشكيل لجنة لمراجعة العقود والالتزامات المالية.
نص القرار الافتراضي:
تقرر تشكيل لجنة داخلية لمراجعة العقود الاستثمارية والاتفاقيات المالية المبرمة خلال عام 2025، بهدف التأكد من سلامة الإجراءات التعاقدية ومراجعة الالتزامات المالية المستحقة على الشركة، والتأكد من توافق المصروفات مع الميزانيات المعتمدة.
تتكون اللجنة من:
1. مدير الإدارة القانونية – رئيساً.
2. المدير المالي – عضواً.
3. مدير المراجعة الداخلية – عضواً.
وتختص اللجنة بمراجعة العقود، وفحص المستندات المالية، وتحديد أوجه القصور إن وجدت، وإعداد تقرير نهائي خلال 30 يوماً من تاريخ صدور القرار.
تاريخ بدء العمل: 17 أغسطس 2025.
تاريخ انتهاء المدة المحددة: 16 سبتمبر 2025.
المخرجات: تقرير مراجعة العقود والالتزامات المالية.`,
    ocrTextEn: `Resolution 2:
Resolution No.: 27 of 2025
Issue Date: August 15, 2025
Authority: Board of Directors
Subject: Establishing Committee to Review Contracts and Financial Obligations
Text: Formed an internal taskforce to review all 2025 contracts for contractual integrity and budget adherence.
Committee: Legal Director (Chair), CFO (Member), Internal Audit Director (Member).
Timeline: August 17 to September 16, 2025 (30 days). Output: Comprehensive Audit Report.`,
    workflow: [
      {
        stepNumber: 1,
        role: 'board_chair',
        roleNameAr: 'رئيس مجلس الإدارة',
        roleNameEn: 'Board Chairman',
        assigneeNameAr: 'م. طارق القباني',
        assigneeNameEn: 'Eng. Tarek El-Kabbani',
        status: 'approved',
        comments: 'تم إخطار أعضاء اللجنة والمباشرة في 17 أغسطس.',
        updatedAt: '2025-08-16T14:00:00Z',
      },
    ],
    boardDecisionDetails: {
      resolutionNumber: '27 / 2025',
      resolutionYear: 2025,
      meetingRef: 'اجتماع مجلس الإدارة رقم 8 لسنة 2025',
      issueDate: '2025-08-15',
      issuingBodyAr: 'مجلس إدارة شركة أفق للاستثمار والتنمية',
      issuingBodyEn: 'Board of Directors – Ofok Investment',
      subjectAr: 'تشكيل لجنة لمراجعة العقود والالتزامات المالية لعام 2025',
      subjectEn: 'Formation of an Internal Committee to Audit Contracts and Financial Obligations',
      decisionTextAr: 'تقرر تشكيل لجنة داخلية لمراجعة العقود الاستثمارية والاتفاقيات المالية المبرمة خلال عام 2025، بهدف التأكد من سلامة الإجراءات التعاقدية ومراجعة الالتزامات المالية المستحقة على الشركة، والتأكد من توافق المصروفات مع الميزانيات المعتمدة.',
      decisionTextEn: 'Resolved to form an internal committee to review investment contracts and verify contractual compliance and alignment with sanctioned budgets.',
      executiveOwnerAr: 'مدير الإدارة القانونية والمدير المالي',
      executiveOwnerEn: 'Legal Director & Chief Financial Officer',
      startDate: '2025-08-17',
      deadline: '2025-09-16',
      executionStatus: 'completed',
      committeeMembersAr: [
        'المستشار نبيل فاروق (مدير الإدارة القانونية) – رئيساً',
        'أ. هاني عبد الرحمن (المدير المالي) – عضواً',
        'أ. محمود وليد حجر (مدير المراجعة الداخلية ونظم المعلومات) – عضواً'
      ],
      committeeMembersEn: [
        'Counselor Nabil Farouk (Legal Director) – Chairman',
        'Hany Abdel-Rahman, CPA (Financial Director) – Member',
        'Mahmoud Waleed Hagar (Internal Audit & Archival IT Director) – Member'
      ],
      deliverablesAr: 'تقرير شامل عن سلامة العقود الاستثمارية والالتزامات المالية المسجلة',
      deliverablesEn: 'Comprehensive report on contracts compliance and balance of financial liabilities',
    },
  },

  // 10. CORRESPONDENCE 1: Inbound from Ahmed Sami Ibrahim (IN-015/2025)
  {
    id: 'doc_cor_001',
    archivalCode: 'FIN-COR-2025-000401',
    referenceNumber: 'IN-015/2025',
    category: 'correspondence',
    categoryCode: 'COR',
    titleAr: 'خطاب وارد – استفسار عن موقف الدفعة الثانية من استثمار عقاري',
    titleEn: 'Inbound Letter – Inquiry on Second Installment of Real Estate Investment',
    departmentAr: 'إدارة خدمة العملاء والمالية',
    departmentEn: 'Customer Service & Finance Department',
    departmentKey: 'customer_service',
    year: 2025,
    date: '2025-04-12',
    relatedPartyAr: 'أحمد سامي إبراهيم',
    relatedPartyEn: 'Ahmed Sami Ibrahim',
    confidentiality: 'confidential',
    status: 'approved',
    pageCount: 2,
    pdfPageRange: [8, 9],
    filePath: PDF_ASSET_PATH,
    amount: 750000,
    currency: 'EGP',
    isPermanentHold: false,
    isDeleted: false,
    version: 1,
    createdAt: '2025-04-12T09:15:00Z',
    updatedAt: '2025-04-15T13:40:00Z',
    currentAssigneeRole: 'employee',
    currentAssigneeNameAr: 'أ. سارة منصور',
    currentAssigneeNameEn: 'Sara Mansour',
    keywords: ['مراسلة واردة', 'أحمد سامي إبراهيم', 'استفسار دفعة ثانية', '750 ألف', 'INV-015/2025'],
    summaryAr: 'استفسار العميل أحمد سامي إبراهيم عن موقف الدفعة الثانية المستحقة من استثماره العقاري (عقد INV-015/2025) بقيمة 750,000 جنيه مصري، وتم الرد بكشف حساب رسمي بتاريخ 15 أبريل 2025.',
    summaryEn: 'Client Ahmed Sami Ibrahim inquiring about second payment installment for real estate investment contract INV-015/2025 (750k EGP). Responded with official account statement on April 15, 2025.',
    ocrTextAr: `الوثيقة الرابعة: ملف مراسلات العملاء (AFD-COR-004 / COR/2025/004)
المراسلة الأولى: خطاب وارد من أحد العملاء
رقم المراسلة: IN-015/2025.
تاريخ الاستلام: 12 أبريل 2025.
اسم المرسل: أحمد سامي إبراهيم.
اسم المستلم: مدير إدارة خدمة العملاء.
الموضوع: استفسار عن موقف الدفعة الثانية من استثمار عقاري.
رقم العقد المرتبط: INV-015/2025.
قيمة الاستثمار: 750,000 جنيه مصري.
مضمون الخطاب:
السيد مدير إدارة خدمة العملاء بشركة أفق للاستثمار والتنمية،
تحية طيبة وبعد،
بالإشارة إلى عقد الاستثمار العقاري المبرم مع شركتكم، أرجو التكرم بإفادتي بموقف الدفعة الثانية المستحقة، وتوضيح المبلغ المتبقي من إجمالي قيمة الاستثمار، بالإضافة إلى تحديد الموعد المتوقع لاستكمال الإجراءات المالية الخاصة بالمشروع.
كما أرجو إرسال بيان تفصيلي بالمدفوعات التي تم سدادها حتى تاريخه، مع توضيح المواعيد المحددة للدفعات القادمة.
وتفضلوا بقبول فائق الاحترام.
حالة المراسلة: تم الاستلام والتحويل إلى الإدارة المالية.
الإجراء المتخذ: مراجعة سجل المدفوعات وإعداد كشف حساب للعميل.
تاريخ الرد: 15 أبريل 2025.`,
    ocrTextEn: `Document 4: Customer Correspondence File (AFD-COR-004 / COR/2025/004)
Letter 1: Inbound Letter from Client
Letter Ref: IN-015/2025
Receipt Date: April 12, 2025
Sender: Ahmed Sami Ibrahim
Recipient: Customer Service Director
Subject: Inquiry regarding second investment installment
Linked Contract: INV-015/2025
Investment Total: 750,000 EGP
Action Taken: Reconciled ledger and dispatched official statement on April 15, 2025.`,
    workflow: [
      {
        stepNumber: 1,
        role: 'employee',
        roleNameAr: 'أخصائي خدمة العملاء',
        roleNameEn: 'Customer Service Specialist',
        assigneeNameAr: 'أ. سارة منصور',
        assigneeNameEn: 'Sara Mansour',
        status: 'approved',
        comments: 'تم استلام الخطاب وتوجيهه للإدارة المالية.',
        updatedAt: '2025-04-12T10:00:00Z',
      },
      {
        stepNumber: 2,
        role: 'accountant',
        roleNameAr: 'المحاسب المالي',
        roleNameEn: 'Head Accountant',
        assigneeNameAr: 'أ. هاني عبد الرحمن',
        assigneeNameEn: 'Hany Abdel-Rahman, CPA',
        status: 'approved',
        comments: 'تم إعداد كشف حساب العميل والرد بالبريد المسجل والإلكتروني في 15 أبريل 2025.',
        updatedAt: '2025-04-15T13:40:00Z',
      },
    ],
    correspondenceDetails: {
      direction: 'inbound',
      messageNumber: 'IN-015/2025',
      date: '2025-04-12',
      senderAr: 'أحمد سامي إبراهيم',
      senderEn: 'Ahmed Sami Ibrahim',
      recipientAr: 'مدير إدارة خدمة العملاء – شركة أفق للاستثمار',
      recipientEn: 'Customer Service Director – Ofok Investment',
      subjectAr: 'استفسار عن موقف الدفعة الثانية من استثمار عقاري',
      subjectEn: 'Inquiry on second installment status for real estate investment',
      linkedDocRef: 'INV-015/2025',
      investmentValue: 750000,
      letterBodyAr: 'بالإشارة إلى عقد الاستثمار العقاري المبرم مع شركتكم، أرجو التكرم بإفادتي بموقف الدفعة الثانية المستحقة، وتوضيح المبلغ المتبقي من إجمالي قيمة الاستثمار، بالإضافة إلى تحديد الموعد المتوقع لاستكمال الإجراءات المالية الخاصة بالمشروع.',
      letterBodyEn: 'With reference to the real estate investment agreement, please furnish the current balance of the second due installment and upcoming schedule of disbursements.',
      actionTakenAr: 'تم فحص الحساب واستخراج بيان المدفوعات المسجلة وإرسال كشف حساب مفصل معتمد إلى العميل.',
      actionTakenEn: 'Audited ledger balance, generated certified statement of payments and sent to client.',
      replyDate: '2025-04-15',
      responsibleDeptAr: 'إدارة خدمة العملاء والإدارة المالية',
      responsibleDeptEn: 'Customer Service & Finance Department',
      deliveryMethodAr: 'خطاب رسمي باليد + بريد إلكتروني مسجل',
      deliveryMethodEn: 'Official Courier & Registered Email',
    },
  },

  // 11. CORRESPONDENCE 2: Outbound to Al-Rowad (OUT-032/2025)
  {
    id: 'doc_cor_002',
    archivalCode: 'FIN-COR-2025-000402',
    referenceNumber: 'OUT-032/2025',
    category: 'correspondence',
    categoryCode: 'COR',
    titleAr: 'خطاب صادر – إخطار بسداد مستحقات تعاقدية واجبة الأداء',
    titleEn: 'Outbound Notice – Demand for Contractual Payment Dues',
    departmentAr: 'الإدارة المالية والمحاسبية',
    departmentEn: 'Financial & Accounting Department',
    departmentKey: 'finance',
    year: 2025,
    date: '2025-10-08',
    relatedPartyAr: 'شركة الرواد للتجارة والاستثمار',
    relatedPartyEn: 'Al-Rowad Trading & Investment Co.',
    confidentiality: 'confidential',
    status: 'approved',
    pageCount: 2,
    pdfPageRange: [9, 10],
    filePath: PDF_ASSET_PATH,
    amount: 1250000,
    currency: 'EGP',
    isPermanentHold: false,
    isDeleted: false,
    version: 1,
    createdAt: '2025-10-08T10:00:00Z',
    updatedAt: '2025-10-09T14:20:00Z',
    currentAssigneeRole: 'accountant',
    currentAssigneeNameAr: 'أ. هاني عبد الرحمن',
    currentAssigneeNameEn: 'Hany Abdel-Rahman, CPA',
    keywords: ['مراسلة صادرة', 'شركة الرواد', 'إخطار سداد', '1.25 مليون', 'مستحقات تعاقدية'],
    summaryAr: 'إخطار شركة الرواد للتجارة والاستثمار بسداد مستحقات مالية تعاقدية بقيمة 1,250,000 جنيه مصري في موعد أقصاه 20 أكتوبر 2025 مع صورة من إيصال التحويل البنكي.',
    summaryEn: 'Formal notice dispatched to Al-Rowad Trading requesting payment of 1,250,000 EGP contractual dues due by October 20, 2025 with wire transfer receipt.',
    ocrTextAr: `المراسلة الثانية: خطاب صادر إلى أحد العملاء
رقم المراسلة: OUT-032/2025.
تاريخ الإرسال: 8 أكتوبر 2025.
اسم المرسل: الإدارة المالية بشركة أفق للاستثمار والتنمية.
اسم المستلم: شركة الرواد للتجارة والاستثمار.
الموضوع: إخطار بسداد مستحقات تعاقدية.
قيمة المستحقات: 1,250,000 جنيه مصري.
تاريخ الاستحقاق: 20 أكتوبر 2025.
مضمون الخطاب:
السادة شركة الرواد للتجارة والاستثمار،
تحية طيبة وبعد،
بالإشارة إلى الاتفاق التعاقدي المبرم بين شركتكم وشركة أفق للاستثمار والتنمية، نحيطكم علماً بوجود مستحقات مالية واجبة السداد بقيمة 1,250,000 جنيه مصري، وذلك وفقاً لبنود الاتفاق وجدول الدفعات المتفق عليه.
لذا نرجو التكرم باتخاذ الإجراءات اللازمة لسداد المبلغ المستحق في موعد أقصاه 20 أكتوبر 2025، مع إرسال صورة من إيصال التحويل البنكي إلى الإدارة المالية لتحديث سجلات الحسابات.
وتفضلوا بقبول فائق الاحترام والتقدير.
حالة المراسلة: تم الإرسال.
وسيلة الإرسال: البريد الإلكتروني والخطاب الرسمي.
الإجراء المطلوب: متابعة التحصيل وتحديث حساب العميل.
الجهة المسؤولة: الإدارة المالية.`,
    ocrTextEn: `Letter 2: Outbound Notice to Counterparty
Letter Ref: OUT-032/2025
Dispatch Date: October 8, 2025
Sender: Finance Dept – Ofok Investment
Recipient: Al-Rowad Trading & Investment
Subject: Notice of Contractual Dues Payment
Outstanding Amount: 1,250,000 EGP
Due Date: October 20, 2025
Summary: Formal demand to execute the bank transfer by Oct 20, 2025 and submit transaction receipt.`,
    workflow: [
      {
        stepNumber: 1,
        role: 'accountant',
        roleNameAr: 'المحاسب المالي',
        roleNameEn: 'Head Accountant',
        assigneeNameAr: 'أ. هاني عبد الرحمن',
        assigneeNameEn: 'Hany Abdel-Rahman, CPA',
        status: 'approved',
        comments: 'تم إرسال الخطاب بالبريد الرسمي والمسجل في 8 أكتوبر.',
        updatedAt: '2025-10-09T14:20:00Z',
      },
    ],
    correspondenceDetails: {
      direction: 'outbound',
      messageNumber: 'OUT-032/2025',
      date: '2025-10-08',
      senderAr: 'الإدارة المالية بشركة أفق للاستثمار والتنمية',
      senderEn: 'Finance Department – Ofok Investment & Development',
      recipientAr: 'شركة الرواد للتجارة والاستثمار',
      recipientEn: 'Al-Rowad Trading & Investment Co.',
      subjectAr: 'إخطار بسداد مستحقات تعاقدية واجبة السداد',
      subjectEn: 'Notice to settle overdue contractual balance',
      investmentValue: 1250000,
      letterBodyAr: 'بالإشارة إلى الاتفاق التعاقدي المبرم بين شركتكم وشركة أفق للاستثمار والتنمية، نحيطكم علماً بوجود مستحقات مالية واجبة السداد بقيمة 1,250,000 جنيه مصري، وذلك وفقاً لبنود الاتفاق وجدول الدفعات المتفق عليه.',
      letterBodyEn: 'Referencing the contractual agreement, please be advised of pending milestone due of 1,250,000 EGP according to schedule.',
      actionTakenAr: 'تم إرسال الخطاب وتكليف قسم التحصيل بمتابعة التحويل البنكي وتأكيده مع بنك الشركة.',
      actionTakenEn: 'Dispatched through registered channels; treasury instructed to track incoming SWIFT wire.',
      replyDate: '2025-10-20',
      responsibleDeptAr: 'الإدارة المالية والمحاسبية',
      responsibleDeptEn: 'Financial & Accounting Department',
      deliveryMethodAr: 'البريد الإلكتروني + خطاب رسمي مسجل بعلم الوصول',
      deliveryMethodEn: 'Registered Postal Mail & Secure Electronic Mail',
    },
  },

  // 12. INVOICE 1: Related to Client Ahmed Sami (INV-015/2025)
  {
    id: 'doc_inv_001',
    archivalCode: 'FIN-INV-2025-000501',
    referenceNumber: 'INV-015/2025',
    category: 'invoices',
    categoryCode: 'INV',
    titleAr: 'فاتورة استثمار عقاري – الدفعة التعاقدية الثانية',
    titleEn: 'Real Estate Investment Invoice – Second Milestone Payment',
    departmentAr: 'الإدارة المالية والمحاسبية',
    departmentEn: 'Financial & Accounting Department',
    departmentKey: 'finance',
    year: 2025,
    date: '2025-04-14',
    relatedPartyAr: 'أحمد سامي إبراهيم',
    relatedPartyEn: 'Ahmed Sami Ibrahim',
    confidentiality: 'confidential',
    status: 'approved',
    pageCount: 1,
    filePath: PDF_ASSET_PATH,
    amount: 375000,
    currency: 'EGP',
    isPermanentHold: false,
    isDeleted: false,
    version: 1,
    createdAt: '2025-04-14T11:00:00Z',
    updatedAt: '2025-04-15T15:00:00Z',
    currentAssigneeRole: 'accountant',
    currentAssigneeNameAr: 'أ. هاني عبد الرحمن',
    currentAssigneeNameEn: 'Hany Abdel-Rahman, CPA',
    keywords: ['فاتورة', 'دفعة ثانية', 'أحمد سامي', '375 ألف', 'سداد نقدي'],
    summaryAr: 'فاتورة تحصيل للدفعة الثانية من العقد INV-015/2025 لصالح العميل أحمد سامي إبراهيم بمبلغ 375,000 جنيه مصري مسددة بالكامل.',
    summaryEn: 'Payment receipt invoice for second contractual milestone of contract INV-015/2025 for 375k EGP, status Paid.',
    ocrTextAr: `فاتورة استثمارية
رقم الفاتورة: INV-015/2025
التاريخ: 14 أبريل 2025
العميل: أحمد سامي إبراهيم
المبلغ: 375,000 جنيه مصري
حالة السداد: مسددة بالكامل عبر تحويل بنكي على حساب الشركة بالبنك الأهلي المصري.`,
    ocrTextEn: `Investment Invoice
Invoice No: INV-015/2025
Date: April 14, 2025
Client: Ahmed Sami Ibrahim
Amount: 375,000 EGP
Payment Status: Paid in full via bank transfer to National Bank of Egypt.`,
    workflow: [
      {
        stepNumber: 1,
        role: 'accountant',
        roleNameAr: 'المحاسب المالي',
        roleNameEn: 'Head Accountant',
        assigneeNameAr: 'أ. هاني عبد الرحمن',
        assigneeNameEn: 'Hany Abdel-Rahman, CPA',
        status: 'approved',
        comments: 'تم تأكيد وصول التحويل البنكي وإصدار إيصال السداد.',
        updatedAt: '2025-04-15T15:00:00Z',
      },
    ],
    invoiceDetails: {
      invoiceNumber: 'INV-015/2025',
      type: 'receivable',
      counterpartyAr: 'أحمد سامي إبراهيم',
      counterpartyEn: 'Ahmed Sami Ibrahim',
      issueDate: '2025-04-14',
      dueDate: '2025-04-30',
      grossAmount: 375000,
      taxRate: 0,
      taxAmount: 0,
      discountAmount: 0,
      netTotal: 375000,
      currency: 'EGP',
      paymentStatus: 'paid',
      paymentDate: '2025-04-15',
      paymentVoucherNo: 'VCH-REC-2025-089',
      paymentProofUrl: '/assets/aistudio/________________1__fadf7baf.pdf',
      notesAr: 'مسددة بالكامل بموجب إشعار التحويل البنكي رقم 982341.',
      notesEn: 'Fully settled via wire remittance #982341.',
    },
  },

  // 13. INVOICE 2: Related to Supplier Mostaqbal (INV-SUP-2025-002)
  {
    id: 'doc_inv_002',
    archivalCode: 'FIN-INV-2025-000502',
    referenceNumber: 'INV-SUP-2025-002',
    category: 'invoices',
    categoryCode: 'INV',
    titleAr: 'فاتورة توريد معدات وتجهيزات – دفعة التسليم 40%',
    titleEn: 'Equipment Supply Invoice – 40% Delivery Milestone',
    departmentAr: 'الإدارة المالية والمحاسبية',
    departmentEn: 'Financial & Accounting Department',
    departmentKey: 'finance',
    year: 2025,
    date: '2025-05-20',
    relatedPartyAr: 'شركة المستقبل للتوريدات الصناعية',
    relatedPartyEn: 'El Mostaqbal Industrial Supplies',
    confidentiality: 'normal',
    status: 'approved',
    pageCount: 1,
    filePath: PDF_ASSET_PATH,
    amount: 1400000,
    currency: 'EGP',
    isPermanentHold: false,
    isDeleted: false,
    version: 1,
    createdAt: '2025-05-20T10:00:00Z',
    updatedAt: '2025-05-22T16:00:00Z',
    currentAssigneeRole: 'accountant',
    currentAssigneeNameAr: 'أ. هاني عبد الرحمن',
    currentAssigneeNameEn: 'Hany Abdel-Rahman, CPA',
    keywords: ['فاتورة مورد', 'شركة المستقبل', 'دفعة تسليم 40%', '1.4 مليون', 'عقد LEG-002/2025'],
    summaryAr: 'فاتورة استحقاق دفعة التسليم بنسبة 40% من عقد التوريد LEG-002/2025 بمبلغ 1,400,000 جنيه بعد فحص الشحنة واستلامها.',
    summaryEn: 'Vendor invoice for 40% delivery milestone under agreement LEG-002/2025 totaling 1.4M EGP after receipt and inspection.',
    ocrTextAr: `شركة المستقبل للتوريدات الصناعية
فاتورة ضريبية رقم: INV-SUP-2025-002
التاريخ: 20 مايو 2025
الموجه إليها: شركة أفق للاستثمار والتنمية
البيان: دفعة التسليم (40%) لمعدات وأجهزة المشروع الإداري وفقاً للعقد رقم LEG-002/2025
القيمة: 1,400,000 جنيه مصري`,
    ocrTextEn: `El Mostaqbal Industrial Supplies
Tax Invoice Ref: INV-SUP-2025-002
Date: May 20, 2025
Billed to: Ofok Investment & Development
Description: 40% Delivery Milestone under Contract LEG-002/2025
Amount: 1,400,000 EGP`,
    workflow: [
      {
        stepNumber: 1,
        role: 'accountant',
        roleNameAr: 'المحاسب المالي',
        roleNameEn: 'Head Accountant',
        assigneeNameAr: 'أ. هاني عبد الرحمن',
        assigneeNameEn: 'Hany Abdel-Rahman, CPA',
        status: 'approved',
        comments: 'معتمد للصرف بعد فحص محضر الفحص الفني.',
        updatedAt: '2025-05-22T16:00:00Z',
      },
    ],
    invoiceDetails: {
      invoiceNumber: 'INV-SUP-2025-002',
      type: 'payable',
      counterpartyAr: 'شركة المستقبل للتوريدات الصناعية',
      counterpartyEn: 'El Mostaqbal Industrial Supplies',
      issueDate: '2025-05-20',
      dueDate: '2025-06-10',
      grossAmount: 1400000,
      taxRate: 14,
      taxAmount: 196000,
      discountAmount: 0,
      netTotal: 1596000,
      currency: 'EGP',
      paymentStatus: 'paid',
      paymentDate: '2025-06-05',
      paymentVoucherNo: 'VCH-PAY-2025-142',
      notesAr: 'تم الصرف بموجب شيك مصرفي رقم 442199.',
      notesEn: 'Disbursed via bank draft #442199.',
    },
  },

  // 14. ARCHIVE INVENTORY REGISTRY (AFD-ARC-005)
  {
    id: 'doc_arc_001',
    archivalCode: 'FIN-ARC-2025-000005',
    referenceNumber: 'AFD-ARC-005',
    category: 'archive_registry',
    categoryCode: 'ARC',
    titleAr: 'سجل الحصر والفهرسة الأرشيفية للوثائق المالية والقانونية لعام 2025',
    titleEn: 'Master Archival Inventory & Classification Index for FY2025',
    departmentAr: 'وحدة الأرشيف والسجلات',
    departmentEn: 'Archival & Records Unit',
    departmentKey: 'archival_unit',
    year: 2025,
    date: '2025-12-31',
    relatedPartyAr: 'وحدة الأرشيف والسجلات – شركة أفق للاستثمار',
    relatedPartyEn: 'Archival & Records Unit – Ofok Investment',
    confidentiality: 'confidential',
    status: 'approved',
    pageCount: 4,
    pdfPageRange: [10, 13],
    filePath: PDF_ASSET_PATH,
    amount: 0,
    currency: 'EGP',
    isPermanentHold: true,
    isDeleted: false,
    version: 1,
    createdAt: '2025-12-31T12:00:00Z',
    updatedAt: '2026-01-02T10:00:00Z',
    currentAssigneeRole: 'admin',
    currentAssigneeNameAr: 'محمود وليد حجر',
    currentAssigneeNameEn: 'Mahmoud Waleed Hagar',
    keywords: ['سجل حصر', 'فهرسة أرشيفية', 'AFD-ARC-005', 'مدد استبقاء', 'خزائن الحفظ'],
    summaryAr: 'سجل الحصر والفهرسة الشامل للملفات الخمسة المودعة بالأرشيف لعام 2025، وجداول مدد الاستبقاء، ومعايير الربط بين الوثائق القانونية والمالية.',
    summaryEn: 'Comprehensive archival index covering all five repository files for FY2025, retention rules, and inter-document relational maps.',
    ocrTextAr: `الوثيقة الخامسة: سجل الحصر والفهرسة الأرشيفية (AFD-ARC-005 / ARC/2025/005)
سجل أرشيفي
البيانات التعريفية:
- اسم الوثيقة: سجل الحصر والفهرسة للوثائق المالية والقانونية.
- الرقم المرجعي: ARC/2025/005.
- الجهة المنشئة: وحدة الأرشيف والسجلات.
- تاريخ الإعداد: 31 ديسمبر 2025.
- المسؤول عن الإعداد: أخصائي الوثائق والأرشيف.
- الغرض: حصر الوثائق وتصنيفها وتنظيمها وتسهيل عمليات البحث والاسترجاع.
جدول الحصر الأرشيفي:
1. العقود الاستثمارية (AFD-LEG-001) – عدد الملفات: 4 عقود.
2. التقارير المالية (AFD-FIN-002) – عدد التقارير: 3 تقارير.
3. القرارات الإدارية (AFD-ADM-003) – عدد القرارات: 2 قراران.
4. مراسلات العملاء (AFD-COR-004) – عدد المراسلات: 2 مراسلتان.
5. سجل الحصر والفهرسة (AFD-ARC-005) – عدد السجلات: 1 سجل.
نظام التصنيف والترتيب:
- LEG: العقود والوثائق القانونية
- FIN: التقارير والبيانات المالية
- ADM: القرارات الإدارية
- COR: المراسلات التجارية
- ARC: سجلات الحصر والفهرسة
مدد الاستبقاء المقترحة:
- العقود: طوال مدة العقد وبعد انتهائه وفق المتطلبات القانونية
- التقارير المالية: وفق المدد القانونية والمحاسبية المعمول بها
- القرارات الإدارية: مدة طويلة بحسب قيمتها الإدارية والقانونية
- مراسلات العملاء: وفق طبيعة المعاملة والالتزامات المرتبطة بها
- سجلات الفهرسة: طوال فترة الاحتفاظ بالملفات المرتبطة بها`,
    ocrTextEn: `Document 5: Archival Inventory and Indexing Register (AFD-ARC-005 / ARC/2025/005)
Entity: Archival and Records Unit
Date: December 31, 2025
Summary Inventory:
1. AFD-LEG-001: Investment Contracts (4 contracts)
2. AFD-FIN-002: Financial Reports (3 reports)
3. AFD-ADM-003: Board Decisions (2 resolutions)
4. AFD-COR-004: Client Correspondence (2 records)
5. AFD-ARC-005: Archival Master Index (1 register)
Classification Codes: LEG, FIN, ADM, COR, ARC.
Retention periods define mandatory legal custody guidelines across each doc type.`,
    workflow: [
      {
        stepNumber: 1,
        role: 'employee',
        roleNameAr: 'أخصائي الوثائق والأرشيف',
        roleNameEn: 'Archival Specialist',
        assigneeNameAr: 'أ. سارة منصور',
        assigneeNameEn: 'Sara Mansour',
        status: 'approved',
        comments: 'تم حصر جميع الملفات الورقية والإلكترونية والتأكد من تطابقها.',
        updatedAt: '2025-12-31T15:00:00Z',
      },
      {
        stepNumber: 2,
        role: 'admin',
        roleNameAr: 'مدير النظام',
        roleNameEn: 'System Administrator',
        assigneeNameAr: 'محمود وليد حجر',
        assigneeNameEn: 'Mahmoud Waleed Hagar',
        status: 'approved',
        comments: 'تم تدقيق التشفير والنسخ الاحتياطي وإغلاق السجل لعام 2025.',
        updatedAt: '2026-01-02T10:00:00Z',
      },
    ],
    archiveRegistryDetails: {
      inventoryCode: 'AFD-ARC-005',
      recordCategoryAr: 'سجلات الحصر والفهرسة الأرشيفية العامة',
      recordCategoryEn: 'General Archival Inventory & Ledger Indices',
      itemCount: 12,
      physicalFormatAr: 'وثائق ورقية أصلية مجلدة + ملفات إلكترونية PDF موقعة رقمياً',
      physicalFormatEn: 'Hardcover bound originals & Cryptographically signed PDF scans',
      storageCabinetAr: 'خزانة رقم 3 – رف رقم 2 – وحدة الأرشيف المركزي المؤمن',
      storageCabinetEn: 'Vault Cabinet #3 – Shelf #2 – Central Secured Archive Vault',
      retentionPeriodAr: 'دائم طوال فترة عمل الشركة (حفظ أبدي)',
      retentionPeriodEn: 'Permanent custody throughout corporate lifecycle',
      retentionYears: 25,
      hashChecksum: 'sha256:fadf7baf892019c43ef1028399120de3018247df',
      backupStatus: 'verified',
    },
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogItem[] = [
  {
    id: 'log_001',
    timestamp: '2026-10-31 09:12:45',
    userId: 'usr_founder_001',
    userNameAr: 'محمود وليد حجر',
    userNameEn: 'Mahmoud Waleed Hagar',
    userRole: 'admin',
    actionType: 'setting_change',
    detailsAr: 'تحديث معايير الترقيم الأرشيفي وسياسات النسخ الاحتياطي التلقائي',
    detailsEn: 'Updated archival numbering schema and automated backup policies',
    ipAddress: '197.38.12.84',
    status: 'success',
  },
  {
    id: 'log_002',
    timestamp: '2026-10-31 08:30:10',
    userId: 'usr_finance_004',
    userNameAr: 'أ. هاني عبد الرحمن',
    userNameEn: 'Hany Abdel-Rahman, CPA',
    userRole: 'accountant',
    actionType: 'approve',
    documentId: 'doc_fin_003',
    documentCode: 'FIN-FIN-2025-000203',
    detailsAr: 'اعتماد القوائم المالية السنوية وإحالتها لرئيس مجلس الإدارة',
    detailsEn: 'Approved Annual Financial Statements and forwarded to Board Chair',
    ipAddress: '197.38.12.92',
    status: 'success',
  },
  {
    id: 'log_003',
    timestamp: '2026-10-30 16:45:22',
    userId: 'usr_founder_001',
    userNameAr: 'محمود وليد حجر',
    userNameEn: 'Mahmoud Waleed Hagar',
    userRole: 'admin',
    actionType: 'ocr_process',
    documentId: 'doc_con_001',
    documentCode: 'FIN-CON-2025-000101',
    detailsAr: 'استخراج نصوص العقد الاستثماري بواسطة محرك FINARCH OCR بدقة 99.4%',
    detailsEn: 'OCR extraction performed for Investment Partnership contract at 99.4% accuracy',
    ipAddress: '197.38.12.84',
    status: 'success',
  },
  {
    id: 'log_004',
    timestamp: '2026-10-30 14:10:00',
    userId: 'usr_legal_003',
    userNameAr: 'المستشار نبيل فاروق',
    userNameEn: 'Counselor Nabil Farouk',
    userRole: 'legal_advisor',
    actionType: 'approve',
    documentId: 'doc_con_004',
    documentCode: 'FIN-CON-2025-000104',
    detailsAr: 'إجازة عقد التمويل الاستثماري بعد استيفاء شروط الضمانات البنكية',
    detailsEn: 'Approved financing agreement after reviewing collateral clauses',
    ipAddress: '197.38.12.77',
    status: 'success',
  },
  {
    id: 'log_005',
    timestamp: '2026-10-29 11:20:15',
    userId: 'usr_employee_005',
    userNameAr: 'أ. سارة منصور',
    userNameEn: 'Sara Mansour',
    userRole: 'employee',
    actionType: 'create',
    documentId: 'doc_cor_001',
    documentCode: 'FIN-COR-2025-000401',
    detailsAr: 'أرشفة الخطاب الوارد من العميل أحمد سامي إبراهيم وربطه بملف INV-015/2025',
    detailsEn: 'Archived inbound client letter from Ahmed Sami and linked to INV-015/2025',
    ipAddress: '197.38.12.105',
    status: 'success',
  },
];

export const INITIAL_NOTIFICATIONS: SystemNotification[] = [
  {
    id: 'notif_001',
    timestamp: 'منذ 10 دقائق',
    type: 'assignment',
    titleAr: 'مهمة مراجعة جديدة',
    titleEn: 'New Review Assignment',
    messageAr: 'تم إسناد عقد توريد صناعي جديد للمراجعة القانونية واعتماد بنود الضمان.',
    messageEn: 'A new industrial supply contract has been assigned to you for legal audit.',
    read: false,
    documentId: 'doc_con_002',
    priority: 'high',
  },
  {
    id: 'notif_002',
    timestamp: 'منذ ساعتين',
    type: 'approved',
    titleAr: 'اعتماد القوائم المالية السنوية',
    titleEn: 'Annual Financial Statements Approved',
    messageAr: 'قام رئيس مجلس الإدارة باعتماد التقرير المالي السنوي 2025 (FIN-AN/2025).',
    messageEn: 'Board Chairman has sanctioned the FY2025 Annual Financial Report (FIN-AN/2025).',
    read: false,
    documentId: 'doc_fin_003',
    priority: 'medium',
  },
  {
    id: 'notif_003',
    timestamp: 'أمس',
    type: 'expiry_alert',
    titleAr: 'تنبيه استحقاق دفعة تعاقدية',
    titleEn: 'Payment Due Alert',
    messageAr: 'مستحقات تعاقدية بقيمة 1,250,000 جنيه على شركة الرواد للتجارة تستوجب المتابعة.',
    messageEn: 'Contractual receivables of 1.25M EGP from Al-Rowad Trading require treasury collection follow-up.',
    read: true,
    documentId: 'doc_cor_002',
    priority: 'urgent',
  },
];
