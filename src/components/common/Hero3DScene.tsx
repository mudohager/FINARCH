/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { 
  ShieldCheck, 
  Calendar, 
  Plus, 
  Clock, 
  X, 
  Sparkles, 
  Info
} from 'lucide-react';
import { User } from '../../types';

interface Hero3DSceneProps {
  currentUser: User;
  language: 'ar' | 'en';
  theme: 'dark' | 'light';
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
  orbitTiltX: number; // inclination angle in degrees
  orbitTiltZ: number; // plane rotation angle in degrees
  initialPhase: number;
}

export const Hero3DScene: React.FC<Hero3DSceneProps> = ({
  currentUser,
  language,
  theme,
  pendingDocsCount,
  onUploadClick,
  onTasksClick,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Mouse tilt & smooth LERP
  const [mouseTilt, setMouseTilt] = useState({ x: 0, y: 0 });
  const [activeCoinInfo, setActiveCoinInfo] = useState<CoinInfo | null>(null);
  const [hoveredCoinId, setHoveredCoinId] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Orbital angles state for smooth 60fps rendering
  const anglesRef = useRef<{ [key: string]: number }>({
    egp_reserve: 0,
    usd_reserve: Math.PI * 0.5,
    eur_fund: Math.PI * 1.1,
    security_token: Math.PI * 1.6,
  });

  const [planetPositions, setPlanetPositions] = useState<{
    [key: string]: { x: number; y: number; z: number; scale: number; opacity: number; blur: string };
  }>({});

  // Check reduced motion
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Master central coin info
  const masterCoinInfo: CoinInfo = {
    id: 'master_finarch',
    symbol: 'FINARCH',
    titleAr: 'عملة أفق السيادية الرسمية 2025',
    titleEn: 'FINARCH 2025 Sovereign Master Coin',
    subtitleAr: 'مركز المجموعة الشمسية المالية',
    subtitleEn: 'Financial Solar System Core Vault',
    metricAr: 'إجمالي المحفظة: 75.6M EGP',
    metricEn: 'Total Portfolio: 75.6M EGP',
    badgeAr: 'حفظ أبدي دائم',
    badgeEn: 'Permanent Custody',
    color: '#D4AF37',
    glowColor: 'rgba(212, 175, 55, 0.7)',
    bgGradient: 'from-amber-400 via-yellow-600 to-amber-900',
    detailsAr: 'وثيقة وسجل الأرشيف السيادي المعتمد لشركة أفق للاستثمار والتنمية. تشكل المركز المالي الموحد لجميع المعاملات.',
    detailsEn: 'Official certified sovereign vault registry for Ofok Investment & Development. Central node of all financial assets.',
    size: 160,
  };

  // Satellite orbiting coins (Planets orbiting FINARCH Sun)
  const satellites: SatelliteOrbit[] = [
    {
      id: 'egp_reserve',
      symbol: 'EGP',
      titleAr: 'مخزون السيولة المحلية — الجنيه المصري',
      titleEn: 'Local Currency Reserve — EGP',
      subtitleAr: 'التقارير المالية وحسابات التدفق النقدي',
      subtitleEn: 'Financial Reports & Cash Flow Accounting',
      metricAr: 'إيرادات الربع الأول: 8.2M EGP',
      metricEn: 'Q1 Revenues: 8.2M EGP',
      badgeAr: 'سيولة مؤكدة',
      badgeEn: 'Audited Liquidity',
      color: '#25A66A',
      glowColor: 'rgba(37, 166, 106, 0.6)',
      bgGradient: 'from-emerald-400 via-emerald-600 to-emerald-950',
      detailsAr: 'تغطي العقود الاستثمارية والمدفوعات والمستخلصات المسجلة بالأرشيف المالي لشركة أفق خلال عام 2025/2026.',
      detailsEn: 'Covering active investment contracts, invoices, and milestones logged in Ofok Financial Archive.',
      size: 58,
      orbitRadiusX: 110,
      orbitRadiusY: 52,
      orbitSpeed: 0.012,
      orbitTiltX: 62,
      orbitTiltZ: 12,
      initialPhase: 0,
    },
    {
      id: 'usd_reserve',
      symbol: 'USD',
      titleAr: 'احتياطي الاستثمارات الخارجية — الدولار',
      titleEn: 'Foreign Investment Reserve — USD',
      subtitleAr: 'العقود والشراكات الاستثمارية الدولية',
      subtitleEn: 'International Commercial Partnerships',
      metricAr: 'قيمة الشراكات: $3.2M',
      metricEn: 'Partnerships Value: $3.2M',
      badgeAr: 'اعتماد محمي',
      badgeEn: 'Hedged Reserve',
      color: '#EAB308',
      glowColor: 'rgba(234, 179, 8, 0.6)',
      bgGradient: 'from-amber-300 via-amber-600 to-yellow-950',
      detailsAr: 'مخصص لاتفاقيات التوريد الدولي، الشبكات التكنولوجية، والمستخلصات المقوّمة بالعملات الأجنبية.',
      detailsEn: 'Allocated for global tech procurement, international supply chains, and multi-currency legal covenants.',
      size: 64,
      orbitRadiusX: 145,
      orbitRadiusY: 68,
      orbitSpeed: 0.008,
      orbitTiltX: 68,
      orbitTiltZ: -20,
      initialPhase: Math.PI * 0.5,
    },
    {
      id: 'eur_fund',
      symbol: 'EUR',
      titleAr: 'صندوق التمويل والاستدامة — اليورو',
      titleEn: 'Sustainability & ESG Fund — EUR',
      subtitleAr: 'قرارات مجلس الإدارة والمشاريع الخضراء',
      subtitleEn: 'Board Decisions & Green Infrastructure',
      metricAr: 'مستهدف التوسع: €2.1M',
      metricEn: 'Expansion Target: €2.1M',
      badgeAr: 'معتمد برلمانيًا',
      badgeEn: 'Board Ratified',
      color: '#3B82F6',
      glowColor: 'rgba(59, 130, 246, 0.6)',
      bgGradient: 'from-blue-400 via-indigo-600 to-slate-950',
      detailsAr: 'يرتبط بقرارات مجلس الإدارة الخاصة بتطوير المركز اللوجستي التجاري وأنظمة الطاقة النظيفة.',
      detailsEn: 'Linked to Board of Directors resolutions regarding the Commercial Logistics Hub & clean energy deployment.',
      size: 56,
      orbitRadiusX: 178,
      orbitRadiusY: 82,
      orbitSpeed: 0.0055,
      orbitTiltX: 58,
      orbitTiltZ: 30,
      initialPhase: Math.PI * 1.1,
    },
    {
      id: 'security_token',
      symbol: 'SEC',
      titleAr: 'رمز الحماية والتشفير السيادي',
      titleEn: 'Sovereign Vault Cryptographic Token',
      subtitleAr: 'سجل الحصر والفهرسة الأرشيفية الدائمة',
      subtitleEn: 'Master Index & Permanent Retention Ledger',
      metricAr: 'درجة الأمان: Top Secret (AES-256)',
      metricEn: 'Security Rating: Top Secret (AES-256)',
      badgeAr: 'مشفر بالكامل',
      badgeEn: 'Fully Encrypted',
      color: '#10B981',
      glowColor: 'rgba(16, 185, 129, 0.65)',
      bgGradient: 'from-teal-300 via-emerald-600 to-teal-950',
      detailsAr: 'نظام التحكم بالصلاحيات RBAC ومنع التلاعب بالأرشيف الرقمي لجميع مستندات شركة أفق للاستثمار والتنمية.',
      detailsEn: 'Role-Based Access Control (RBAC) ensuring tamper-proof ledger integrity across all Ofok documents.',
      size: 52,
      orbitRadiusX: 210,
      orbitRadiusY: 96,
      orbitSpeed: 0.004,
      orbitTiltX: 72,
      orbitTiltZ: -10,
      initialPhase: Math.PI * 1.6,
    },
  ];

  // 3D Orbit Physics Loop (60 FPS)
  useEffect(() => {
    let animId: number;

    const animateOrbits = () => {
      const newPos: {
        [key: string]: { x: number; y: number; z: number; scale: number; opacity: number; blur: string };
      } = {};

      satellites.forEach((sat) => {
        // Slow down orbit on hover
        const isHovered = hoveredCoinId === sat.id;
        const delta = prefersReducedMotion ? 0 : (isHovered ? sat.orbitSpeed * 0.2 : sat.orbitSpeed);
        
        anglesRef.current[sat.id] = (anglesRef.current[sat.id] || sat.initialPhase) + delta;
        const theta = anglesRef.current[sat.id];

        // 3D Orbital Parametric Equations
        const x0 = sat.orbitRadiusX * Math.cos(theta);
        const y0 = sat.orbitRadiusY * Math.sin(theta);

        // Convert degrees to radians
        const tiltXRad = (sat.orbitTiltX * Math.PI) / 180;
        const tiltZRad = (sat.orbitTiltZ * Math.PI) / 180;

        // Apply 3D X-Tilt
        const x1 = x0;
        const y1 = y0 * Math.cos(tiltXRad);
        const z1 = y0 * Math.sin(tiltXRad);

        // Apply 2D Z-Rotation
        const xFinal = x1 * Math.cos(tiltZRad) - y1 * Math.sin(tiltZRad);
        const yFinal = x1 * Math.sin(tiltZRad) + y1 * Math.cos(tiltZRad);
        const zFinal = z1;

        // Perspective scaling & Z-ordering
        // zFinal > 0 means in front of FINARCH Sun (zIndex 30)
        // zFinal < 0 means behind FINARCH Sun (zIndex 10)
        const maxR = sat.orbitRadiusY;
        const normalizedZ = zFinal / (maxR || 1); // -1 to 1

        const scale = Math.max(0.6, Math.min(1.3, 0.95 + normalizedZ * 0.3));
        const opacity = zFinal >= 0 ? 1.0 : Math.max(0.55, 0.8 + normalizedZ * 0.25);
        const blur = zFinal < -20 ? 'blur(1.2px)' : 'none';

        newPos[sat.id] = {
          x: xFinal,
          y: yFinal,
          z: zFinal,
          scale,
          opacity,
          blur,
        };
      });

      setPlanetPositions(newPos);
      animId = requestAnimationFrame(animateOrbits);
    };

    animId = requestAnimationFrame(animateOrbits);
    return () => cancelAnimationFrame(animId);
  }, [hoveredCoinId, prefersReducedMotion]);

  // Mouse Parallax movement with LERP smoothing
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

  // Financial Space & Starfield Canvas Background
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

    // Starfield & floating financial particles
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

    // Distant background coins floating far away
    const distantCoins = Array.from({ length: 4 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 14 + 10,
      speedY: (Math.random() - 0.5) * 0.15,
      speedX: (Math.random() - 0.5) * 0.15,
      angle: Math.random() * Math.PI * 2,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const isDark = theme === 'dark';

      // 1. Draw Twinkling Space Stars
      stars.forEach((star) => {
        star.opacity += Math.sin(Date.now() * star.twinkleSpeed) * 0.015;
        const currentOpacity = Math.max(0.15, Math.min(0.95, star.opacity));

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = star.color === '#D4AF37'
          ? (isDark ? `rgba(212, 175, 55, ${currentOpacity})` : `rgba(177, 138, 53, ${currentOpacity * 0.6})`)
          : (isDark ? `rgba(37, 166, 106, ${currentOpacity})` : `rgba(23, 107, 69, ${currentOpacity * 0.5})`);
        ctx.fill();
      });

      // 2. Draw Distant Deep-Space Background Coins
      distantCoins.forEach((dc) => {
        dc.x += dc.speedX;
        dc.y += dc.speedY;
        dc.angle += 0.005;

        if (dc.x < -30) dc.x = width + 30;
        if (dc.x > width + 30) dc.x = -30;
        if (dc.y < -30) dc.y = height + 30;
        if (dc.y > height + 30) dc.y = -30;

        ctx.save();
        ctx.translate(dc.x, dc.y);
        ctx.rotate(dc.angle);
        ctx.scale(Math.cos(dc.angle), 1);

        ctx.beginPath();
        ctx.arc(0, 0, dc.radius, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? 'rgba(212, 175, 55, 0.08)' : 'rgba(177, 138, 53, 0.05)';
        ctx.fill();
        ctx.strokeStyle = isDark ? 'rgba(212, 175, 55, 0.15)' : 'rgba(177, 138, 53, 0.1)';
        ctx.stroke();

        ctx.restore();
      });

      // 3. Draw Floating Stardust Particles
      particles.forEach((p) => {
        p.y += p.speedY;
        p.x += p.speedX;
        if (p.y < 0) p.y = height;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? `rgba(255, 235, 170, ${p.opacity * 0.7})` : `rgba(23, 107, 69, ${p.opacity * 0.4})`;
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

  // Role Badge Helper
  const getRoleBadgeText = () => {
    switch (currentUser.role) {
      case 'admin':
        return language === 'ar' ? 'المدير العام للنظام | صلاحيات كاملة وسرية تامة (Top Secret)' : 'General Manager | Full Access & Top Secret';
      case 'board_chair':
        return language === 'ar' ? 'رئيس مجلس الإدارة | صلاحيات الاعتماد التنفيذي ومجلس الإدارة' : 'Chairman of the Board | Executive Signoff';
      case 'legal_advisor':
        return language === 'ar' ? 'مدير الإدارة القانونية | مراجعة العقود والتدقيق القانوني' : 'Legal Director | Contract Review & Compliance';
      case 'accountant':
        return language === 'ar' ? 'المدير المالي والمحاسبي | التدقيق المالي وقوائم السيولة' : 'CFO & Chief Accountant | Financial Oversight';
      case 'employee':
      default:
        return language === 'ar' ? 'أخصائي الأرشيف والوثائق | فهرسة وحفظ الوثائق الرقمية' : 'Archive Specialist | Digital Document Indexing';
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
      {/* Background Space & Financial Galaxy Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-0 opacity-90" />

      {/* Dynamic Lighting Radial Glow (Tracks Mouse Tilt) */}
      <div
        className="absolute w-[550px] h-[550px] rounded-full blur-3xl pointer-events-none transition-transform duration-300 z-0"
        style={{
          background: theme === 'dark'
            ? 'radial-gradient(circle, rgba(212, 175, 55, 0.22) 0%, rgba(23, 107, 69, 0.18) 50%, transparent 75%)'
            : 'radial-gradient(circle, rgba(177, 138, 53, 0.16) 0%, rgba(37, 166, 106, 0.12) 50%, transparent 75%)',
          top: '50%',
          left: '32%',
          transform: `translate(-50%, -50%) translate(${mouseTilt.y * 10}px, ${-mouseTilt.x * 10}px)`,
        }}
      />

      {/* Main Grid Layout */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-10 items-center min-h-[400px]">

        {/* RIGHT COLUMN: Executive User Credentials & Action Button (cols 12 to 6 in desktop RTL) */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Top Tag & Date */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold bg-[#258263]/15 text-[#258263] dark:text-[#7de3c6] border border-[#258263]/30 shadow-xs backdrop-blur-md">
              <ShieldCheck className="w-4 h-4 text-[#C49A43] dark:text-[#D4AF37]" />
              <span>{language === 'ar' ? 'منظومة الأرشيف المالي والقانوني السيادي' : 'Sovereign Financial Archive System'}</span>
            </span>

            <span className="text-xs text-[#53645C] dark:text-[#B4C6BD] font-mono flex items-center gap-1.5 bg-black/5 dark:bg-white/5 px-3 py-1 rounded-full border border-black/5 dark:border-white/5">
              <Calendar className="w-3.5 h-3.5 text-[#258263] dark:text-[#2EB086]" />
              <span>{new Date().toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </span>
          </div>

          {/* Dynamic Authenticated User Header */}
          <div className="flex items-center gap-3.5 sm:gap-5 min-w-0">
            {/* User Avatar with 3D Gold Bevel & Emerald Pulse Ring */}
            <div 
              className="relative w-16 h-16 sm:w-22 sm:h-22 rounded-full overflow-hidden border-2 border-[#C49A43] dark:border-[#D4AF37] shadow-2xl ring-4 ring-[#258263]/25 shrink-0 bg-gradient-to-br from-[#258263] to-[#11221B] flex items-center justify-center text-white font-black text-xl sm:text-2xl transition-transform duration-300 hover:scale-105 cursor-pointer"
              style={{
                transform: `rotateY(${mouseTilt.y * 0.3}deg) rotateX(${mouseTilt.x * 0.3}deg)`,
                boxShadow: theme === 'dark' 
                  ? '0 0 25px rgba(212, 175, 55, 0.4), inset 0 0 15px rgba(37, 130, 99, 0.5)'
                  : '0 10px 20px rgba(37, 130, 99, 0.2)',
              }}
              title={language === 'ar' ? currentUser.nameAr : currentUser.nameEn}
            >
              {!imgError && currentUser.avatarUrl ? (
                <img 
                  src={currentUser.avatarUrl} 
                  alt={language === 'ar' ? currentUser.nameAr : currentUser.nameEn} 
                  className="w-full h-full object-cover"
                  onError={() => setImgError(true)}
                />
              ) : (
                <span>{currentUser.nameAr.split(' ').map(n => n[0]).slice(0, 2).join('')}</span>
              )}
              {/* Online Indicator */}
              <span className="absolute bottom-1 end-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white dark:border-[#0A1612] shadow-md animate-pulse"></span>
            </div>

            {/* Dynamic Name & Roles */}
            <div className="space-y-1 min-w-0 flex-1">
              <h1 className="text-xl sm:text-3xl font-black tracking-tight text-[#25352E] dark:text-white leading-tight break-words">
                <span>{language === 'ar' ? `مرحباً بك، ${currentUser.nameAr}` : `Welcome back, ${currentUser.nameEn}`}</span>
              </h1>
              <div className="space-y-0.5 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#C49A43] dark:text-[#D4AF37] flex items-center gap-1.5 flex-wrap">
                  <ShieldCheck className="w-4 h-4 text-[#258263] dark:text-emerald-400 shrink-0" />
                  <span>{language === 'ar' ? currentUser.titleAr : currentUser.titleEn}</span>
                </p>
                <p className="text-[11px] font-mono font-bold text-[#25352E] dark:text-slate-200 break-words leading-relaxed">
                  {getRoleBadgeText()}
                </p>
                <p className="text-[11px] font-semibold text-[#258263] dark:text-[#2EB086] break-words">
                  {language === 'ar' ? currentUser.departmentAr : currentUser.departmentEn} • FINARCH Enterprise Vault
                </p>
              </div>
            </div>
          </div>

          {/* Primary Action Buttons: Upload New Document & Pending Tasks */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={onUploadClick}
              className="saas-btn relative group overflow-hidden flex items-center gap-3 px-7 py-4 rounded-2xl text-xs sm:text-sm font-bold bg-gradient-to-r from-[#258263] via-[#1F6B52] to-[#2EB086] hover:brightness-110 text-white shadow-2xl shadow-[#258263]/40 border border-[#DDEFE6]/40 cursor-pointer active:scale-95 transition-all duration-300"
            >
              {/* Light Sheen Sweep Effect */}
              <div className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-1000 ease-out pointer-events-none" />

              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-amber-200 border border-white/20 group-hover:rotate-12 transition-transform">
                <Plus className="w-5 h-5" />
              </div>
              <span className="tracking-wide text-sm sm:text-base font-bold">{language === 'ar' ? 'رفع وثيقة جديدة ومعالجتها' : 'Upload & Scan Document'}</span>
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
            </button>

            {pendingDocsCount > 0 && (
              <button
                onClick={onTasksClick}
                className="saas-btn flex items-center gap-2 px-5 py-3.5 rounded-2xl text-xs font-bold border border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-400 hover:bg-rose-500/25 shadow-lg transition-all cursor-pointer"
              >
                <Clock className="w-4 h-4 text-rose-500 animate-spin" style={{ animationDuration: '8s' }} />
                <span>{pendingDocsCount} {language === 'ar' ? 'مهام معلقة للاعتماد' : 'Pending Approvals'}</span>
              </button>
            )}
          </div>

          <p className="text-[11px] text-[#626D65] dark:text-[#A6B7AC] flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>{language === 'ar' ? 'انقر على أي كوكب/عملة في النظام الشمسي المالي لعرض تفاصيل المحفظة والتدقيق' : 'Click any coin planet in the Financial Solar System to inspect metrics'}</span>
          </p>

        </div>

        {/* LEFT / CENTER COLUMN: 3D FINANCIAL SOLAR SYSTEM (Cols 6 to 12) */}
        <div className="lg:col-span-6 relative flex items-center justify-center min-h-[260px] sm:min-h-[350px] py-4 overflow-hidden">
          
          {/* 3D Solar System Container responding to mouse tilt */}
          <div
            className="relative w-full max-w-[320px] sm:max-w-[460px] h-[250px] sm:h-[340px] scale-75 sm:scale-100 flex items-center justify-center preserve-3d transition-transform duration-150 ease-out"
            style={{
              transform: `rotateX(${mouseTilt.x}deg) rotateY(${mouseTilt.y}deg)`,
            }}
          >
            {/* 3D ORBITAL RINGS (Elliptical glowing rings) */}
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
                  borderColor: hoveredCoinId === sat.id ? sat.color : (theme === 'dark' ? 'rgba(212, 175, 55, 0.25)' : 'rgba(177, 138, 53, 0.2)'),
                  borderStyle: 'dashed',
                  borderWidth: hoveredCoinId === sat.id ? '1.5px' : '1px',
                  boxShadow: hoveredCoinId === sat.id ? `0 0 15px ${sat.glowColor}` : 'none',
                }}
              />
            ))}

            {/* CENTRAL SUN: FINARCH MASTER GOLDEN COIN */}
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
              title={language === 'ar' ? masterCoinInfo.titleAr : masterCoinInfo.titleEn}
            >
              {/* Solar Core Radial Glow */}
              <div className="absolute -inset-6 rounded-full bg-gradient-to-tr from-[#D4AF37]/60 via-emerald-500/50 to-amber-300/40 blur-3xl opacity-85 group-hover:opacity-100 transition-opacity animate-pulse" />

              {/* Master Central Sun Coin Body */}
              <div className="relative w-36 h-36 sm:w-40 sm:h-40 rounded-full border-4 border-[#D4AF37] shadow-2xl overflow-hidden flex flex-col items-center justify-center bg-radial from-[#24382D] via-[#101E17] to-[#040806]">
                {/* Serrated Edge */}
                <div className="absolute inset-2 rounded-full border-2 border-dashed border-[#D4AF37]/80 pointer-events-none" />
                
                {/* Central Emblem Image */}
                <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-full overflow-hidden border-2 border-[#D4AF37] shadow-xl bg-black mb-1">
                  <img
                    src="/assets/aistudio/Gemini_Generated_Image_ivtzjfivtzjfivtz_03db5d79.jpg"
                    alt="FINARCH Central Sun Emblem"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <span className="text-[11px] font-black tracking-widest text-[#D4AF37] uppercase font-mono drop-shadow-md">
                  FINARCH
                </span>
                <span className="text-[8px] font-mono text-emerald-400 font-bold tracking-tight">
                  SOVEREIGN SUN
                </span>

                {/* Surface Sheen */}
                <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-transparent via-white/40 to-transparent opacity-70 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>

            {/* REVOLVING PLANET SATELLITE COINS (EGP, USD, EUR, SEC) WITH TRUE Z-ORDERING */}
            {satellites.map((sat) => {
              const pos = planetPositions[sat.id] || { x: 0, y: 0, z: 0, scale: 1, opacity: 1, blur: 'none' };
              const isHovered = hoveredCoinId === sat.id;

              // zIndex logic: if z > 0 (front of sun) -> 30, if z < 0 (behind sun) -> 10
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
                    transform: `translate(-50%, -50%) translate(${pos.x}px, ${pos.y}px) scale(${isHovered ? pos.scale * 1.25 : pos.scale})`,
                    zIndex: isHovered ? 40 : calculatedZIndex,
                    opacity: pos.opacity,
                    filter: pos.blur,
                  }}
                  title={language === 'ar' ? sat.titleAr : sat.titleEn}
                >
                  {/* Planet Glow */}
                  <div
                    className={`absolute -inset-2 rounded-full blur-md transition-opacity ${
                      isHovered ? 'opacity-100 scale-125' : 'opacity-70'
                    }`}
                    style={{ backgroundColor: sat.glowColor }}
                  />

                  {/* Planet Coin Body */}
                  <div
                    className={`relative rounded-full border-2 shadow-2xl flex flex-col items-center justify-center font-mono font-black text-white bg-gradient-to-br ${sat.bgGradient} transition-shadow duration-300`}
                    style={{
                      width: sat.size,
                      height: sat.size,
                      borderColor: isHovered ? '#FFFFFF' : sat.color,
                      boxShadow: isHovered ? `0 0 25px ${sat.glowColor}` : '0 6px 15px rgba(0,0,0,0.5)',
                    }}
                  >
                    <span className="drop-shadow-md text-xs font-bold">{sat.symbol}</span>
                    <div className="absolute inset-1 rounded-full border border-dashed border-white/50 pointer-events-none" />

                    {/* Surface Sheen */}
                    <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/50 to-transparent opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />
                  </div>
                </div>
              );
            })}

          </div>

          {/* Label below Financial Solar System */}
          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 text-center pointer-events-none">
            <span className="text-[11px] font-mono font-black text-[#B18A35] dark:text-[#D4AF37] block tracking-widest uppercase">
              FINARCH FINANCIAL SOLAR SYSTEM
            </span>
            <span className="text-[10px] text-[#626D65] dark:text-[#A6B7AC]">
              {language === 'ar' ? 'نظام كوكبي مالي ثلاثي الأبعاد — انقر أي كوكب للتفاصيل' : '3D Orbit Simulation — Click any satellite coin to inspect'}
            </span>
          </div>

        </div>

      </div>

      {/* GLASSMORPHISM POPUP MODAL ON COIN CLICK */}
      {activeCoinInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in zoom-in-95 duration-200">
          <div className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl space-y-4 relative overflow-hidden ${
            theme === 'dark' 
              ? 'bg-[#0A1612]/95 border-[#24382D] text-[#C5CEC8]' 
              : 'bg-white/95 border-[#DCE3DC] text-[#29352E]'
          }`}>
            {/* Top Glow Bar */}
            <div 
              className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r"
              style={{ backgroundColor: activeCoinInfo.color }}
            />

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
                <span className="text-slate-500 dark:text-slate-400">{language === 'ar' ? 'المؤشر المالي:' : 'Financial Telemetry:'}</span>
                <span className="text-emerald-500 dark:text-emerald-400">{language === 'ar' ? activeCoinInfo.metricAr : activeCoinInfo.metricEn}</span>
              </div>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-500 dark:text-slate-400">{language === 'ar' ? 'حالة التغطية والأمان:' : 'Security Clearance:'}</span>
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
                {language === 'ar' ? 'إغلاق البطاقة' : 'Close Modal'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
