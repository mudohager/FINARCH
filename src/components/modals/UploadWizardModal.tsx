/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useArchive } from '../../context/ArchiveContext';
import { 
  X, 
  Upload, 
  FileText, 
  CheckCircle2, 
  Sparkles, 
  ArrowRight, 
  ArrowLeft,
  FileSignature, 
  BarChart3, 
  Receipt, 
  Landmark, 
  Mail, 
  Archive,
  Shield,
  Loader2,
  Calendar,
  DollarSign,
  Building,
  UserCheck
} from 'lucide-react';
import { DocumentCategory, ConfidentialityLevel, UserRole } from '../../types';

export const UploadWizardModal: React.FC = () => {
  const { 
    isUploadModalOpen, 
    setIsUploadModalOpen, 
    language, 
    theme, 
    t, 
    addDocument, 
    setSelectedDocument,
    generateArchivalCode 
  } = useArchive();

  const [step, setStep] = useState<number>(1);
  const [category, setCategory] = useState<DocumentCategory>('contracts');
  const [fileName, setFileName] = useState<string>('Contract_RealEstate_Ofok_2026.pdf');
  const [fileSize, setFileSize] = useState<string>('2.4 MB');
  const [isOcrProcessing, setIsOcrProcessing] = useState<boolean>(false);
  const [ocrProgress, setOcrProgress] = useState<number>(0);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

  const handleFileValidationAndSet = (file: File) => {
    setFileError(null);
    if (file.size > MAX_FILE_SIZE) {
      setFileError(language === 'ar' ? 'حجم الملف يتجاوز الحد الأقصى 50 ميجابايت' : 'File size exceeds 50MB maximum limit');
      return;
    }
    const ext = file.name.split('.').pop()?.toLowerCase();
    const validExts = ['pdf', 'docx', 'xlsx', 'jpg', 'jpeg', 'png'];
    if (!ext || !validExts.includes(ext)) {
      setFileError(language === 'ar' ? 'نوع الملف غير مدعوم. يرجى رفع PDF, DOCX, XLSX, JPG, PNG' : 'Unsupported file type. Please upload PDF, DOCX, XLSX, JPG, PNG');
      return;
    }

    setSelectedFile(file);
    setFileName(file.name);
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    setFileSize(`${sizeMb} MB`);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileValidationAndSet(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileValidationAndSet(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  // Form Fields
  const [titleAr, setTitleAr] = useState<string>('');
  const [titleEn, setTitleEn] = useState<string>('');
  const [referenceNumber, setReferenceNumber] = useState<string>('');
  const [relatedPartyAr, setRelatedPartyAr] = useState<string>('');
  const [relatedPartyEn, setRelatedPartyEn] = useState<string>('');
  const [departmentAr, setDepartmentAr] = useState<string>('الإدارة القانونية');
  const [departmentEn, setDepartmentEn] = useState<string>('Legal Department');
  const [departmentKey, setDepartmentKey] = useState<'legal' | 'finance' | 'board' | 'customer_service' | 'archival_unit'>('legal');
  const [confidentiality, setConfidentiality] = useState<ConfidentialityLevel>('confidential');
  const [amount, setAmount] = useState<number>(5500000);
  const [year, setYear] = useState<number>(2026);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [summaryAr, setSummaryAr] = useState<string>('');
  const [summaryEn, setSummaryEn] = useState<string>('');
  const [ocrTextAr, setOcrTextAr] = useState<string>('');
  const [ocrTextEn, setOcrTextEn] = useState<string>('');
  const [keywordsInput, setKeywordsInput] = useState<string>('استثمار, عقود, تطوير, 2026');

  if (!isUploadModalOpen) return null;

  const categories = [
    { id: 'contracts', labelAr: 'العقود والاتفاقيات', labelEn: 'Contracts & Agreements', code: 'CON', icon: FileSignature },
    { id: 'financial', labelAr: 'التقارير المالية', labelEn: 'Financial Reports', code: 'FIN', icon: BarChart3 },
    { id: 'invoices', labelAr: 'الفواتير والمدفوعات', labelEn: 'Invoices & Payments', code: 'INV', icon: Receipt },
    { id: 'board_decisions', labelAr: 'قرارات مجلس الإدارة', labelEn: 'Board Decisions', code: 'BOD', icon: Landmark },
    { id: 'correspondence', labelAr: 'مراسلات العملاء', labelEn: 'Client Correspondence', code: 'COR', icon: Mail },
    { id: 'archive_registry', labelAr: 'سجل الحصر والأرشيف', labelEn: 'Archive Registry', code: 'ARC', icon: Archive },
  ];

  const handleStartOcr = () => {
    setStep(2);
    setIsOcrProcessing(true);
    setOcrProgress(15);

    // Populate smart extracted dummy data matching selected category
    if (category === 'contracts') {
      setTitleAr('عقد تطوير وتشييد مركز لوجستي تجاري');
      setTitleEn('Development & Construction Agreement – Logistics Commercial Center');
      setReferenceNumber('LEG/2026/008');
      setRelatedPartyAr('شركة البناء الحديث للتطوير العقاري');
      setRelatedPartyEn: ('Modern Construction Real Estate');
      setDepartmentAr('الإدارة القانونية');
      setDepartmentEn('Legal Department');
      setDepartmentKey('legal');
      setAmount(15000000);
      setSummaryAr('اتفاقية أعمال تشييد وتطوير مركز لوجستي تجاري بمدينة الشروق بقيمة 15,000,000 جنيه مصري لمدة 18 شهراً.');
      setSummaryEn('Construction and development contract for a commercial logistics facility in Al Shorouk city, 15M EGP over 18 months.');
      setOcrTextAr('عقد تشييد وتطوير عقاري\nالطرف الأول: شركة أفق للاستثمار والتنمية\nالطرف الثاني: شركة البناء الحديث للتطوير العقاري\nقيمة العقد: 15,000,000 جنيه مصري\nالمدة: 18 شهراً تبدأ من تاريخ توقيع المحضر التمهيدي.');
      setOcrTextEn('Real Estate Construction Agreement\nParty 1: Ofok Investment & Development Co.\nParty 2: Modern Construction Real Estate\nContract Value: 15,000,000 EGP\nTerm: 18 Months from preliminary site handover.');
    } else if (category === 'financial') {
      setTitleAr('تقرير المؤشرات والسيولة النقدية للربع الأول 2026');
      setTitleEn('Q1 2026 Cash Liquidity & Performance Report');
      setReferenceNumber('FIN-Q1/2026');
      setRelatedPartyAr('الإدارة المالية والمحاسبية');
      setRelatedPartyEn('Financial Department');
      setDepartmentAr('الإدارة المالية والمحاسبية');
      setDepartmentEn('Financial & Accounting Department');
      setDepartmentKey('finance');
      setAmount(8200000);
      setSummaryAr('تقرير تحليلي للتدفقات النقدية والأرباح المحققة خلال الربع الأول 2026 بإيرادات 8.2 مليون جنيه وصافي ربح 3.1 مليون جنيه.');
      setSummaryEn('Analytical breakdown of cash flows and earnings in Q1 2026 with 8.2M EGP gross revenue and 3.1M EGP net profit.');
      setOcrTextAr('تقرير مالي دوري\nالفترة: الربع الأول 2026\nإجمالي الإيرادات: 8,200,000 جنيه\nإجمالي المصروفات: 5,100,000 جنيه\nصافي الأرباح: 3,100,000 جنيه مصري.');
      setOcrTextEn('Periodic Financial Statement\nPeriod: Q1 2026\nGross Revenues: 8,200,000 EGP\nTotal OPEX: 5,100,000 EGP\nNet Realized Profit: 3,100,000 EGP.');
    } else if (category === 'invoices') {
      setTitleAr('فاتورة مستخلص أعمال توريد وتجهيز أنظمة ذكية');
      setTitleEn('Smart Systems Supply & Deployment Milestone Invoice');
      setReferenceNumber('INV-2026-044');
      setRelatedPartyAr('شركة النظم التكنولوجية المتطورة');
      setRelatedPartyEn('Advanced Tech Systems Co.');
      setDepartmentAr('الإدارة المالية والمحاسبية');
      setDepartmentEn('Financial & Accounting Department');
      setDepartmentKey('finance');
      setAmount(980000);
      setSummaryAr('فاتورة استحقاق التوريد والتركيب للمرحلة الثانية من شبكات الألياف الضوئية وأنظمة المراقبة بمبلغ 980,000 جنيه.');
      setSummaryEn('Invoice for second phase supply and deployment of optical fiber networks and surveillance systems totaling 980k EGP.');
      setOcrTextAr('فاتورة تجارية ضريبية رقم INV-2026-044\nالجهة: شركة أفق للاستثمار\nالقيمة الإجمالية: 980,000 جنيه شامل الضريبة\nحالة السداد: قيد الصرف.');
      setOcrTextEn('Tax Commercial Invoice Ref INV-2026-044\nCustomer: Ofok Investment\nTotal Amount: 980,000 EGP VAT inclusive.');
    } else {
      setTitleAr(`وثيقة جديدة – ${category.toUpperCase()}`);
      setTitleEn(`New Archive Document – ${category.toUpperCase()}`);
      setReferenceNumber(`DOC/2026/${Math.floor(Math.random() * 900 + 100)}`);
      setRelatedPartyAr('شركة أفق للاستثمار والشركاء');
      setRelatedPartyEn('Ofok Investment & Partners');
      setDepartmentAr('الإدارة العامة');
      setDepartmentEn('General Administration');
      setDepartmentKey('board');
      setSummaryAr('تم استخراج البيانات والملخص الوصفي آلياً بنجاح عبر محرك الذكاء الاصطناعي.');
      setSummaryEn('Automated metadata extraction and descriptive summary successfully executed via AI engine.');
      setOcrTextAr('تم استخراج هذا النص من الوثيقة المرفوعة بدقة 99.2% عبر تقنية التعرف الضوئي على الحروف.');
      setOcrTextEn('Extracted text from uploaded digital document using FINARCH Neural OCR with 99.2% accuracy.');
    }

    const timer = setInterval(() => {
      setOcrProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setIsOcrProcessing(false);
          setStep(3);
          return 100;
        }
        return prev + 25;
      });
    }, 400);
  };

  const handleFinish = () => {
    const keywords = keywordsInput.split(',').map(s => s.trim()).filter(Boolean);

    // Set workflow by category
    const workflow = category === 'contracts' 
      ? [
          {
            stepNumber: 1,
            role: 'legal_advisor' as UserRole,
            roleNameAr: 'المستشار القانوني',
            roleNameEn: 'Legal Advisor',
            assigneeNameAr: 'المستشار نبيل فاروق',
            assigneeNameEn: 'Counselor Nabil Farouk',
            status: 'pending' as const,
          },
          {
            stepNumber: 2,
            role: 'board_chair' as UserRole,
            roleNameAr: 'رئيس مجلس الإدارة',
            roleNameEn: 'Board Chairman',
            assigneeNameAr: 'م. طارق القباني',
            assigneeNameEn: 'Eng. Tarek El-Kabbani',
            status: 'pending' as const,
          }
        ]
      : [
          {
            stepNumber: 1,
            role: 'accountant' as UserRole,
            roleNameAr: 'المحاسب المالي',
            roleNameEn: 'Head Accountant',
            assigneeNameAr: 'أ. هاني عبد الرحمن',
            assigneeNameEn: 'Hany Abdel-Rahman, CPA',
            status: 'pending' as const,
          }
        ];

    const newDoc = addDocument({
      category,
      categoryCode: (categories.find(c => c.id === category)?.code || 'DOC') as any,
      referenceNumber: referenceNumber || `REF-${year}-001`,
      titleAr: titleAr || 'وثيقة أرشيفية جديدة',
      titleEn: titleEn || 'New Archival Document',
      departmentAr,
      departmentEn,
      departmentKey,
      year,
      date,
      relatedPartyAr,
      relatedPartyEn: relatedPartyEn || relatedPartyAr,
      confidentiality,
      status: 'under_review',
      pageCount: 2,
      filePath: '/assets/aistudio/________________1__fadf7baf.pdf',
      amount,
      currency: 'EGP',
      isPermanentHold: category === 'contracts' || category === 'board_decisions',
      keywords,
      summaryAr,
      summaryEn: summaryEn || summaryAr,
      ocrTextAr,
      ocrTextEn: ocrTextEn || ocrTextAr,
      workflow,
      currentAssigneeRole: workflow[0].role,
      currentAssigneeNameAr: workflow[0].assigneeNameAr,
      currentAssigneeNameEn: workflow[0].assigneeNameEn,
      contractDetails: category === 'contracts' ? {
        contractRef: referenceNumber,
        firstPartyAr: 'شركة أفق للاستثمار والتنمية',
        firstPartyEn: 'Ofok Investment and Development Co.',
        secondPartyAr: relatedPartyAr,
        secondPartyEn: relatedPartyEn,
        contractValue: amount,
        currency: 'EGP',
        signingDate: date,
        startDate: date,
        endDate: '2028-12-31',
        durationMonths: 24,
        subjectAr: titleAr,
        subjectEn: titleEn,
        obligationsAr: ['تنفيذ الأعمال الإنشائية واللوجستية طبقاً للمخطط الزمني'],
        obligationsEn: ['Execute construction and logistical milestones'],
        legalClausesAr: ['الالتزام بالسرية التامة وحظر التنازل'],
        legalClausesEn: ['Strict confidentiality and non-assignment clauses'],
        alerts: { days60: false, days30: false, days7: false },
        daysRemaining: 730,
        executiveOfficerAr: 'المستشار نبيل فاروق',
        executiveOfficerEn: 'Counselor Nabil Farouk',
      } : undefined,
    });

    setIsUploadModalOpen(false);
    setSelectedDocument(newDoc);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className={`w-full max-w-3xl flex flex-col rounded-3xl shadow-2xl overflow-hidden border ${
        theme === 'dark' 
          ? 'bg-[#06100e] border-[#1d3630] text-[#B6C8CA]' 
          : 'bg-white border-[#CBD5E1] text-[#0F2922]'
      }`}>
        {/* Header */}
        <div className={`flex items-center justify-between px-6 py-4 border-b ${
          theme === 'dark' ? 'border-[#18312B] bg-[#040A0A]' : 'border-[#CBD5E1] bg-[#F8FAFC]'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
              theme === 'dark'
                ? 'bg-[#102a24] border-[#205D4E] text-[#8ae0ca]'
                : 'bg-[#DCEDE2] border-[#9fd3bc] text-[#0d4033]'
            }`}>
              <Upload className="w-5 h-5 text-[#1A4E42] dark:text-[#8ae0ca]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{t.uploadTitle}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {step === 1 && t.uploadStep1}
                {step === 2 && t.uploadStep2}
                {step === 3 && t.uploadStep3}
                {step === 4 && t.uploadStep4}
              </p>
            </div>
          </div>
          <button 
            onClick={() => setIsUploadModalOpen(false)}
            className="p-2 rounded-xl bg-slate-200 dark:bg-white/10 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stepper Progress */}
        <div className="px-6 pt-4 pb-2">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-0.5 bg-gray-200 dark:bg-[#162e28] z-0"></div>
            <div 
              className="absolute top-1/2 left-0 -translate-y-1/2 h-0.5 bg-[#205D4E] transition-all duration-300 z-0"
              style={{ width: `${((step - 1) / 3) * 100}%` }}
            ></div>

            {[1, 2, 3, 4].map((s) => (
              <div 
                key={s} 
                className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  s < step 
                    ? 'bg-[#205D4E] text-white shadow-md' 
                    : s === step 
                      ? 'bg-[#205D4E] text-white ring-4 ring-[#205D4E30]' 
                      : 'bg-gray-200 dark:bg-[#162e28] text-gray-400'
                }`}
              >
                {s < step ? <CheckCircle2 className="w-4 h-4" /> : s}
              </div>
            ))}
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[65vh] overflow-y-auto">
          {/* STEP 1: Choose File & Category */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                  {language === 'ar' ? 'حدد تصنيف الوثيقة الأرشيفية:' : 'Select Document Category:'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {categories.map((c) => {
                    const Icon = c.icon;
                    const isSelected = category === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setCategory(c.id as DocumentCategory)}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border text-start transition-all ${
                          isSelected
                            ? 'bg-[#205D4E] text-white border-[#205D4E] shadow-md'
                            : 'bg-black/5 dark:bg-white/5 border-gray-200 dark:border-[#1d3630] hover:bg-[#205D4E15]'
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-white' : 'text-[#205D4E]'}`} />
                        <div className="truncate">
                          <p className="text-xs font-bold truncate">
                            {language === 'ar' ? c.labelAr : c.labelEn}
                          </p>
                          <span className={`text-[10px] font-mono ${isSelected ? 'text-[#DCEDE2]' : 'text-gray-400'}`}>
                            {c.code}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Drag & Drop Area & File Input */}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileInputChange} 
                accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png" 
                className="hidden" 
              />
              <div 
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer ${
                  isDragging 
                    ? 'border-emerald-500 bg-emerald-500/20 scale-[1.01]' 
                    : 'border-[#205D4E50] bg-[#205D4E08] hover:bg-[#205D4E15]'
                }`}
              >
                <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-[#205D4E20] border border-[#205D4E] flex items-center justify-center text-[#205D4E]">
                  <Upload className="w-7 h-7" />
                </div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-1">{t.dropFilesHere}</h4>
                <p className="text-xs text-gray-400 max-w-md mx-auto mb-3">
                  {language === 'ar' ? 'يدعم: PDF, DOCX, XLSX, JPG, PNG (بحد أقصى 50 ميجابايت)' : 'Supports: PDF, DOCX, XLSX, JPG, PNG (Max 50MB)'}
                </p>

                {fileError && (
                  <div className="mb-3 px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-400 text-xs font-bold border border-rose-500/30 inline-block">
                    {fileError}
                  </div>
                )}

                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/10 dark:bg-white/10 text-xs font-mono">
                  <FileText className="w-3.5 h-3.5 text-[#205D4E]" />
                  <span>{fileName} ({fileSize})</span>
                  {selectedFile && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFile(null);
                        setFileName('Contract_RealEstate_Ofok_2026.pdf');
                        setFileSize('2.4 MB');
                      }}
                      className="ml-2 p-1 rounded hover:bg-rose-500 hover:text-white transition-colors"
                      title={language === 'ar' ? 'حذف الملف' : 'Remove file'}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: OCR & Smart Entity Scanning */}
          {step === 2 && (
            <div className="py-8 text-center space-y-6">
              <div className="relative w-24 h-24 mx-auto">
                <div className="absolute inset-0 rounded-full border-4 border-[#205D4E20]"></div>
                <div 
                  className="absolute inset-0 rounded-full border-4 border-[#205D4E] border-t-transparent animate-spin"
                ></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="w-8 h-8 text-[#205D4E] animate-pulse" />
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-base font-bold text-gray-900 dark:text-white">
                  {language === 'ar' ? 'جارٍ تشغيل محرك FINARCH Neural OCR...' : 'Running FINARCH Neural OCR Engine...'}
                </h4>
                <p className="text-xs text-gray-400 max-w-md mx-auto">{t.ocrProcessing}</p>
              </div>

              {/* Progress Bar */}
              <div className="max-w-md mx-auto space-y-1">
                <div className="flex justify-between text-xs font-mono text-gray-400">
                  <span>OCR Accuracy: 99.2%</span>
                  <span>{ocrProgress}%</span>
                </div>
                <div className="h-2 rounded-full bg-gray-200 dark:bg-[#162e28] overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#205D4E] to-emerald-400 transition-all duration-300"
                    style={{ width: `${ocrProgress}%` }}
                  ></div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Review and Edit Extracted Metadata */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{t.ocrCompleted}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {language === 'ar' ? 'عنوان الوثيقة (عربي):' : 'Title (Arabic):'}
                  </label>
                  <input
                    type="text"
                    value={titleAr}
                    onChange={(e) => setTitleAr(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs border border-[#CBD5E1] dark:border-[#1d3630] bg-white dark:bg-[#071311] text-slate-900 dark:text-white outline-none focus:border-[#205D4E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {language === 'ar' ? 'عنوان الوثيقة (إنجليزي):' : 'Title (English):'}
                  </label>
                  <input
                    type="text"
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs border border-[#CBD5E1] dark:border-[#1d3630] bg-white dark:bg-[#071311] text-slate-900 dark:text-white outline-none focus:border-[#205D4E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {language === 'ar' ? 'الرقم المرجعي الأصلي:' : 'Original Reference No:'}
                  </label>
                  <input
                    type="text"
                    value={referenceNumber}
                    onChange={(e) => setReferenceNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs border border-[#CBD5E1] dark:border-[#1d3630] bg-white dark:bg-[#071311] text-slate-900 dark:text-white outline-none focus:border-[#205D4E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {language === 'ar' ? 'الجهة / الطرف المرتبط:' : 'Related Party:'}
                  </label>
                  <input
                    type="text"
                    value={relatedPartyAr}
                    onChange={(e) => setRelatedPartyAr(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs border border-[#CBD5E1] dark:border-[#1d3630] bg-white dark:bg-[#071311] text-slate-900 dark:text-white outline-none focus:border-[#205D4E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.confidentiality}:
                  </label>
                  <select
                    value={confidentiality}
                    onChange={(e) => setConfidentiality(e.target.value as ConfidentialityLevel)}
                    className="w-full px-3 py-2 rounded-xl text-xs border border-[#CBD5E1] dark:border-[#1d3630] bg-white dark:bg-[#071311] text-slate-900 dark:text-white outline-none focus:border-[#205D4E]"
                  >
                    <option value="normal">{t.conf_normal}</option>
                    <option value="confidential">{t.conf_confidential}</option>
                    <option value="top_secret">{t.conf_top_secret}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.amount} ({language === 'ar' ? 'جنيه مصري' : 'EGP'}):
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl text-xs border border-[#CBD5E1] dark:border-[#1d3630] bg-white dark:bg-[#071311] text-slate-900 dark:text-white outline-none focus:border-[#205D4E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {language === 'ar' ? 'الملخص المستخرج آلياً:' : 'Auto Extracted Summary:'}
                </label>
                <textarea
                  rows={2}
                  value={summaryAr}
                  onChange={(e) => setSummaryAr(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-xs border border-[#CBD5E1] dark:border-[#1d3630] bg-white dark:bg-[#071311] text-slate-900 dark:text-white outline-none focus:border-[#205D4E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {language === 'ar' ? 'النص المستخرج بـ OCR:' : 'Extracted OCR Text:'}
                </label>
                <textarea
                  rows={3}
                  value={ocrTextAr}
                  onChange={(e) => setOcrTextAr(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-xs font-mono border border-[#CBD5E1] dark:border-[#1d3630] bg-slate-50 dark:bg-black/30 text-slate-900 dark:text-white outline-none focus:border-[#205D4E]"
                />
              </div>
            </div>
          )}

          {/* STEP 4: Code Generation & Workflow Routing */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl border border-[#205D4E50] bg-[#205D4E10] text-center space-y-2">
                <span className="text-xs uppercase font-bold tracking-widest text-emerald-400">
                  {t.generatedCode}
                </span>
                <div className="text-2xl font-black font-mono tracking-wider text-emerald-300">
                  {generateArchivalCode(category, year)}
                </div>
                <p className="text-xs text-gray-400">
                  {language === 'ar' 
                    ? 'رقم أرشيفي فريد، مشفر، وغير قابل للتكرار مرتبط بسجل الحفظ الدائم' 
                    : 'Unique, cryptographically verified immutable archival reference'}
                </p>
              </div>

              {/* Approval Workflow Stage Preview */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                  {language === 'ar' ? 'مسار التدقيق والاعتماد المخصص:' : 'Designated Approval Pipeline:'}
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 dark:border-[#1d3630] bg-black/5 dark:bg-white/5">
                    <div className="w-7 h-7 rounded-full bg-[#205D4E] text-white flex items-center justify-center font-bold text-xs">
                      1
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-gray-900 dark:text-white">
                        {category === 'contracts' 
                          ? (language === 'ar' ? 'المستشار القانوني (المستشار نبيل فاروق)' : 'Legal Advisor (Counselor Nabil Farouk)')
                          : (language === 'ar' ? 'المسؤول المالي (أ. هاني عبد الرحمن)' : 'Financial Officer (Hany Abdel-Rahman, CPA)')
                        }
                      </p>
                      <p className="text-[10px] text-gray-400">
                        {language === 'ar' ? 'مراجعة البنود والشروط والتأكد من مطابقة الالتزامات' : 'Legal terms verification & covenant compliance audit'}
                      </p>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-bold">
                      {t.status_under_review}
                    </span>
                  </div>

                  {category === 'contracts' && (
                    <div className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 dark:border-[#1d3630] bg-black/5 dark:bg-white/5 opacity-70">
                      <div className="w-7 h-7 rounded-full bg-gray-600 text-white flex items-center justify-center font-bold text-xs">
                        2
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-bold text-gray-900 dark:text-white">
                          {language === 'ar' ? 'رئيس مجلس الإدارة (م. طارق القباني)' : 'Board Chairman (Eng. Tarek El-Kabbani)'}
                        </p>
                        <p className="text-[10px] text-gray-400">
                          {language === 'ar' ? 'المصادقة والاعتماد النهائي للعقد الاستثماري' : 'Executive signoff and corporate ratification'}
                        </p>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-500/20 text-gray-400 font-bold">
                        {language === 'ar' ? 'مرحلة تالية' : 'Next Stage'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-[#205D4E20] bg-black/5 dark:bg-black/20">
          <div>
            {step > 1 && step !== 2 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border border-gray-300 dark:border-[#1d3630] hover:bg-black/5 dark:hover:bg-white/5 transition-all"
              >
                {language === 'ar' ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
                <span>{language === 'ar' ? 'السابق' : 'Previous'}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:text-gray-200 transition-colors"
            >
              {t.cancel}
            </button>

            {step === 1 && (
              <button
                type="button"
                onClick={handleStartOcr}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#205D4E] hover:bg-[#287563] text-white shadow-md transition-all active:scale-95"
              >
                <Sparkles className="w-4 h-4 text-emerald-300" />
                <span>{language === 'ar' ? 'بدء الفحص واستخراج OCR' : 'Start OCR Extraction'}</span>
              </button>
            )}

            {step === 3 && (
              <button
                type="button"
                onClick={() => setStep(4)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#205D4E] hover:bg-[#287563] text-white shadow-md transition-all active:scale-95"
              >
                <span>{language === 'ar' ? 'التالي: توليد الرقم والاعتماد' : 'Next: Code & Routing'}</span>
                {language === 'ar' ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            )}

            {step === 4 && (
              <button
                type="button"
                onClick={handleFinish}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-[#205D4E] hover:bg-[#287563] text-white shadow-lg shadow-[#205D4E40] transition-all active:scale-95"
              >
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>{t.finishUpload}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
