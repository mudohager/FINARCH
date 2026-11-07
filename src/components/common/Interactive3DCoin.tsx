/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';

interface Interactive3DCoinProps {
  size?: number;
  className?: string;
  theme?: 'dark' | 'light';
}

export const Interactive3DCoin: React.FC<Interactive3DCoinProps> = ({
  size = 190,
  className = '',
  theme = 'dark',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [rotation, setRotation] = useState({ x: 12, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [sheenPosition, setSheenPosition] = useState(0);

  // Smooth continuous 3D rotation + dynamic light sheen
  useEffect(() => {
    let animId: number;
    let angle = 0;

    const animate = () => {
      angle += isHovered ? 0.4 : 0.8;
      const currentY = angle % 360;
      setRotation({
        x: 12 + Math.sin(angle * 0.02) * 8,
        y: currentY,
      });
      setSheenPosition(Math.sin((currentY * Math.PI) / 180) * 70);
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [isHovered]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const tiltX = -(y / (rect.height / 2)) * 22;
    const tiltY = (x / (rect.width / 2)) * 22;
    setRotation({ x: tiltX, y: tiltY });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotation({ x: 12, y: 0 });
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative inline-flex items-center justify-center cursor-pointer select-none perspective-1000 ${className}`}
      style={{ width: size + 80, height: size + 80 }}
      title="FINARCH 4D Cinematic Sovereign Vault"
    >
      {/* Cinematic Golden Ambient Glow & Particles */}
      <div 
        className={`absolute inset-4 rounded-full blur-3xl transition-all duration-700 pointer-events-none animate-pulse ${
          theme === 'dark' 
            ? 'bg-gradient-to-tr from-[#176B45]/60 via-[#D4AF37]/50 to-[#25A66A]/45 opacity-90'
            : 'bg-gradient-to-tr from-[#34835E]/35 via-[#B18A35]/40 to-[#176B45]/30 opacity-80'
        }`}
      />

      {/* Realistic 3D Floating Sovereign Mini-Coins with Thickness & Currency Engravings */}
      {/* Mini Coin 1: USD */}
      <div 
        className="absolute -top-6 -left-8 w-14 h-14 rounded-full preserve-3d animate-bounce shadow-2xl flex items-center justify-center border-2 border-amber-400 font-mono font-black text-xs text-amber-200 bg-gradient-to-br from-amber-300 via-yellow-600 to-amber-900"
        style={{ animationDuration: '4.2s', transform: 'rotateX(25deg) rotateY(35deg) translateZ(30px)' }}
        title="USD Sovereign Reserve"
      >
        <span className="drop-shadow-md text-[11px]">USD</span>
        <div className="absolute inset-1 rounded-full border border-dashed border-amber-200/60 pointer-events-none" />
      </div>

      {/* Mini Coin 2: EUR */}
      <div 
        className="absolute -bottom-4 -right-6 w-16 h-16 rounded-full preserve-3d animate-bounce shadow-2xl flex items-center justify-center border-2 border-emerald-400 font-mono font-black text-xs text-emerald-100 bg-gradient-to-br from-emerald-400 via-[#176B45] to-[#0A291A]"
        style={{ animationDuration: '5.8s', animationDelay: '1s', transform: 'rotateX(-20deg) rotateY(-45deg) translateZ(40px)' }}
        title="EUR Sovereign Reserve"
      >
        <span className="drop-shadow-md text-[11px]">EUR</span>
        <div className="absolute inset-1 rounded-full border border-dashed border-emerald-200/60 pointer-events-none" />
      </div>

      {/* Mini Coin 3: EGP */}
      <div 
        className="absolute top-1/3 -right-10 w-12 h-12 rounded-full preserve-3d animate-pulse shadow-xl flex items-center justify-center border-2 border-[#D4AF37] font-mono font-black text-[10px] text-amber-100 bg-gradient-to-br from-amber-200 via-amber-600 to-amber-950"
        style={{ animationDuration: '3.5s', transform: 'rotateX(45deg) rotateY(15deg) translateZ(25px)' }}
        title="EGP Sovereign Reserve"
      >
        <span className="drop-shadow-md">EGP</span>
        <div className="absolute inset-1 rounded-full border border-dashed border-amber-100/50 pointer-events-none" />
      </div>

      {/* Main 3D Rotating Sovereign Coin Container */}
      <div
        className="relative preserve-3d transition-transform duration-75"
        style={{
          width: size,
          height: size,
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
        }}
      >
        {/* Front Face: FINARCH Official Emblem & Sovereign Gold Texture */}
        <div
          className="absolute inset-0 rounded-full border-4 shadow-2xl flex flex-col items-center justify-center overflow-hidden preserve-3d"
          style={{
            transform: 'translateZ(18px)',
            borderColor: theme === 'dark' ? '#D4AF37' : '#B18A35',
            background: theme === 'dark' 
              ? 'radial-gradient(circle at 35% 35%, #24382D 0%, #101E17 55%, #060A08 100%)'
              : 'radial-gradient(circle at 35% 35%, #FFFFFF 0%, #F8F2E4 50%, #E2D3B8 100%)',
            boxShadow: theme === 'dark'
              ? '0 0 50px rgba(212, 175, 55, 0.65), inset 0 0 35px rgba(212, 175, 55, 0.5)'
              : '0 20px 40px rgba(23, 107, 69, 0.3), inset 0 0 25px rgba(177, 138, 53, 0.4)',
          }}
        >
          {/* Inner Golden Engraved Dashed Ring */}
          <div className="absolute inset-3 rounded-full border-2 border-dashed border-[#B18A35]/80 pointer-events-none" />

          {/* Central Crest & Logo */}
          <div className="relative z-10 flex flex-col items-center justify-center p-2">
            <div className="w-22 h-22 rounded-full overflow-hidden border-2 border-[#D4AF37] shadow-2xl mb-1 bg-[#060A08]">
              <img 
                src="/assets/aistudio/Gemini_Generated_Image_ivtzjfivtzjfivtz_03db5d79.jpg" 
                alt="FINARCH 3D Crest" 
                className="w-full h-full object-cover"
              />
            </div>
            <span className={`text-xs font-black tracking-widest uppercase font-mono drop-shadow-md ${
              theme === 'dark' ? 'text-[#D4AF37]' : 'text-[#B18A35]'
            }`}>
              FINARCH
            </span>
            <span className="text-[9px] font-mono text-emerald-400 font-bold tracking-tight">
              SOVEREIGN 2025
            </span>
          </div>

          {/* Realistic Light Sweep Sheen */}
          <div 
            className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-transparent via-white/50 to-transparent opacity-90"
            style={{
              transform: `translateX(${sheenPosition}px)`,
            }}
          />
        </div>

        {/* 3D Thickness Rings for realistic coin edge depth & serration */}
        {[-16, -12, -8, -4, 0, 4, 8, 12, 16].map((offsetZ) => (
          <div
            key={offsetZ}
            className="absolute inset-0 rounded-full border pointer-events-none"
            style={{
              transform: `translateZ(${offsetZ}px)`,
              borderColor: theme === 'dark' ? 'rgba(212, 175, 55, 0.7)' : 'rgba(177, 138, 53, 0.7)',
              background: 'transparent',
            }}
          />
        ))}

        {/* Back Face: Egyptian Sovereign Currency & Investment Entity */}
        <div
          className="absolute inset-0 rounded-full border-4 shadow-2xl flex flex-col items-center justify-center overflow-hidden preserve-3d"
          style={{
            transform: 'rotateY(180deg) translateZ(18px)',
            borderColor: theme === 'dark' ? '#D4AF37' : '#B18A35',
            background: theme === 'dark' 
              ? 'radial-gradient(circle at 35% 35%, #176B45 0%, #0E291B 55%, #060A08 100%)'
              : 'radial-gradient(circle at 35% 35%, #F8F2E4 0%, #D4AF37 60%, #B18A35 100%)',
            boxShadow: 'inset 0 0 40px rgba(0, 0, 0, 0.65)',
          }}
        >
          <div className="absolute inset-3 rounded-full border-2 border-dashed border-white/60 pointer-events-none" />
          <div className="text-center text-white relative z-10 px-2">
            <span className="text-3xl font-black font-mono block text-[#FFF] drop-shadow-lg">
              EGP
            </span>
            <span className="text-[10px] font-bold tracking-wider block text-amber-200 mt-1">
              OFOK INVESTMENTS
            </span>
            <span className="text-[9px] font-mono text-emerald-300 block mt-0.5">
              SECURE ARCHIVE • CAIRO
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
