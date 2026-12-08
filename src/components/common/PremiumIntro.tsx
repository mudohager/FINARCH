/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  vr: number;
  s: number;
  coin: boolean;
  b: number;
  ph: number;
  sw: number;
  rz: number;
  life: number;
  rest: boolean;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  l: number;
}

interface GalaxyItem {
  u: number;
  a: number;
  h: number;
  k: number;
  r: number;
  s: number;
}

interface Star {
  x: number;
  y: number;
  z: number;
  p: number;
}

export const PremiumIntro: React.FC<{ onEnter: () => void }> = ({ onEnter }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const enterActionsRef = useRef<{ triggerEnter: () => void } | null>(null);
  const onEnterRef = useRef(onEnter);

  useEffect(() => {
    onEnterRef.current = onEnter;
  }, [onEnter]);

  useEffect(() => {
    const C = canvasRef.current;
    const hero = heroRef.current;
    const root = rootRef.current;
    if (!C || !hero || !root) return;

    const X = C.getContext('2d');
    if (!X) return;

    const D = Math.min(window.devicePixelRatio || 1, 2);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W = window.innerWidth;
    let H = window.innerHeight;
    let mx = 0;
    let my = 0;
    let smx = 0;
    let smy = 0;
    let t = 0;
    let dt = 1 / 60;
    let open = 0;
    let op = 0;
    let opening = false;
    let pv = 0;
    let disposed = false;

    const rs = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      C.width = W * D;
      C.height = H * D;
      X.setTransform(D, 0, 0, D, 0, 0);
    };
    window.addEventListener('resize', rs);
    rs();

    const onPointerMove = (e: PointerEvent) => {
      if (W <= 0 || H <= 0) return;
      mx = e.clientX / W - 0.5;
      my = e.clientY / H - 0.5;
    };
    window.addEventListener('pointermove', onPointerMove);

    /* sound */
    let A: AudioContext | null = null;
    let master: GainNode | null = null;
    let started = false;
    let lc = 0;

    const initA = () => {
      if (A || disposed) return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        A = new AudioCtx();
      } catch {
        return;
      }
      master = A.createGain();
      master.gain.value = 0;
      master.connect(A.destination);
      const lp = A.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 900;
      lp.connect(master);

      [110, 164.8, 220, 277.2].forEach((f, i) => {
        if (!A) return;
        const o = A.createOscillator();
        const g = A.createGain();
        o.type = i % 2 ? 'triangle' : 'sine';
        o.frequency.value = f;
        o.detune.value = (i - 1.5) * 6;
        g.gain.value = 0.12;
        o.connect(g);
        g.connect(lp);
        o.start();
      });

      const l = A.createOscillator();
      const lg = A.createGain();
      l.frequency.value = 0.12;
      lg.gain.value = 400;
      l.connect(lg);
      lg.connect(lp.frequency);
      l.start();
    };

    const sc = [220, 246.9, 277.2, 329.6, 370, 440, 554.4, 659.3];
    const noteInterval = window.setInterval(() => {
      if (!A || !master || A.state !== 'running' || disposed) return;
      const o = A.createOscillator();
      const g = A.createGain();
      const n = A.currentTime;
      o.frequency.value = sc[(Math.random() * 8) | 0] * (Math.random() < 0.3 ? 2 : 1);
      o.connect(g);
      g.connect(master);
      g.gain.setValueAtTime(0, n);
      g.gain.linearRampToValueAtTime(0.08, n + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, n + 1.6);
      o.start(n);
      o.stop(n + 1.7);
    }, 520);

    const goAudio = () => {
      initA();
      if (!A || !master || disposed) return;
      A.resume()
        .then(() => {
          if (A && master && A.state === 'running' && !started && !disposed) {
            started = true;
            master.gain.linearRampToValueAtTime(0.7, A.currentTime + 3);
          }
        })
        .catch(() => {});
    };

    const unlockEvents = ['pointerdown', 'keydown', 'touchend', 'click'] as const;
    unlockEvents.forEach((evt) => window.addEventListener(evt, goAudio));
    goAudio();

    const coin = () => {
      if (!A || !master || A.state !== 'running' || disposed) return;
      const n = A.currentTime;
      if (n - lc < 0.06) return;
      lc = n;
      [1568, 2093].forEach((f, i) => {
        if (!A || !master) return;
        const o = A.createOscillator();
        const g = A.createGain();
        const s = n + i * 0.07;
        o.type = 'square';
        o.frequency.value = f;
        o.connect(g);
        g.connect(master);
        g.gain.setValueAtTime(0.05, s);
        g.gain.exponentialRampToValueAtTime(0.0001, s + 0.25);
        o.start(s);
        o.stop(s + 0.3);
      });
    };

    const thump = () => {
      if (!A || !master || A.state !== 'running' || disposed) return;
      const n = A.currentTime;
      const o = A.createOscillator();
      const g = A.createGain();
      o.frequency.setValueAtTime(110, n);
      o.frequency.exponentialRampToValueAtTime(34, n + 0.7);
      o.connect(g);
      g.connect(master);
      g.gain.setValueAtTime(0.7, n);
      g.gain.exponentialRampToValueAtTime(0.0001, n + 0.8);
      o.start(n);
      o.stop(n + 0.9);
    };

    /* money + sparks (time-based so it feels the same on any screen) */
    const P: Particle[] = [];
    const S: Spark[] = [];
    const WV: number[] = [];

    const spawn = (x: number, y: number, vx: number, vy: number, c: boolean) => {
      P.push({
        x,
        y,
        vx,
        vy,
        r: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.09,
        s: 0.6 + Math.random() * 0.7,
        coin: c,
        b: 0,
        ph: Math.random() * 6.28,
        sw: 0.4 + Math.random() * 0.9,
        rz: 0,
        life: 1,
        rest: false,
      });
    };

    const drawP = () => {
      if (W <= 0 || H <= 0) return;
      const k = dt * 60;
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i];
        if (p.rest) {
          p.life -= 0.012 * k;
          if (p.life <= 0) {
            P.splice(i, 1);
            continue;
          }
        } else if (p.coin) {
          p.vy += 0.16 * k;
          p.x += p.vx * k;
          p.y += p.vy * k;
          p.r += p.vr * 2.2 * k;
          if (p.y > H - 14) {
            p.y = H - 14;
            if (p.b < 3) {
              p.vy *= -0.45;
              p.vx *= 0.7;
              p.b++;
              if (p.b === 1 && Math.random() < 0.25) coin();
            } else {
              p.rest = true;
            }
          }
        } else {
          p.vy = Math.min(p.vy + 0.07 * k, 2.6);
          p.vx *= Math.pow(0.985, k);
          p.ph += 0.045 * k;
          p.x += (p.vx + Math.sin(p.ph) * p.sw) * k;
          p.y += p.vy * k;
          p.r += p.vr * k;
          p.rz = Math.sin(p.ph) * 0.5;
          if (p.y > H - 10) {
            p.y = H - 10;
            p.rest = true;
            p.r = 0;
            p.rz = p.vx * 0.3;
          }
        }

        if (p.y > H + 40 || (P.length > 420 && i < 20)) {
          P.splice(i, 1);
          continue;
        }

        X.save();
        X.globalAlpha = p.rest ? Math.max(0, p.life) : 1;
        X.translate(p.x, p.y);
        if (p.coin) {
          const f = Math.abs(Math.cos(p.r));
          const rr = 9 * p.s;
          X.scale(f * 0.85 + 0.15, 1);
          const cg = X.createRadialGradient(-rr * 0.3, -rr * 0.3, 1, 0, 0, rr);
          cg.addColorStop(0, '#fff3b0');
          cg.addColorStop(0.6, '#ffd45c');
          cg.addColorStop(1, '#c58a10');
          X.fillStyle = cg;
          X.strokeStyle = '#8f6410';
          X.lineWidth = 1.8;
          X.beginPath();
          X.arc(0, 0, rr, 0, 7);
          X.fill();
          X.stroke();
          X.strokeStyle = 'rgba(143,100,16,.55)';
          X.lineWidth = 1;
          X.beginPath();
          X.arc(0, 0, rr * 0.68, 0, 7);
          X.stroke();
          X.fillStyle = '#8f6410';
          X.font = 'bold ' + ((10 * p.s) | 0) + 'px sans-serif';
          X.textAlign = 'center';
          X.fillText('$', 0, 3.5 * p.s);
        } else {
          const f = Math.abs(Math.cos(p.r));
          const sh = 0.5 + 0.5 * f;
          const w = 46 * p.s;
          const h = 22 * p.s;
          X.rotate(p.rz);
          X.scale(1, Math.max(0.12, f));
          X.fillStyle = `rgb(${(38 * sh + 10) | 0},${(176 * sh + 20) | 0},${(104 * sh + 10) | 0})`;
          X.beginPath();
          if (X.roundRect) X.roundRect(-w / 2, -h / 2, w, h, 2);
          else X.rect(-w / 2, -h / 2, w, h);
          X.fill();
          X.strokeStyle = `rgba(255,236,150,${0.5 + 0.4 * f})`;
          X.lineWidth = 1.3;
          X.strokeRect(-w / 2 + 2.5, -h / 2 + 2.5, w - 5, h - 5);
          X.beginPath();
          X.ellipse(0, 0, h * 0.3, h * 0.34, 0, 0, 7);
          X.stroke();
          X.fillStyle = 'rgba(255,236,150,.9)';
          X.font = 'bold ' + ((9 * p.s) | 0) + 'px sans-serif';
          X.textAlign = 'center';
          X.fillText('$', 0, 3 * p.s);
          X.fillRect(-w / 2 + 5, -1, 6 * p.s, 2);
          X.fillRect(w / 2 - 5 - 6 * p.s, -1, 6 * p.s, 2);
        }
        X.restore();
      }

      X.globalCompositeOperation = 'lighter';
      for (let i = S.length - 1; i >= 0; i--) {
        const s = S[i];
        s.x += s.vx * k;
        s.y += s.vy * k;
        s.l -= 0.02 * k;
        if (s.l <= 0) {
          S.splice(i, 1);
          continue;
        }
        X.fillStyle = `rgba(255,215,100,${s.l})`;
        X.beginPath();
        X.arc(s.x, s.y, Math.max(0.1, 2.4 * s.l + 0.5), 0, 7);
        X.fill();
      }
      X.globalCompositeOperation = 'source-over';
    };

    /* vault */
    const vault = () => {
      const cx = W / 2;
      const cy = H * 0.37;
      const R = Math.min(W * 0.34, H * 0.25);
      if (W <= 0 || H <= 0 || R <= 0) return;
      pv = open;

      op += ((opening ? 1 : 0) - op) * (1 - Math.exp(-dt * 2.4));
      if (Math.abs((opening ? 1 : 0) - op) < 0.0005) op = opening ? 1 : 0;
      open = op * op * (3 - 2 * op);

      if (opening && pv < 0.5 && open >= 0.5) {
        WV.push(R, R * 0.6);
        root.classList.add('is-open');
      }
      if (!opening && open < 0.5) {
        root.classList.remove('is-open');
      }

      let g = X.createRadialGradient(cx, cy, 0, cx, cy, R * 2);
      g.addColorStop(0, `rgba(255,214,90,${0.2 + open * 0.65})`);
      g.addColorStop(1, 'rgba(255,214,90,0)');
      X.fillStyle = g;
      X.fillRect(0, 0, W, H);

      X.lineWidth = R * 0.18;
      X.strokeStyle = '#0f3d2e';
      X.beginPath();
      X.arc(cx, cy, R * 1.1, 0, 7);
      X.stroke();

      X.lineWidth = 3;
      X.strokeStyle = '#f0c24b';
      X.beginPath();
      X.arc(cx, cy, R * 1.21, 0, 7);
      X.stroke();

      X.strokeStyle = 'rgba(59,230,168,.75)';
      X.lineWidth = 2;
      X.beginPath();
      X.arc(cx, cy, R * 1.3, t * 0.6, t * 0.6 + 4);
      X.stroke();

      X.fillStyle = '#f0c24b';
      for (const dy of [-0.55, 0.55]) {
        X.fillRect(cx - R * 1.28, cy + dy * R - R * 0.09, R * 0.2, R * 0.18);
      }

      X.fillStyle = '#0a1a14';
      X.beginPath();
      X.arc(cx, cy, R, 0, 7);
      X.fill();

      if (open > 0.02) {
        X.save();
        X.globalAlpha = Math.min(1, open * 3);
        X.beginPath();
        X.arc(cx, cy, R * 0.97, 0, 7);
        X.clip();

        const K = 1.38;
        const sc = (d: number) => 1 / (1 + K * d);
        const B = 0.42;

        const q = (p: number[][], f: string | CanvasGradient) => {
          X.fillStyle = f;
          X.beginPath();
          X.moveTo(p[0][0], p[0][1]);
          for (let i = 1; i < 4; i++) X.lineTo(p[i][0], p[i][1]);
          X.closePath();
          X.fill();
        };

        const bar = (bx: number, by: number, bw: number, bh: number) => {
          const g2 = X.createLinearGradient(bx, by, bx, by + bh);
          g2.addColorStop(0, '#fff2b0');
          g2.addColorStop(0.5, '#e8b52c');
          g2.addColorStop(1, '#9a6a0c');
          X.fillStyle = g2;
          X.beginPath();
          X.moveTo(bx + bw * 0.1, by);
          X.lineTo(bx + bw * 0.9, by);
          X.lineTo(bx + bw, by + bh);
          X.lineTo(bx, by + bh);
          X.closePath();
          X.fill();
          X.fillStyle = 'rgba(255,255,255,.55)';
          X.fillRect(bx + bw * 0.18, by + bh * 0.12, bw * 0.35, bh * 0.12);
        };

        let gg: CanvasGradient = X.createRadialGradient(cx, cy, 0, cx, cy, R * 0.6);
        gg.addColorStop(0, '#c99a2c');
        gg.addColorStop(1, '#2d4a3c');
        q(
          [
            [cx - R * B, cy - R * B],
            [cx + R * B, cy - R * B],
            [cx + R * B, cy + R * B],
            [cx - R * B, cy + R * B],
          ],
          gg
        );

        gg = X.createLinearGradient(0, cy - R, 0, cy - R * B);
        gg.addColorStop(0, '#061210');
        gg.addColorStop(1, '#25443a');
        q(
          [
            [cx - R, cy - R],
            [cx + R, cy - R],
            [cx + R * B, cy - R * B],
            [cx - R * B, cy - R * B],
          ],
          gg
        );

        gg = X.createLinearGradient(0, cy + R * B, 0, cy + R);
        gg.addColorStop(0, '#6b571f');
        gg.addColorStop(1, '#14261f');
        q(
          [
            [cx - R, cy + R],
            [cx + R, cy + R],
            [cx + R * B, cy + R * B],
            [cx - R * B, cy + R * B],
          ],
          gg
        );

        for (const sd of [-1, 1]) {
          q(
            [
              [cx + sd * R, cy - R],
              [cx + sd * R * B, cy - R * B],
              [cx + sd * R * B, cy + R * B],
              [cx + sd * R, cy + R],
            ],
            '#14302a'
          );
          for (let j = 0; j < 6; j++) {
            const s0 = sc(j / 6 + 0.012);
            const s1 = sc((j + 1) / 6 - 0.012);
            const lit = 1 - j / 8;
            for (let r = 0; r < 6; r++) {
              const ya = -0.9 + r * 0.3;
              const yb = ya + 0.26;
              const gold = (j + r) % 3 === 0;
              const p = [
                [cx + sd * R * s0, cy + ya * R * s0],
                [cx + sd * R * s1, cy + ya * R * s1],
                [cx + sd * R * s1, cy + yb * R * s1],
                [cx + sd * R * s0, cy + yb * R * s0],
              ];
              q(
                p,
                gold
                  ? `hsl(42,50%,${16 + lit * 22}%)`
                  : `hsl(155,22%,${13 + lit * 20}%)`
              );
              X.fillStyle = `rgba(255,230,150,${0.4 + lit * 0.5})`;
              X.beginPath();
              X.arc(
                (p[0][0] + p[1][0]) / 2,
                (p[0][1] + p[2][1]) / 2,
                Math.max(1, R * 0.014 * s0),
                0,
                7
              );
              X.fill();
            }
          }
        }

        X.strokeStyle = 'rgba(240,194,75,.45)';
        X.lineWidth = 2;
        X.strokeRect(cx - R * B, cy - R * B, R * B * 2, R * B * 2);

        X.fillStyle = '#8a6a1c';
        for (const by of [cy - R * 0.06, cy + R * 0.22]) {
          X.fillRect(cx - R * B, by, R * B * 2, R * 0.016);
          const bw = R * 0.15;
          const bh = R * 0.065;
          for (let i = 0; i < 5; i++) bar(cx + (i - 2) * (bw + 3) - bw / 2, by - bh, bw, bh);
          for (let i = 0; i < 4; i++) bar(cx + (i - 1.5) * (bw + 3) - bw / 2, by - bh * 2 - 2, bw, bh);
        }

        for (let r = 0; r < 4; r++) {
          for (let i = 0; i < 5 - r; i++) {
            bar(
              cx + (i - (4 - r) / 2) * (R * 0.3 + 4) - R * 0.15,
              cy + R * 0.74 - r * (R * 0.13 + 3),
              R * 0.3,
              R * 0.13
            );
          }
        }

        X.globalCompositeOperation = 'lighter';
        gg = X.createRadialGradient(cx, cy - R * 0.35, 0, cx, cy - R * 0.35, R * 0.9);
        gg.addColorStop(0, 'rgba(255,230,150,.55)');
        gg.addColorStop(1, 'rgba(255,230,150,0)');
        X.fillStyle = gg;
        X.fillRect(cx - R, cy - R, R * 2, R * 2);

        for (let i = 0; i < 5; i++) {
          const a = t * 1.2 + i * 1.3;
          const sx = cx + Math.cos(a) * R * 0.4;
          const sy = cy + R * 0.1 + Math.sin(a * 1.7) * R * 0.3;
          const z = R * 0.04 * (1 + Math.sin(a * 3));
          X.fillStyle = 'rgba(255,255,220,.8)';
          X.fillRect(sx - z, sy - 1, z * 2, 2);
          X.fillRect(sx - 1, sy - z, 2, z * 2);
        }

        X.globalCompositeOperation = 'source-over';
        gg = X.createRadialGradient(cx, cy, R * 0.45, cx, cy, R);
        gg.addColorStop(0, 'rgba(0,0,0,0)');
        gg.addColorStop(1, 'rgba(0,0,0,.6)');
        X.fillStyle = gg;
        X.fillRect(cx - R, cy - R, R * 2, R * 2);
        X.restore();
      }

      /* door */
      X.save();
      X.translate(cx - R, cy);
      X.scale(Math.max(0.04, 1 - open * 0.95), 1);
      X.translate(R, 0);

      X.fillStyle = '#0b2c26';
      X.strokeStyle = '#f0c24b';
      X.lineWidth = 2;
      X.beginPath();
      X.arc(R * 0.07, 0, R, 0, 7);
      X.fill();
      X.stroke();

      g = X.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.05, 0, 0, R);
      g.addColorStop(0, '#c9eedc');
      g.addColorStop(0.45, '#3f9276');
      g.addColorStop(1, '#12423a');
      X.fillStyle = g;
      X.beginPath();
      X.arc(0, 0, R, 0, 7);
      X.fill();

      X.strokeStyle = 'rgba(4,36,26,.45)';
      X.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const a = i * 0.7854;
        X.beginPath();
        X.moveTo(Math.cos(a) * R * 0.3, Math.sin(a) * R * 0.3);
        X.lineTo(Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9);
        X.stroke();
      }

      X.strokeStyle = '#f0c24b';
      X.lineWidth = 6;
      X.beginPath();
      X.arc(0, 0, R * 0.93, 0, 7);
      X.stroke();
      X.lineWidth = 2;
      X.beginPath();
      X.arc(0, 0, R * 0.74, 0, 7);
      X.stroke();

      X.fillStyle = '#eef6ff';
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * 6.283;
        X.beginPath();
        X.arc(Math.cos(a) * R * 0.84, Math.sin(a) * R * 0.84, R * 0.027, 0, 7);
        X.fill();
      }

      X.save();
      X.rotate(t * 0.18 * (1 - open) + smx * 3);
      X.strokeStyle = 'rgba(255,240,180,.9)';
      X.lineWidth = 1.5;
      for (let i = 0; i < 60; i++) {
        X.rotate(0.10472);
        X.beginPath();
        X.moveTo(R * 0.5, 0);
        X.lineTo(R * (i % 5 ? 0.54 : 0.58), 0);
        X.stroke();
      }
      X.strokeStyle = '#f0c24b';
      X.lineWidth = R * 0.055;
      X.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        X.rotate(1.5708);
        X.beginPath();
        X.moveTo(R * 0.2, 0);
        X.lineTo(R * 0.46, 0);
        X.stroke();
        X.beginPath();
        X.arc(R * 0.46, 0, R * 0.06, 0, 7);
        X.stroke();
      }
      X.restore();

      X.fillStyle = '#f0c24b';
      X.beginPath();
      X.arc(0, 0, R * 0.2, 0, 7);
      X.fill();
      X.restore();

      X.fillStyle = '#f0c24b';
      const bl = R * 0.16 * (1 - open);
      if (bl > 1) {
        for (let i = 0; i < 4; i++) {
          X.save();
          X.translate(cx, cy);
          X.rotate(i * 1.5708 + 0.785);
          X.fillRect(R * 0.97 - bl * 0.2, -R * 0.04, bl, R * 0.08);
          X.restore();
        }
      }

      for (let i = WV.length - 1; i >= 0; i--) {
        WV[i] += 420 * dt;
        const a = 1 - (WV[i] - R * 0.5) / (R * 4);
        if (!Number.isFinite(WV[i]) || WV[i] <= 0 || a <= 0) {
          WV.splice(i, 1);
          continue;
        }
        X.strokeStyle = `rgba(255,224,130,${a * 0.8})`;
        X.lineWidth = 3;
        X.beginPath();
        X.arc(cx, cy, Math.max(0.1, WV[i]), 0, 7);
        X.stroke();
      }

      if (open > 0.5) {
        X.globalAlpha = 1;
        const spawnScale = reducedMotion ? 0.35 : 1;
        const n = Math.max(1, Math.round(3 * dt * 60 * open * spawnScale));
        for (let i = 0; i < n; i++) {
          const c = Math.random() < 0.35;
          spawn(
            cx + (Math.random() - 0.5) * R * 0.8,
            cy + R * 0.8,
            (Math.random() - 0.5) * (c ? 3.2 : 2.2),
            -(c ? 0.4 : 0.2) - Math.random() * (c ? 1.4 : 0.8),
            c
          );
        }
        if (Math.random() < dt * 120 * spawnScale) {
          S.push({
            x: cx + (Math.random() - 0.5) * R,
            y: cy,
            vx: (Math.random() - 0.5) * 2.4,
            vy: -2 - Math.random() * 5,
            l: 1,
          });
        }
        const gb = X.createLinearGradient(0, H - 90, 0, H);
        gb.addColorStop(0, 'rgba(255,210,90,0)');
        gb.addColorStop(1, `rgba(255,210,90,${0.35 * open})`);
        X.fillStyle = gb;
        X.fillRect(0, H - 90, W, 90);
      }

      hero.style.opacity = String(Math.max(0, 1 - open * 1.3));
    };

    /* galaxy */
    const G: GalaxyItem[] = [];
    for (let i = 0; i < 320; i++) {
      const u = 1.7 + Math.pow(Math.random(), 1.4) * 4.2;
      G.push({
        u,
        a: (i % 3) * 2.094 + u * 0.9 + (Math.random() - 0.5) * 0.7,
        h: (Math.random() - 0.5) * 0.55,
        k: Math.random() < 0.62 ? 0 : 1,
        r: Math.random() * 6,
        s: 0.7 + Math.random() * 0.6,
      });
    }
    const ST: Star[] = [];
    for (let i = 0; i < 170; i++) {
      ST.push({
        x: Math.random(),
        y: Math.random(),
        z: Math.random(),
        p: Math.random() * 6,
      });
    }

    let tt = 0;
    let boost = 0;
    let bs = 0;

    const galaxy = () => {
      boost *= Math.exp(-dt * 1.2);
      bs += (boost - bs) * (1 - Math.exp(-dt * 5));
      tt += dt * (reducedMotion ? 0.2 : 1 + bs);

      const cx = W / 2;
      const cy = H * 0.37;
      const R = Math.min(W * 0.34, H * 0.25);
      if (W <= 0 || H <= 0 || R <= 0) return;
      const ya = smx * 1.5;
      const p = 0.42 + smy * 0.35;
      const cY = Math.cos(ya);
      const sY = Math.sin(ya);
      const cP = Math.cos(p);
      const sP = Math.sin(p);

      for (const s of ST) {
        const a = 0.25 + 0.75 * Math.abs(Math.sin(t * 1.2 + s.p));
        X.fillStyle =
          s.p > 3 ? `rgba(255,227,138,${a})` : `rgba(200,255,230,${a})`;
        const z = 1 + s.z * 1.6;
        X.fillRect(s.x * W - smx * 70 * s.z, s.y * H - smy * 50 * s.z, z, z);
      }

      X.save();
      X.translate(cx, cy);
      X.scale(1, 0.45);
      const g = X.createRadialGradient(0, 0, R, 0, 0, R * 6);
      g.addColorStop(0, 'rgba(34,197,139,.28)');
      g.addColorStop(0.5, 'rgba(240,194,75,.08)');
      g.addColorStop(1, 'rgba(34,197,139,0)');
      X.fillStyle = g;
      X.fillRect(-R * 6, -R * 6, R * 12, R * 12);
      X.restore();

      const L: Array<[number, number, number, number, GalaxyItem]> = [];
      for (const q of G) {
        const rho = q.u * R;
        const an = q.a + (tt * 0.4) / Math.pow(q.u, 1.1);
        const x = rho * Math.cos(an);
        const z0 = rho * Math.sin(an);
        const y0 = q.h * R * (0.9 / q.u + 0.25);
        const x1 = x * cY + z0 * sY;
        const z1 = -x * sY + z0 * cY;
        const zc = z1 * cP - y0 * sP;
        const f = 1600 / (1600 - zc);
        L.push([zc, cx + x1 * f, cy + (y0 * cP + z1 * sP) * f, f, q]);
      }
      L.sort((a, b) => a[0] - b[0]);

      for (const [, x, y, f, q] of L) {
        if (x < -60 || x > W + 60 || y < -60 || y > H + 60) continue;
        const w = 30 * q.s * f * (R / 200);
        const h = w * 0.48;
        const sp = q.r + tt * 0.8;
        X.save();
        X.globalAlpha = Math.min(1, 0.22 + f * 0.5);
        X.translate(x, y);
        X.rotate(q.r + tt * 0.3);
        if (q.k) {
          X.scale(Math.abs(Math.cos(sp)) * 0.8 + 0.2, 1);
          X.fillStyle = '#ffd45c';
          X.strokeStyle = '#a97b10';
          X.lineWidth = 1.5;
          X.beginPath();
          X.arc(0, 0, Math.max(0.1, w * 0.3), 0, 7);
          X.fill();
          X.stroke();
        } else {
          X.scale(1, Math.abs(Math.cos(sp)) * 0.7 + 0.3);
          X.fillStyle = '#2fb577';
          X.fillRect(-w / 2, -h / 2, w, h);
          X.strokeStyle = '#ffe38a';
          X.lineWidth = 1.2;
          X.strokeRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4);
        }
        X.restore();
      }
    };

    const onWindowPointerDown = () => {
      boost = Math.min(boost + 1.4, 2.4);
    };
    window.addEventListener('pointerdown', onWindowPointerDown);

    /* loop */
    let last = performance.now();
    let rafId = 0;

    const loop = (now: number) => {
      if (disposed) return;
      const rawDt = (now - last) / 1000;
      dt = Number.isFinite(rawDt) && rawDt > 0 ? Math.min(0.05, rawDt) : 0.016;
      last = now;
      t += dt;
      const m = 1 - Math.exp(-dt * 5);
      smx += (mx - smx) * m;
      smy += (my - smy) * m;
      X.clearRect(0, 0, W, H);
      galaxy();
      vault();
      drawP();
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    const openTimer = window.setTimeout(() => {
      if (disposed) return;
      opening = true;
      thump();
    }, 1800);

    const onCanvasPointerDown = (e: PointerEvent) => {
      if (e.clientY < H * 0.5 || !opening) {
        opening = !opening;
        thump();
      } else {
        for (let i = 0; i < 30; i++) {
          spawn(
            e.clientX,
            e.clientY,
            (Math.random() - 0.5) * 8,
            -Math.random() * 7,
            Math.random() < 0.7
          );
        }
        coin();
      }
    };
    C.addEventListener('pointerdown', onCanvasPointerDown);

    enterActionsRef.current = {
      triggerEnter: () => {
        if (!disposed) {
          onEnterRef.current();
        }
      },
    };

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearInterval(noteInterval);
      window.clearTimeout(openTimer);
      window.removeEventListener('resize', rs);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onWindowPointerDown);
      C.removeEventListener('pointerdown', onCanvasPointerDown);
      unlockEvents.forEach((evt) => window.removeEventListener(evt, goAudio));
      if (A) {
        A.close().catch(() => {});
        A = null;
      }
    };
  }, []);

  return (
    <div ref={rootRef} dir="ltr" className="finarch-vault-root">
      <canvas ref={canvasRef} className="fixed inset-0 h-full w-full cursor-pointer" />
      <div ref={heroRef} className="finarch-vault-hero">
        <div className="finarch-vault-hero-circle">
          <img
            src="/assets/aistudio/Gemini_Generated_Image_ivtzjfivtzjfivtz_03db5d79.jpg"
            alt="FINARCH INVESTMENTS"
            className="finarch-vault-hero-img"
          />
        </div>
      </div>
      <div className="finarch-vault-txt">
        <h1 className="finarch-vault-title">
          FINARCH<span className="finarch-vault-sub">INVESTMENTS</span>
        </h1>
        <button
          type="button"
          className="finarch-vault-btn"
          onClick={() => enterActionsRef.current?.triggerEnter()}
        >
          ENTER EXPERIENCE
        </button>
      </div>
    </div>
  );
};
