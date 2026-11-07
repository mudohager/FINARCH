/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import { useArchive } from '../../context/ArchiveContext';

export const SpinningCoinsBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useArchive();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const isDark = theme === 'dark';

    // Coins with soft floating motion
    const coins = Array.from({ length: 12 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 25 + 18,
      speedY: (Math.random() - 0.5) * 0.3,
      speedX: (Math.random() - 0.5) * 0.3,
      angle: Math.random() * Math.PI * 2,
      spinSpeed: (Math.random() - 0.5) * 0.015,
      opacity: isDark ? (Math.random() * 0.2 + 0.12) : (Math.random() * 0.08 + 0.04),
    }));

    // Floating subtle particles (financial ambient dust)
    const particles = Array.from({ length: 24 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 1,
      speedY: -Math.random() * 0.25 - 0.05,
      speedX: (Math.random() - 0.5) * 0.15,
      opacity: Math.random() * 0.3 + 0.1,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Draw subtle floating particles
      particles.forEach(p => {
        p.y += p.speedY;
        p.x += p.speedX;
        if (p.y < 0) p.y = height;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = isDark 
          ? `rgba(212, 175, 55, ${p.opacity})` 
          : `rgba(177, 138, 53, ${p.opacity * 0.5})`;
        ctx.fill();
      });

      // 2. Draw 3D rotating coins
      coins.forEach((coin) => {
        coin.x += coin.speedX;
        coin.y += coin.speedY;
        coin.angle += coin.spinSpeed;

        if (coin.x < -60) coin.x = width + 60;
        if (coin.x > width + 60) coin.x = -60;
        if (coin.y < -60) coin.y = height + 60;
        if (coin.y > height + 60) coin.y = -60;

        ctx.save();
        ctx.translate(coin.x, coin.y);
        ctx.rotate(coin.angle);

        // 3D scale effect based on cosine
        const scaleX = Math.cos(coin.angle * 0.5);
        ctx.scale(scaleX, 1);

        // Coin Outer Edge
        ctx.beginPath();
        ctx.arc(0, 0, coin.radius, 0, Math.PI * 2);
        
        const grad = ctx.createRadialGradient(-coin.radius * 0.3, -coin.radius * 0.3, 2, 0, 0, coin.radius);
        if (isDark) {
          grad.addColorStop(0, `rgba(240, 215, 122, ${coin.opacity * 1.2})`);
          grad.addColorStop(0.65, `rgba(212, 175, 55, ${coin.opacity})`);
          grad.addColorStop(1, `rgba(23, 107, 69, ${coin.opacity * 0.8})`);
        } else {
          grad.addColorStop(0, `rgba(241, 232, 213, ${coin.opacity * 1.2})`);
          grad.addColorStop(0.7, `rgba(177, 138, 53, ${coin.opacity})`);
          grad.addColorStop(1, `rgba(52, 131, 94, ${coin.opacity * 0.7})`);
        }
        
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.lineWidth = 1.5;
        ctx.strokeStyle = isDark 
          ? `rgba(212, 175, 55, ${coin.opacity * 1.5})` 
          : `rgba(177, 138, 53, ${coin.opacity * 1.2})`;
        ctx.stroke();

        // Inner rim
        ctx.beginPath();
        ctx.arc(0, 0, coin.radius * 0.76, 0, Math.PI * 2);
        ctx.strokeStyle = isDark 
          ? `rgba(37, 166, 106, ${coin.opacity * 0.8})` 
          : `rgba(23, 107, 69, ${coin.opacity * 0.6})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Center Currency Symbol
        ctx.fillStyle = isDark 
          ? `rgba(212, 175, 55, ${coin.opacity * 1.4})` 
          : `rgba(177, 138, 53, ${coin.opacity * 1.1})`;
        ctx.font = `bold ${Math.max(9, coin.radius * 0.55)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('£', 0, 0);

        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme]);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
    />
  );
};
