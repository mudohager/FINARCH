/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const translations = {
  ar: {
    systemTitle: 'FINARCH',
    systemSubtitle: 'نظام الأرشيف المالي والقانوني الذكي',
    orgName: 'FINARCH للاستثمار والأرشفة المؤسسية',
    orgLocation: 'القاهرة – مصر',
    founderRole: 'مؤسس ومدير النظام',

    // Navigation
    dashboard: 'لوحة التحكم',
    documentManagement: 'إدارة الوثائق',
    allDocuments: 'جميع الوثائق المعتمدة',
    contracts: 'العقود والاتفاقيات',
    financialReports: 'التقارير المالية',
    invoices: 'الفواتير والمدفوعات',
    boardDecisions: 'قرارات مجلس الإدارة',
    correspondence: 'مراسلات العملاء',
    archiveRegistry: 'سجل الحصر والأرشيف',
    trash: 'سلة المحذوفات',
    tasksAndApprovals: 'المهام والاعتمادات',
    smartSearch: 'البحث الذكي',
    aiAssistant: 'المساعد الذكي (AI)',
    reportsAnalytics: 'التقارير والإحصائيات',
    usersPermissions: 'المستخدمون والصلاحيات',
    settings: 'إعدادات النظام',

    // TopBar & Actions
    searchPlaceholder: 'بحث بالرقم الأرشيفي، العنوان، أو الجهة...',
    uploadDoc: 'رفع وثيقة جديدة',
    notifications: 'الإشعارات',
    markAllRead: 'تحديد الكل كمقروء',
    noNotifications: 'لا توجد إشعارات جديدة',
    activeUser: 'الحساب النشط',
    darkMode: 'الوضع الداكن',
    lightMode: 'الوضع الفاتح',
    language: 'اللغة',
    arabic: 'العربية',
    english: 'English',
    auditTrail: 'سجل النشاط',
    logout: 'تسجيل الخروج',

    // Common & Badges
    archivalCode: 'الرقم الأرشيفي',
    referenceNumber: 'الرقم المرجعي',
    title: 'العنوان',
    category: 'التصنيف',
    department: 'الإدارة المختصة',
    date: 'التاريخ',
    year: 'السنة',
    relatedParty: 'الجهة / الطرف المرتبط',
    confidentiality: 'درجة السرية',
    status: 'الحالة',
    amount: 'المبلغ / القيمة',
    actions: 'الإجراءات',
    view: 'عرض',
    edit: 'تعديل',
    delete: 'حذف',
    restore: 'استعادة',
    permanentDelete: 'حذف نهائي',
    approve: 'اعتماد',
    reject: 'رفض',
    requestRevision: 'طلب تعديل',
    export: 'تصدير',
    print: 'طباعة التقرير',
    save: 'حفظ التغييرات',
    cancel: 'إلغاء',
    close: 'إغلاق',
    confirm: 'تأكيد',
    filter: 'تصفية النتائج',
    resetFilters: 'إعادة ضبط الفلاتر',
    totalRecords: 'إجمالي السجلات',
    version: 'الإصدار',
    lastUpdated: 'آخر تحديث',
    ocrExtracted: 'مستخرج عبر Gemini OCR',

    // Statuses
    status_draft: 'مسودة',
    status_pending_review: 'قيد المراجعة',
    status_approved: 'معتمدة وموثقة',
    status_rejected: 'مرفوضة',
    status_archived: 'مؤرشفة نهائياً',

    // Confidentiality
    conf_normal: 'عادي / عام',
    conf_confidential: 'سري (للإدارات)',
    conf_top_secret: 'سري للغاية (للإدارة العليا)',

    // Roles
    role_admin: 'مدير النظام',
    role_board_chair: 'رئيس مجلس الإدارة',
    role_accountant: 'المحاسب والمدير المالي',
    role_legal_advisor: 'المستشار القانوني',
    role_employee: 'أخصائي الوثائق والأرشيف',

    // Dashboard Stats
    totalArchivedDocs: 'الوثائق المعتمدة بالأرشيف',
    totalContractValue: 'إجمالي قيمة العقود المعتمدة',
    totalNetProfit: 'إجمالي قيمة التقارير المالية',
    pendingApprovals: 'معاملات بانتظار المراجعة',
    contractsExpiringSoon: 'تنبيهات سير العمل',
    systemIntegrity: 'حالة قاعدة البيانات والتشفير',
    recentActivity: 'أحدث حركات وسجل النشاط',
    quickOverview: 'ملخص الأرشيف الفعلي',
    statContractsCount: 'العقود المعتمدة',
    statFinancialReports: 'التقارير المالية المعتمدة',
    statBoardDecisions: 'قرارات مجلس الإدارة',
    statCorrespondence: 'المراسلات المعتمدة',

    // Contracts Page
    contractsTitle: 'أرشيف العقود والاتفاقيات',
    contractsSubtitle: 'استعراض العقود المعتمدة والبيانات المستخرجة والملفات الأصلية',
    contractValue: 'قيمة العقد',

    // Financial Reports Page
    financialTitle: 'أرشيف التقارير والقوائم المالية',
    financialSubtitle: 'القوائم والتقارير المالية المعتمدة المرفوعة من المستخدمين',
    generateFinancialSummary: 'تحليل التقارير عبر الذكاء الاصطناعي',

    // Invoices Page
    invoicesTitle: 'أرشيف الفواتير والمدفوعات',
    invoicesSubtitle: 'متابعة الفواتير المعتمدة ومبالغها والوثائق المرفقة',

    // Board Decisions Page
    boardTitle: 'أرشيف قرارات مجلس الإدارة',
    boardSubtitle: 'القرارات المعتمدة والمحاضر الموثقة في الأرشيف',

    // Correspondence Page
    correspondenceTitle: 'أرشيف مراسلات العملاء والشركاء',
    correspondenceSubtitle: 'الخطابات والمراسلات المعتمدة والملفات الأصلية',

    // Archive Registry Page
    archiveRegistryTitle: 'سجل الحصر والفهرسة الأرشيفية (ARC)',
    archiveRegistrySubtitle: 'فهرس حقيقي للوثائق المرفوعة وبصمة التحقق الرقمية SHA-256 وحالة الحفظ',
    hashChecksum: 'بصمة التحقق الرقمية (SHA-256)',

    // Trash & Disposal
    trashTitle: 'سلة المحذوفات',
    trashSubtitle: 'إدارة الوثائق المحذوفة مؤقتاً وإمكانية الاستعادة أو الإتلاف النهائي للمصرح لهم',
    emptyTrash: 'سلة المحذوفات فارغة حالياً',
    legalHoldBadge: 'حفظ قانوني دائم (Legal Hold)',
    legalHoldAlert: 'هذه الوثيقة مشمولة بالحفظ الدائم ولا يمكن حذفها نهائياً.',
    restoreDoc: 'استعادة الوثيقة',
    deletedAt: 'تاريخ الحذف',

    // Tasks & Approvals
    tasksTitle: 'المهام ومسارات الاعتماد',
    tasksSubtitle: 'مراجعة الوثائق قيد الانتظار والاطلاع على الملف المرفوع والاعتماد أو الرفض مع ذكر السبب',
    myPendingTasks: 'بانتظار المراجعة والاعتماد',
    allWorkflowTasks: 'مستنداتي المرفوعة وحالتها',
    workflowStage: 'مرحلة الاعتماد',
    currentAssignee: 'المراجع المسؤول',
    addApprovalComment: 'ملاحظات المراجعة (إلزامية عند الرفض)',
    approveSuccess: 'تم اعتماد الوثيقة بنجاح.',
    rejectSuccess: 'تم رفض الوثيقة وتسجيل السبب.',

    // Smart Search
    smartSearchTitle: 'البحث الذكي في الأرشيف المعتمد',
    smartSearchSubtitle: 'بحث فوري داخل عناوين الوثائق المعتمدة وأكوادها ونصوصها المستخرجة عبر OCR',
    searchKeywords: 'ابحث بالكلمات المفتاحية أو الرقم الأرشيفي أو الطرف...',
    allCategories: 'جميع التصنيفات',
    allDepartments: 'جميع الإدارات',
    allConfidentialities: 'جميع درجات السرية',
    allStatuses: 'جميع الحالات',
    searchResultsCount: 'نتيجة مطابقة',
    ocrSnippetFound: 'مقتطف مطابق من نص الوثيقة:',

    // AI Assistant
    aiTitle: 'المساعد الذكي للأرشيف المالي والقانوني',
    aiSubtitle: 'تحليل الوثائق المعتمدة الفعلية داخل الأرشيف والرد استناداً إلى محتواها الموثق فقط',
    aiGreeting: 'مرحباً بك في FINARCH AI. جميع إجاباتي تستند حصرياً إلى الوثائق المعتمدة الموجودة حالياً في قاعدة بيانات الأرشيف.',
    askAiPlaceholder: 'اسأل عن وثيقة معتمدة، مبلغ، طرف تعاقدي، أو اطلب تلخيص السجلات...',
    sendPrompt: 'إرسال',
    suggestedQuestions: 'استفسارات سريعة:',
    q1: 'لخص جميع العقود المعتمدة في الأرشيف حالياً',
    q2: 'ما إجمالي قيم الفواتير والتقارير المالية المعتمدة؟',
    q3: 'ما هي أحدث قرارات مجلس الإدارة المعتمدة؟',
    q4: 'كم عدد الوثائق المعتمدة في كل تصنيف؟',
    sourcesCited: 'المصادر الموثقة من الأرشيف:',
    geminiPowered: 'مدعوم بنموذج Gemini 4 Hydrogen وقاعدة بيانات Firebase',

    // Reports & Analytics
    analyticsTitle: 'التقارير التحليلية والإحصاءات',
    analyticsSubtitle: 'إحصائيات ورسوم بيانية محسوبة مباشرة من الوثائق الفعلية المخزنة بالأرشيف',
    exportReportCsv: 'تصدير بيانات الأرشيف (CSV)',
    exportReportJson: 'تصدير نسخة احتياطية (JSON)',

    // Users & Permissions
    usersTitle: 'إدارة المستخدمين والأدوار والصلاحيات',
    usersSubtitle: 'إدارة أدوار المستخدمين المسجلين وصلاحيات الاعتماد والاطلاع السري',
    userName: 'اسم المستخدم',
    userRole: 'الدور الوظيفي',
    userDepartment: 'الإدارة',
    userPermissions: 'الصلاحيات',
    canViewSecret: 'الاطلاع على الوثائق السرية للغاية',
    canApprove: 'اعتماد المعاملات',
    canDelete: 'الحذف النهائي',

    // Settings
    settingsTitle: 'إعدادات النظام والأرشيف',
    settingsSubtitle: 'بيانات المؤسسة وقواعد الترقيم وسياسات الأرشفة المخزنة في قاعدة البيانات',
    orgProfile: 'بيانات المؤسسة',
    archivalNumberingRules: 'قواعد الترقيم الأرشيفي',
    securityBackup: 'الأمان والاحتفاظ',
    aiOcrConfig: 'محرك OCR والتصنيف',
    saveSettings: 'حفظ إعدادات النظام',

    // Document Upload Wizard
    uploadTitle: 'رفع وثيقة جديدة ومعالجتها آلياً',
    uploadStep1: '1. اختيار التصنيف والملف',
    uploadStep2: '2. الرفع واستخراج OCR',
    uploadStep3: '3. مراجعة البيانات والمعاينة',
    uploadStep4: '4. تأكيد وإحالة للاعتماد',
    dropFilesHere: 'اسحب وأفلت الملف هنا، أو انقر لاختيار ملف',
    supportedFormats: 'الصيغ المدعومة: PDF, DOCX, XLSX, JPG, PNG (الحد الأقصى 50 ميجابايت)',
    ocrProcessing: 'جارٍ رفع الملف إلى التخزين السحابي واستخراج النصوص عبر OCR...',
    ocrCompleted: 'اكتمل فحص الملف واستخراج البيانات',
    generatedCode: 'سيتم توليد الرقم الأرشيفي التسلسلي عند التأكيد النهائي',
    finishUpload: 'تأكيد وإرسال للاعتماد',

    // View Modal
    docDetails: 'تفاصيل وسجل الوثيقة',
    docHistory: 'سجل الحالات والعمليات',
    docOcrText: 'النص المستخرج عبر OCR',
    docPreview: 'معاينة الملف الأصلي',
  },

  en: {
    systemTitle: 'FINARCH',
    systemSubtitle: 'AI Financial & Legal Archive System',
    orgName: 'FINARCH Investments & Corporate Archive',
    orgLocation: 'Cairo – Egypt',
    founderRole: 'Founder & System Administrator',

    // Navigation
    dashboard: 'Dashboard',
    documentManagement: 'Document Management',
    allDocuments: 'All Approved Documents',
    contracts: 'Contracts & Agreements',
    financialReports: 'Financial Reports',
    invoices: 'Invoices & Payments',
    boardDecisions: 'Board Decisions',
    correspondence: 'Client Correspondence',
    archiveRegistry: 'Inventory & Archive Register',
    trash: 'Trash & Disposal',
    tasksAndApprovals: 'Tasks & Approvals',
    smartSearch: 'Smart Search',
    aiAssistant: 'AI Archive Assistant',
    reportsAnalytics: 'Reports & Analytics',
    usersPermissions: 'Users & Permissions',
    settings: 'System Settings',

    // TopBar & Actions
    searchPlaceholder: 'Search by archival code, title, or counterparty...',
    uploadDoc: 'Upload New Document',
    notifications: 'Notifications',
    markAllRead: 'Mark all as read',
    noNotifications: 'No new notifications',
    activeUser: 'Active Account',
    darkMode: 'Dark Mode',
    lightMode: 'Light Mode',
    language: 'Language',
    arabic: 'العربية',
    english: 'English',
    auditTrail: 'Activity Log',
    logout: 'Sign Out',

    // Common & Badges
    archivalCode: 'Archival Code',
    referenceNumber: 'Reference Number',
    title: 'Title',
    category: 'Category',
    department: 'Department',
    date: 'Date',
    year: 'Year',
    relatedParty: 'Related Party / Counterparty',
    confidentiality: 'Confidentiality',
    status: 'Status',
    amount: 'Value / Amount',
    actions: 'Actions',
    view: 'View',
    edit: 'Edit',
    delete: 'Delete',
    restore: 'Restore',
    permanentDelete: 'Permanent Delete',
    approve: 'Approve',
    reject: 'Reject',
    requestRevision: 'Request Revision',
    export: 'Export',
    print: 'Print Report',
    save: 'Save Changes',
    cancel: 'Cancel',
    close: 'Close',
    confirm: 'Confirm',
    filter: 'Filter Results',
    resetFilters: 'Reset Filters',
    totalRecords: 'Total Records',
    version: 'Version',
    lastUpdated: 'Last Updated',
    ocrExtracted: 'Extracted via Gemini OCR',

    // Statuses
    status_draft: 'Draft',
    status_pending_review: 'Pending Review',
    status_approved: 'Approved',
    status_rejected: 'Rejected',
    status_archived: 'Archived',

    // Confidentiality
    conf_normal: 'Normal',
    conf_confidential: 'Confidential',
    conf_top_secret: 'Top Secret',

    // Roles
    role_admin: 'System Administrator',
    role_board_chair: 'Chairman of the Board',
    role_accountant: 'Financial Accountant',
    role_legal_advisor: 'Legal Advisor',
    role_employee: 'Archival Specialist',

    // Dashboard Stats
    totalArchivedDocs: 'Approved Documents',
    totalContractValue: 'Approved Contracts Value',
    totalNetProfit: 'Approved Financial Reports Total',
    pendingApprovals: 'Pending Review Queue',
    contractsExpiringSoon: 'Workflow Status',
    systemIntegrity: 'Database & Storage Status',
    recentActivity: 'Recent Activity Log',
    quickOverview: 'Live Archive Summary',
    statContractsCount: 'Approved Contracts',
    statFinancialReports: 'Approved Financial Reports',
    statBoardDecisions: 'Board Decisions',
    statCorrespondence: 'Client Correspondence',

    // Contracts Page
    contractsTitle: 'Contracts & Agreements Archive',
    contractsSubtitle: 'Browse approved contracts, extracted metadata, and uploaded files',
    contractValue: 'Contract Value',

    // Financial Reports Page
    financialTitle: 'Financial Statements & Reports Archive',
    financialSubtitle: 'Approved financial statements and reports uploaded by users',
    generateFinancialSummary: 'Analyze Reports with AI',

    // Invoices Page
    invoicesTitle: 'Invoices & Payments Archive',
    invoicesSubtitle: 'Track approved invoices, totals, and uploaded billing files',

    // Board Decisions Page
    boardTitle: 'Board Decisions Archive',
    boardSubtitle: 'Approved resolutions and governance documents',

    // Correspondence Page
    correspondenceTitle: 'Client Correspondence Archive',
    correspondenceSubtitle: 'Approved official letters and client communications',

    // Archive Registry Page
    archiveRegistryTitle: 'Inventory & Archive Register (ARC)',
    archiveRegistrySubtitle: 'Live registry of uploaded files, sequential codes, and SHA-256 integrity hashes',
    hashChecksum: 'Digital Hash (SHA-256)',

    // Trash & Disposal
    trashTitle: 'Trash & Disposal',
    trashSubtitle: 'Manage soft-deleted records with restore or permanent purge by authorized admins',
    emptyTrash: 'Trash bin is currently empty',
    legalHoldBadge: 'Legal Hold (Protected)',
    legalHoldAlert: 'This record is under permanent Legal Hold and cannot be purged.',
    restoreDoc: 'Restore Document',
    deletedAt: 'Deleted At',

    // Tasks & Approvals
    tasksTitle: 'Tasks & Approval Workflows',
    tasksSubtitle: 'Review pending submissions, inspect original uploaded files, and approve or reject with rationale',
    myPendingTasks: 'Pending Review Queue',
    allWorkflowTasks: 'My Uploaded Submissions',
    workflowStage: 'Approval Stage',
    currentAssignee: 'Assigned Reviewer',
    addApprovalComment: 'Review notes (required on rejection)',
    approveSuccess: 'Document approved successfully.',
    rejectSuccess: 'Document rejected with rationale recorded.',

    // Smart Search
    smartSearchTitle: 'Smart Search (Approved Archive)',
    smartSearchSubtitle: 'Search across approved titles, archival codes, counterparties, and extracted OCR text',
    searchKeywords: 'Search keywords, archival code, or counterparty...',
    allCategories: 'All Categories',
    allDepartments: 'All Departments',
    allConfidentialities: 'All Confidentiality Levels',
    allStatuses: 'All Statuses',
    searchResultsCount: 'Matching Records',
    ocrSnippetFound: 'Matching extracted text:',

    // AI Assistant
    aiTitle: 'AI Financial & Legal Archive Assistant',
    aiSubtitle: 'Analyze real approved archive documents grounded strictly in stored database records',
    aiGreeting: 'Welcome to FINARCH AI. All answers are grounded strictly in approved documents currently stored in the archive database.',
    askAiPlaceholder: 'Ask about approved documents, amounts, parties, or summarize stored records...',
    sendPrompt: 'Send',
    suggestedQuestions: 'Quick Prompts:',
    q1: 'Summarize all currently approved contracts in the archive',
    q2: 'What is the total amount across approved invoices and financial reports?',
    q3: 'List the latest approved board decisions',
    q4: 'How many approved documents are in each category?',
    sourcesCited: 'Verified Archive Sources:',
    geminiPowered: 'Powered by Gemini 4 Hydrogen & Firebase',

    // Reports & Analytics
    analyticsTitle: 'Corporate Analytics & Reports',
    analyticsSubtitle: 'Charts and metrics computed strictly from real stored archive documents',
    exportReportCsv: 'Export Archive Ledger (CSV)',
    exportReportJson: 'Export JSON Backup',

    // Users & Permissions
    usersTitle: 'Users, Roles & Permissions',
    usersSubtitle: 'Manage signed-in user roles, approval authorities, and top-secret clearance',
    userName: 'User Name',
    userRole: 'Role',
    userDepartment: 'Department',
    userPermissions: 'Clearances',
    canViewSecret: 'Top-Secret Access',
    canApprove: 'Workflow Approval',
    canDelete: 'Permanent Delete',

    // Settings
    settingsTitle: 'System & Archive Settings',
    settingsSubtitle: 'Database-backed organization metadata, numbering prefix, and OCR configuration',
    orgProfile: 'Organization Profile',
    archivalNumberingRules: 'Sequential Numbering Prefix',
    securityBackup: 'Security & Retention',
    aiOcrConfig: 'OCR & Classification',
    saveSettings: 'Save Settings',

    // Document Upload Wizard
    uploadTitle: 'Upload New Document & Automated Processing',
    uploadStep1: '1. Select Category & File',
    uploadStep2: '2. Upload & OCR Extraction',
    uploadStep3: '3. Review Data & File Preview',
    uploadStep4: '4. Confirm & Submit for Approval',
    dropFilesHere: 'Drag & drop file here, or click to select',
    supportedFormats: 'Supports: PDF, DOCX, XLSX, JPG, PNG (Max 50 MB)',
    ocrProcessing: 'Uploading file to cloud storage and running real OCR extraction...',
    ocrCompleted: 'File uploaded and OCR extraction completed',
    generatedCode: 'Unique sequential archive number will be generated on final confirmation',
    finishUpload: 'Confirm & Submit for Approval',

    // View Modal
    docDetails: 'Document Details & Metadata',
    docHistory: 'Status & Activity History',
    docOcrText: 'Extracted OCR Text',
    docPreview: 'Original File Preview',
  },
};
