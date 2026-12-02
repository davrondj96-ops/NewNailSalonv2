import React, { useEffect, useRef } from 'react';

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  drift: number;
  phase: number;
  crystal: boolean;
  vx: number;
}

/**
 * Снегопад на canvas поверх страницы (не мешает кликам). Снежинки инеевого цвета —
 * видны и на светлом фоне; мягко разлетаются от курсора. Пауза в фоновой вкладке,
 * при «уменьшении движения» не показывается.
 */
export const Snowfall: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    const mouse = { x: -9999, y: -9999 };
    let frame = 0;
    let last = performance.now();

    const make = (top = false): Flake => {
      const crystal = Math.random() < 0.18;
      return {
        x: Math.random() * w,
        y: top ? -10 - Math.random() * h * 0.3 : Math.random() * h,
        r: crystal ? 4 + Math.random() * 3 : 1.2 + Math.random() * 2.6,
        vy: 18 + Math.random() * 32,
        drift: 10 + Math.random() * 20,
        phase: Math.random() * Math.PI * 2,
        crystal,
        vx: 0,
      };
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(70, Math.max(26, (w * h) / 26000)));
      flakes = Array.from({ length: count }, () => make());
    };

    const fill = dark ? 'rgba(255,255,255,0.85)' : 'rgba(150,172,196,0.75)';
    const crystalStroke = dark ? 'rgba(255,255,255,0.8)' : 'rgba(140,165,192,0.85)';

    const drawCrystal = (f: Flake, t: number) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(t * 0.0004 + f.phase);
      ctx.strokeStyle = crystalStroke;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const ex = Math.cos(a) * f.r;
        const ey = Math.sin(a) * f.r;
        ctx.moveTo(0, 0);
        ctx.lineTo(ex, ey);
        // маленькие веточки
        ctx.moveTo(ex * 0.55, ey * 0.55);
        ctx.lineTo(ex * 0.55 + Math.cos(a + 0.8) * f.r * 0.3, ey * 0.55 + Math.sin(a + 0.8) * f.r * 0.3);
        ctx.moveTo(ex * 0.55, ey * 0.55);
        ctx.lineTo(ex * 0.55 + Math.cos(a - 0.8) * f.r * 0.3, ey * 0.55 + Math.sin(a - 0.8) * f.r * 0.3);
      }
      ctx.stroke();
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        // отталкивание от курсора
        const dx = f.x - mouse.x;
        const dy = f.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 110 * 110) {
          const d = Math.sqrt(d2) || 1;
          f.vx += (dx / d) * 260 * dt;
        }
        f.vx *= 0.94;
        f.y += f.vy * dt;
        f.x += (Math.sin(now / 1000 + f.phase) * f.drift + f.vx) * dt;
        if (f.y > h + 10) Object.assign(f, make(true));
        if (f.x < -12) f.x = w + 10;
        if (f.x > w + 12) f.x = -10;
        if (f.crystal) drawCrystal(f, now);
        else {
          ctx.beginPath();
          ctx.fillStyle = fill;
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (document.visibilityState === 'visible') {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    resize();
    frame = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [dark]);

  return <canvas ref={ref} className="fixed inset-0 z-30 pointer-events-none" aria-hidden="true" />;
};
