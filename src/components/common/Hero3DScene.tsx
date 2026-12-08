/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, Calendar, Plus, Clock, X, Sparkles, Info } from 'lucide-react';
import { ArchiveDocument, User } from '../../types';

interface Hero3DSceneProps {
  currentUser: User;
  language: 'ar' | 'en';
  theme: 'dark' | 'light';
  approvedDocs: ArchiveDocument[];
  pendingDocsCount: number;
  onUploadClick: () => void;
  onTasksClick: () => void;
}

interface CoinInfo {
  id: string;
  symbol: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  metricAr: string;
  metricEn: string;
  badgeAr: string;
  badgeEn: string;
  color: string;
  glowColor: string;
  bgGradient: string;
  detailsAr: string;
  detailsEn: string;
  size: number;
}

interface SatelliteOrbit extends CoinInfo {
  orbitRadiusX: number;
  orbitRadiusY: number;
  orbitSpeed: number;
  orbitTiltX: number;
  orbitTiltZ: number;
  initialPhase: number;
}

export const Hero3DScene: React.FC<Hero3DSceneProps> = ({
  currentUser,
  language,
  theme,
  approvedDocs,
  pendingDocsCount,
  onUploadClick,
  onTasksClick,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [mouseTilt, setMouseTilt] = useState({ x: 0, y: 0 });
  const [activeCoinInfo, setActiveCoinInfo] = useState<CoinInfo | null>(null);
  const [hoveredCoinId, setHoveredCoinId] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const anglesRef = useRef<{ [key: string]: number }>({
    con_sat: 0,
    fin_sat: Math.PI * 0.5,
    inv_sat: Math.PI * 1.1,
    sec_sat: Math.PI * 1.6,
  });

  const [planetPositions, setPlanetPositions] = useState<{
    [key: string]: { x: number; y: number; z: number; scale: number; opacity: number; blur: string };
  }>({});

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  const totalApprovedAmount = approvedDocs.reduce((acc, d) => acc + (d.amount || 0), 0);
  const contractDocs = approvedDocs.filter((d) => d.category === 'contracts');
  const finDocs = approvedDocs.filter((d) => d.category === 'financial');
  const invDocs = approvedDocs.filter((d) => d.category === 'invoices');
  const govDocs = approvedDocs.filter(
    (d) =>
      d.category === 'board_decisions' ||
      d.category === 'correspondence' ||
      d.category === 'archive_registry'
  );

  const sumAmount = (items: ArchiveDocument[]) =>
    items.reduce((acc, d) => acc + (d.amount || 0), 0);

  const masterCoinInfo: CoinInfo = {
    id: 'master_finarch',
    symbol: 'FINARCH',
    titleAr: 'سجل الأرشيف المركزي المعتمد',
    titleEn: 'FINARCH Approved Sovereign Vault',
    subtitleAr: 'نواة الوثائق المالية والقانونية الموثقة',
    subtitleEn: 'Verified Financial & Legal Core Registry',
    metricAr: `${approvedDocs.length} وثيقة معتمدة • ${totalApprovedAmount.toLocaleString()} EGP`,
    metricEn: `${approvedDocs.length} Approved Docs • ${totalApprovedAmount.toLocaleString()} EGP`,
    badgeAr: 'حفظ سحابي مشفر',
    badgeEn: 'Cloud Encrypted Vault',
    color: '#D4AF37',
    glowColor: 'rgba(212, 175, 55, 0.7)',
    bgGradient: 'from-amber-400 via-yellow-600 to-amber-900',
    detailsAr:
      'يعكس هذا المؤشر إجمالي الوثائق الفعلية المعتمدة المخزنة حالياً في قاعدة البيانات السحابية لنظام FINARCH.',
    detailsEn:
      'Displays live counts and values computed exclusively from approved documents currently persisted in Firebase Firestore.',
    size: 160,
  };

  const satellites: SatelliteOrbit[] = [
    {
      id: 'con_sat',
      symbol: 'CON',
      titleAr: 'العقود والاتفاقيات المعتمدة',
      titleEn: 'Approved Contracts Portfolio',
      subtitleAr: 'الإدارة القانونية والالتزامات التعاقدية',
      subtitleEn: 'Legal Department & Covenants',
      metricAr: `${contractDocs.length} عقد • ${sumAmount(contractDocs).toLocaleString()} EGP`,
      metricEn: `${contractDocs.length} Contracts • ${sumAmount(contractDocs).toLocaleString()} EGP`,
      badgeAr: 'مراجعة قانونية',
      badgeEn: 'Legal Audited',
      color: '#25A66A',
      glowColor: 'rgba(37, 166, 106, 0.6)',
      bgGradient: 'from-emerald-400 via-emerald-600 to-emerald-950',
      detailsAr: 'إجمالي العقود والاتفاقيات الفعلية التي تم رفعها واعتمادها داخل النظام.',
      detailsEn: 'All user-uploaded contracts that have passed legal review and approval.',
      size: 58,
      orbitRadiusX: 110,
      orbitRadiusY: 52,
      orbitSpeed: 0.012,
      orbitTiltX: 62,
      orbitTiltZ: 12,
      initialPhase: 0,
    },
    {
      id: 'fin_sat',
      symbol: 'FIN',
      titleAr: 'التقارير والقوائم المالية',
      titleEn: 'Approved Financial Reports',
      subtitleAr: 'المراجعة المحاسبية والتدفقات النقدية',
      subtitleEn: 'Accounting & Treasury Audit',
      metricAr: `${finDocs.length} تقرير • ${sumAmount(finDocs).toLocaleString()} EGP`,
      metricEn: `${finDocs.length} Reports • ${sumAmount(finDocs).toLocaleString()} EGP`,
      badgeAr: 'تدقيق محاسبي',
      badgeEn: 'Finance Verified',
      color: '#EAB308',
      glowColor: 'rgba(234, 179, 8, 0.6)',
      bgGradient: 'from-amber-300 via-amber-600 to-yellow-950',
      detailsAr: 'القوائم والتقارير المالية الفعلية المعتمدة من الإدارة المالية.',
      detailsEn: 'Financial reports and statements approved through accounting workflow.',
      size: 64,
      orbitRadiusX: 145,
      orbitRadiusY: 68,
      orbitSpeed: 0.008,
      orbitTiltX: 68,
      orbitTiltZ: -20,
      initialPhase: Math.PI * 0.5,
    },
    {
      id: 'inv_sat',
      symbol: 'INV',
      titleAr: 'الفواتير والمدفوعات',
      titleEn: 'Invoices & Payments',
      subtitleAr: 'المستخلصات والمطالبات المعتمدة',
      subtitleEn: 'Approved Invoices & Claims',
      metricAr: `${invDocs.length} فاتورة • ${sumAmount(invDocs).toLocaleString()} EGP`,
      metricEn: `${invDocs.length} Invoices • ${sumAmount(invDocs).toLocaleString()} EGP`,
      badgeAr: 'مطابقة مالية',
      badgeEn: 'Reconciled',
      color: '#3B82F6',
      glowColor: 'rgba(59, 130, 246, 0.6)',
      bgGradient: 'from-blue-400 via-indigo-600 to-slate-950',
      detailsAr: 'سجلات الفواتير وسندات الصرف الفعلية المفحوصة عبر Gemini OCR.',
      detailsEn: 'User-uploaded invoices extracted via Gemini OCR and approved.',
      size: 56,
      orbitRadiusX: 178,
      orbitRadiusY: 82,
      orbitSpeed: 0.0055,
      orbitTiltX: 58,
      orbitTiltZ: 30,
      initialPhase: Math.PI * 1.1,
    },
    {
      id: 'sec_sat',
      symbol: 'ARC',
      titleAr: 'الحوكمة والمراسلات وسجل الحصر',
      titleEn: 'Governance, Correspondence & Register',
      subtitleAr: 'قرارات المجلس والمراسلات وبصمة SHA-256',
      subtitleEn: 'Board Decisions, Correspondence & SHA-256',
      metricAr: `${govDocs.length} وثيقة موثقة`,
      metricEn: `${govDocs.length} Verified Records`,
      badgeAr: 'تشفير SHA-256',
      badgeEn: 'SHA-256 Verified',
      color: '#10B981',
      glowColor: 'rgba(16, 185, 129, 0.65)',
      bgGradient: 'from-teal-300 via-emerald-600 to-teal-950',
      detailsAr: 'تشمل قرارات مجلس الإدارة والمراسلات الرسمية وسجل الحصر الأرشيفي.',
      detailsEn: 'Includes approved Board Decisions, Client Correspondence, and Archive Register items.',
      size: 52,
      orbitRadiusX: 210,
      orbitRadiusY: 96,
      orbitSpeed: 0.004,
      orbitTiltX: 72,
      orbitTiltZ: -10,
      initialPhase: Math.PI * 1.6,
    },
  ];

  useEffect(() => {
    let animId: number;

    const animateOrbits = () => {
      const newPos: {
        [key: string]: { x: number; y: number; z: number; scale: number; opacity: number; blur: string };
      } = {};

      satellites.forEach((sat) => {
        const isHovered = hoveredCoinId === sat.id;
        const delta = prefersReducedMotion ? 0 : isHovered ? sat.orbitSpeed * 0.2 : sat.orbitSpeed;

        anglesRef.current[sat.id] = (anglesRef.current[sat.id] || sat.initialPhase) + delta;
        const theta = anglesRef.current[sat.id];

        const x0 = sat.orbitRadiusX * Math.cos(theta);
        const y0 = sat.orbitRadiusY * Math.sin(theta);

        const tiltXRad = (sat.orbitTiltX * Math.PI) / 180;
        const tiltZRad = (sat.orbitTiltZ * Math.PI) / 180;

        const x1 = x0;
        const y1 = y0 * Math.cos(tiltXRad);
        const z1 = y0 * Math.sin(tiltXRad);

        const xFinal = x1 * Math.cos(tiltZRad) - y1 * Math.sin(tiltZRad);
        const yFinal = x1 * Math.sin(tiltZRad) + y1 * Math.cos(tiltZRad);
        const zFinal = z1;

        const maxR = sat.orbitRadiusY;
        const normalizedZ = zFinal / (maxR || 1);

        const scale = Math.max(0.6, Math.min(1.3, 0.95 + normalizedZ * 0.3));
        const opacity = zFinal >= 0 ? 1.0 : Math.max(0.55, 0.8 + normalizedZ * 0.25);
        const blur = zFinal < -20 ? 'blur(1.2px)' : 'none';

        newPos[sat.id] = { x: xFinal, y: yFinal, z: zFinal, scale, opacity, blur };
      });

      setPlanetPositions(newPos);
      animId = requestAnimationFrame(animateOrbits);
    };

    animId = requestAnimationFrame(animateOrbits);
    return () => cancelAnimationFrame(animId);
  }, [hoveredCoinId, prefersReducedMotion]);

  useEffect(() => {
    let animId: number;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const relX = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      const relY = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
      targetX = relX * 16;
      targetY = -relY * 16;
    };

    const updateTilt = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      setMouseTilt({ x: currentY, y: currentX });
      animId = requestAnimationFrame(updateTilt);
    };

    const container = containerRef.current;
    if (container && !prefersReducedMotion) {
      container.addEventListener('mousemove', handleMouseMove);
      animId = requestAnimationFrame(updateTilt);
    }

    return () => {
      if (container) container.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animId);
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 800);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 400);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };
    window.addEventListener('resize', handleResize);

    const stars = Array.from({ length: 55 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2.2 + 0.6,
      opacity: Math.random() * 0.6 + 0.2,
      twinkleSpeed: Math.random() * 0.03 + 0.01,
      color: Math.random() > 0.4 ? '#D4AF37' : '#25A66A',
    }));

    const particles = Array.from({ length: 25 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.8 + 0.8,
      speedY: -Math.random() * 0.35 - 0.08,
      speedX: (Math.random() - 0.5) * 0.2,
      opacity: Math.random() * 0.4 + 0.2,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const isDark = theme === 'dark';

      stars.forEach((star) => {
        star.opacity += Math.sin(Date.now() * star.twinkleSpeed) * 0.015;
        const currentOpacity = Math.max(0.15, Math.min(0.95, star.opacity));
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle =
          star.color === '#D4AF37'
            ? isDark
              ? `rgba(212, 175, 55, ${currentOpacity})`
              : `rgba(177, 138, 53, ${currentOpacity * 0.6})`
            : isDark
              ? `rgba(37, 166, 106, ${currentOpacity})`
              : `rgba(23, 107, 69, ${currentOpacity * 0.5})`;
        ctx.fill();
      });

      particles.forEach((p) => {
        p.y += p.speedY;
        p.x += p.speedX;
        if (p.y < 0) p.y = height;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(255, 235, 170, ${p.opacity * 0.7})`
          : `rgba(23, 107, 69, ${p.opacity * 0.4})`;
        ctx.fill();
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
    };
  }, [theme]);

  const getRoleBadgeText = () => {
    switch (currentUser.role) {
      case 'admin':
        return language === 'ar'
          ? 'مدير النظام | صلاحيات كاملة وسرية تامة (Top Secret)'
          : 'System Administrator | Full Access & Top Secret';
      case 'board_chair':
        return language === 'ar'
          ? 'رئيس مجلس الإدارة | اعتماد القرارات ومراجعات المجلس'
          : 'Chairman of the Board | Executive Signoff';
      case 'legal_advisor':
        return language === 'ar'
          ? 'المستشار القانوني | مراجعة العقود والقرارات'
          : 'Legal Advisor | Contracts & Compliance Review';
      case 'accountant':
        return language === 'ar'
          ? 'المدير المالي والمحاسبي | مراجعة التقارير والفواتير'
          : 'Accountant | Financial Reports & Invoices Review';
      case 'employee':
      default:
        return language === 'ar'
          ? 'أخصائي الأرشيف والوثائق | رفع وفهرسة الوثائق'
          : 'Archive Specialist | Upload & Digital Indexing';
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full rounded-3xl border overflow-hidden select-none transition-all duration-300 shadow-2xl ${
        theme === 'dark'
          ? 'bg-gradient-to-br from-[#060D0A] via-[#0E1B15] to-[#12241C] border-[#244035]'
          : 'bg-gradient-to-br from-[#FFFFFF] via-[#F3F6F2] to-[#DDEFE6] border-[#DCE5DE]'
      }`}
      style={{ perspective: '1200px' }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-0 opacity-90" />

      <div
        className="absolute w-[550px] h-[550px] rounded-full blur-3xl pointer-events-none transition-transform duration-300 z-0"
        style={{
          background:
            theme === 'dark'
              ? 'radial-gradient(circle, rgba(212, 175, 55, 0.22) 0%, rgba(23, 107, 69, 0.18) 50%, transparent 75%)'
              : 'radial-gradient(circle, rgba(177, 138, 53, 0.16) 0%, rgba(37, 166, 106, 0.12) 50%, transparent 75%)',
          top: '50%',
          left: '32%',
          transform: `translate(-50%, -50%) translate(${mouseTilt.y * 10}px, ${-mouseTilt.x * 10}px)`,
        }}
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-10 items-center min-h-[380px]">
        <div className="lg:col-span-6 space-y-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold bg-[#258263]/15 text-[#258263] dark:text-[#7de3c6] border border-[#258263]/30 shadow-xs backdrop-blur-md">
              <ShieldCheck className="w-4 h-4 text-[#C49A43] dark:text-[#D4AF37]" />
              <span>
                {language === 'ar'
                  ? 'منظومة الأرشيف المالي والقانوني السيادي'
                  : 'Sovereign Financial Archive System'}
              </span>
            </span>

            <span className="text-xs text-[#53645C] dark:text-[#B4C6BD] font-mono flex items-center gap-1.5 bg-black/5 dark:bg-white/5 px-3 py-1 rounded-full border border-black/5 dark:border-white/5">
              <Calendar className="w-3.5 h-3.5 text-[#258263] dark:text-[#2EB086]" />
              <span>
                {new Date().toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-3.5 sm:gap-5 min-w-0">
            <div
              className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 border-[#C49A43] dark:border-[#D4AF37] shadow-2xl ring-4 ring-[#258263]/25 shrink-0 bg-gradient-to-br from-[#258263] to-[#11221B] flex items-center justify-center text-white font-black text-xl sm:text-2xl transition-transform duration-300 hover:scale-105"
              style={{
                transform: `rotateY(${mouseTilt.y * 0.3}deg) rotateX(${mouseTilt.x * 0.3}deg)`,
              }}
            >
              {!imgError && currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={language === 'ar' ? currentUser.nameAr : currentUser.nameEn}
                  className="w-full h-full object-cover"
                  onError={() => setImgError(true)}
                />
              ) : (
                <span>{(currentUser.nameAr || 'U').slice(0, 2)}</span>
              )}
              <span className="absolute bottom-1 end-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white dark:border-[#0A1612] shadow-md" />
            </div>

            <div className="space-y-1 min-w-0 flex-1">
              <h1 className="text-xl sm:text-3xl font-black tracking-tight text-[#25352E] dark:text-white leading-tight break-words">
                {language === 'ar'
                  ? `مرحباً بك، ${currentUser.nameAr}`
                  : `Welcome back, ${currentUser.nameEn}`}
              </h1>
              <div className="space-y-0.5 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#C49A43] dark:text-[#D4AF37] flex items-center gap-1.5 flex-wrap">
                  <ShieldCheck className="w-4 h-4 text-[#258263] dark:text-emerald-400 shrink-0" />
                  <span>{language === 'ar' ? currentUser.titleAr : currentUser.titleEn}</span>
                </p>
                <p className="text-[11px] font-mono font-bold text-[#25352E] dark:text-slate-200 break-words leading-relaxed">
                  {getRoleBadgeText()}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={onUploadClick}
              className="saas-btn relative group overflow-hidden flex items-center gap-3 px-7 py-4 rounded-2xl text-xs sm:text-sm font-bold bg-gradient-to-r from-[#258263] via-[#1F6B52] to-[#2EB086] hover:brightness-110 text-white shadow-2xl shadow-[#258263]/40 border border-[#DDEFE6]/40 cursor-pointer active:scale-95 transition-all duration-300"
            >
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-amber-200 border border-white/20 group-hover:rotate-12 transition-transform">
                <Plus className="w-5 h-5" />
              </div>
              <span className="tracking-wide text-sm sm:text-base font-bold">
                {language === 'ar' ? 'رفع وثيقة جديدة ومعالجتها' : 'Upload & Process Document'}
              </span>
              <Sparkles className="w-4 h-4 text-amber-300" />
            </button>

            {pendingDocsCount > 0 && (
              <button
                onClick={onTasksClick}
                className="saas-btn flex items-center gap-2 px-5 py-3.5 rounded-2xl text-xs font-bold border border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-400 hover:bg-rose-500/25 shadow-lg transition-all cursor-pointer"
              >
                <Clock className="w-4 h-4 text-rose-500" />
                <span>
                  {pendingDocsCount}{' '}
                  {language === 'ar' ? 'مهام معلقة للاعتماد' : 'Pending Approvals'}
                </span>
              </button>
            )}
          </div>

          <p className="text-[11px] text-[#626D65] dark:text-[#A6B7AC] flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>
              {language === 'ar'
                ? 'انقر على أي مدار لعرض الإحصاءات الفعلية لوثائق الأرشيف المعتمدة'
                : 'Click any satellite to inspect live approved archive category statistics'}
            </span>
          </p>
        </div>

        {/* 3D Orbiting Telemetry Visual */}
        <div className="lg:col-span-6 relative flex items-center justify-center min-h-[260px] sm:min-h-[340px] py-4 overflow-hidden">
          <div
            className="relative w-full max-w-[320px] sm:max-w-[460px] h-[250px] sm:h-[340px] scale-75 sm:scale-100 flex items-center justify-center preserve-3d transition-transform duration-150 ease-out"
            style={{
              transform: `rotateX(${mouseTilt.x}deg) rotateY(${mouseTilt.y}deg)`,
            }}
          >
            {satellites.map((sat) => (
              <div
                key={`ring_${sat.id}`}
                className="absolute rounded-full border pointer-events-none transition-all duration-300"
                style={{
                  width: sat.orbitRadiusX * 2,
                  height: sat.orbitRadiusY * 2,
                  top: '50%',
                  left: '50%',
                  transform: `translate(-50%, -50%) rotateZ(${sat.orbitTiltZ}deg) rotateX(${sat.orbitTiltX}deg)`,
                  borderColor:
                    hoveredCoinId === sat.id
                      ? sat.color
                      : theme === 'dark'
                        ? 'rgba(212, 175, 55, 0.25)'
                        : 'rgba(177, 138, 53, 0.2)',
                  borderStyle: 'dashed',
                  borderWidth: hoveredCoinId === sat.id ? '1.5px' : '1px',
                  boxShadow: hoveredCoinId === sat.id ? `0 0 15px ${sat.glowColor}` : 'none',
                }}
              />
            ))}

            {/* Central Vault Core */}
            <div
              onClick={() => setActiveCoinInfo(masterCoinInfo)}
              onMouseEnter={() => setHoveredCoinId(masterCoinInfo.id)}
              onMouseLeave={() => setHoveredCoinId(null)}
              className="absolute z-20 cursor-pointer group preserve-3d transition-transform duration-300 hover:scale-110"
              style={{
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%) translateZ(0px)',
              }}
            >
              <div className="absolute -inset-6 rounded-full bg-gradient-to-tr from-[#D4AF37]/60 via-emerald-500/50 to-amber-300/40 blur-3xl opacity-85 group-hover:opacity-100 transition-opacity animate-pulse" />
              <div className="relative w-36 h-36 sm:w-40 sm:h-40 rounded-full border-4 border-[#D4AF37] shadow-2xl overflow-hidden flex flex-col items-center justify-center bg-radial from-[#24382D] via-[#101E17] to-[#040806]">
                <div className="absolute inset-2 rounded-full border-2 border-dashed border-[#D4AF37]/80 pointer-events-none" />
                <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-full overflow-hidden border-2 border-[#D4AF37] shadow-xl bg-black mb-1">
                  <img
                    src="/assets/aistudio/Gemini_Generated_Image_ivtzjfivtzjfivtz_03db5d79.jpg"
                    alt="FINARCH Vault Core"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <span className="text-[11px] font-black tracking-widest text-[#D4AF37] uppercase font-mono drop-shadow-md">
                  FINARCH
                </span>
                <span className="text-[9px] font-mono text-emerald-400 font-bold">
                  {approvedDocs.length} DOCS
                </span>
              </div>
            </div>

            {satellites.map((sat) => {
              const pos = planetPositions[sat.id] || {
                x: 0,
                y: 0,
                z: 0,
                scale: 1,
                opacity: 1,
                blur: 'none',
              };
              const isHovered = hoveredCoinId === sat.id;
              const calculatedZIndex = pos.z >= 0 ? 30 : 10;

              return (
                <div
                  key={sat.id}
                  onClick={() => setActiveCoinInfo(sat)}
                  onMouseEnter={() => setHoveredCoinId(sat.id)}
                  onMouseLeave={() => setHoveredCoinId(null)}
                  className="absolute cursor-pointer group preserve-3d transition-transform duration-100 ease-out"
                  style={{
                    top: '50%',
                    left: '50%',
                    transform: `translate(-50%, -50%) translate(${pos.x}px, ${pos.y}px) scale(${
                      isHovered ? pos.scale * 1.25 : pos.scale
                    })`,
                    zIndex: isHovered ? 40 : calculatedZIndex,
                    opacity: pos.opacity,
                    filter: pos.blur,
                  }}
                >
                  <div
                    className={`absolute -inset-2 rounded-full blur-md transition-opacity ${
                      isHovered ? 'opacity-100 scale-125' : 'opacity-70'
                    }`}
                    style={{ backgroundColor: sat.glowColor }}
                  />
                  <div
                    className={`relative rounded-full border-2 shadow-2xl flex flex-col items-center justify-center font-mono font-black text-white bg-gradient-to-br ${sat.bgGradient}`}
                    style={{
                      width: sat.size,
                      height: sat.size,
                      borderColor: isHovered ? '#FFFFFF' : sat.color,
                      boxShadow: isHovered ? `0 0 25px ${sat.glowColor}` : '0 6px 15px rgba(0,0,0,0.5)',
                    }}
                  >
                    <span className="drop-shadow-md text-xs font-bold">{sat.symbol}</span>
                    <div className="absolute inset-1 rounded-full border border-dashed border-white/50 pointer-events-none" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Modal on Satellite Click */}
      {activeCoinInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in zoom-in-95 duration-200">
          <div
            className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl space-y-4 relative overflow-hidden ${
              theme === 'dark'
                ? 'bg-[#0A1612]/95 border-[#24382D] text-[#C5CEC8]'
                : 'bg-white/95 border-[#DCE3DC] text-[#29352E]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-sm font-mono border-2 shadow-lg bg-gradient-to-br ${activeCoinInfo.bgGradient}`}
                  style={{ borderColor: activeCoinInfo.color }}
                >
                  {activeCoinInfo.symbol}
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    {language === 'ar' ? activeCoinInfo.titleAr : activeCoinInfo.titleEn}
                  </h3>
                  <p className="text-xs text-[#176B45] dark:text-[#25A66A] font-semibold">
                    {language === 'ar' ? activeCoinInfo.subtitleAr : activeCoinInfo.subtitleEn}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setActiveCoinInfo(null)}
                className="p-1.5 rounded-xl bg-black/10 dark:bg-white/10 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono font-bold">
                <span className="text-slate-500 dark:text-slate-400">
                  {language === 'ar' ? 'الإحصاء المباشر:' : 'Live Database Metric:'}
                </span>
                <span className="text-emerald-500 dark:text-emerald-400">
                  {language === 'ar' ? activeCoinInfo.metricAr : activeCoinInfo.metricEn}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-500 dark:text-slate-400">
                  {language === 'ar' ? 'حالة التوثيق:' : 'Custody Status:'}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-500 font-bold text-[10px]">
                  {language === 'ar' ? activeCoinInfo.badgeAr : activeCoinInfo.badgeEn}
                </span>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {language === 'ar' ? activeCoinInfo.detailsAr : activeCoinInfo.detailsEn}
            </p>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setActiveCoinInfo(null)}
                className="px-5 py-2 rounded-xl bg-[#176B45] hover:bg-[#205D4E] text-white text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                {language === 'ar' ? 'إغلاق' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
