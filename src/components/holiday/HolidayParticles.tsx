import React, { useEffect, useRef } from 'react';

/** Вид декора по типу праздника */
export type ParticleKind = 'snow' | 'tulips' | 'sakura' | 'flowers' | 'leaves' | 'confetti' | 'balloons' | 'stars';

/** Какой декор у какого праздника (decor из админки). Флаг рисуется лентой в шапке, частиц нет. */
/** Какой декор у какого праздника (decor из админки). Сейчас декор только у Нового года,
 *  остальные праздники меняют лишь цвета; виды ниже оставлены, чтобы включить их одной строкой. */
export const DECOR_PARTICLES: Record<string, ParticleKind | undefined> = {
  snow: 'snow',
};

interface P {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  drift: number;
  phase: number;
  spin: number;
  color: string;
  variant: number;
  push: number;
}

interface Spec {
  count: (w: number, h: number) => number;
  colors: { light: string[]; dark: string[] };
  init: (p: P, w: number, h: number, top: boolean) => void;
  draw: (ctx: CanvasRenderingContext2D, p: P, t: number) => void;
  /** Частицы поднимаются вверх (шары) */
  rises?: boolean;
  /** Не двигаются, только мерцают (звёзды) */
  still?: boolean;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

const fall = (speed: [number, number], drift: [number, number]) => (p: P, w: number, h: number, top: boolean) => {
  p.x = Math.random() * w;
  p.y = top ? -20 - Math.random() * h * 0.3 : Math.random() * h;
  p.vy = rand(...speed);
  p.drift = rand(...drift);
};

/** Лепесток (эллипс), «переворачивается» в полёте */
const petal = (ctx: CanvasRenderingContext2D, p: P, t: number) => {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.phase + t * 0.0006 * p.spin);
  // «переворот» в полёте, но без превращения в линию
  ctx.scale(0.35 + 0.65 * Math.abs(Math.cos(t * 0.0018 + p.phase)), 1);
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, p.r * 0.62, p.r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

/** Лепесток сакуры с выемкой на кончике */
const sakuraPetal = (ctx: CanvasRenderingContext2D, p: P, t: number) => {
  const r = p.r;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.phase + t * 0.0007 * p.spin);
  ctx.scale(0.4 + 0.6 * Math.abs(Math.cos(t * 0.0016 + p.phase)), 1);
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.moveTo(0, r);
  ctx.bezierCurveTo(-r * 0.9, r * 0.2, -r * 0.6, -r * 0.9, -r * 0.18, -r);
  ctx.lineTo(0, -r * 0.72);
  ctx.lineTo(r * 0.18, -r);
  ctx.bezierCurveTo(r * 0.6, -r * 0.9, r * 0.9, r * 0.2, 0, r);
  ctx.fill();
  ctx.restore();
};

/** Осенний лист с прожилкой; variant 1 — летучая мышь */
const leafOrBat = (ctx: CanvasRenderingContext2D, p: P, t: number) => {
  ctx.save();
  ctx.translate(p.x, p.y);
  if (p.variant === 1) {
    const flap = Math.sin(t * 0.012 + p.phase);
    ctx.fillStyle = p.color;
    ctx.scale(p.r / 10, p.r / 10);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-6, -6 * flap - 2, -14, -3 * flap);
    ctx.quadraticCurveTo(-10, 2, -8, 4);
    ctx.quadraticCurveTo(-4, 2, 0, 3);
    ctx.quadraticCurveTo(4, 2, 8, 4);
    ctx.quadraticCurveTo(10, 2, 14, -3 * flap);
    ctx.quadraticCurveTo(6, -6 * flap - 2, 0, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  ctx.rotate(p.phase + t * 0.0008 * p.spin);
  ctx.scale(0.35 + 0.65 * Math.abs(Math.cos(t * 0.0015 + p.phase)), 1);
  const r = p.r;
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.9, -r * 0.1, 0, r);
  ctx.quadraticCurveTo(-r * 0.9, -r * 0.1, 0, -r);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,40,20,0.35)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.9);
  ctx.lineTo(0, r * 1.15);
  ctx.stroke();
  ctx.restore();
};

const SPECS: Record<ParticleKind, Spec> = {
  snow: {
    count: (w, h) => Math.min(70, Math.max(26, (w * h) / 26000)),
    colors: { light: ['rgba(150,172,196,0.75)'], dark: ['rgba(255,255,255,0.85)'] },
    init: (p, w, h, top) => {
      fall([18, 50], [10, 30])(p, w, h, top);
      p.variant = Math.random() < 0.18 ? 1 : 0;
      p.r = p.variant ? rand(4, 7) : rand(1.2, 3.8);
    },
    draw: (ctx, p, t) => {
      if (!p.variant) {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(t * 0.0004 + p.phase);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const ex = Math.cos(a) * p.r;
        const ey = Math.sin(a) * p.r;
        ctx.moveTo(0, 0);
        ctx.lineTo(ex, ey);
        for (const s of [0.8, -0.8]) {
          ctx.moveTo(ex * 0.55, ey * 0.55);
          ctx.lineTo(ex * 0.55 + Math.cos(a + s) * p.r * 0.3, ey * 0.55 + Math.sin(a + s) * p.r * 0.3);
        }
      }
      ctx.stroke();
      ctx.restore();
    },
  },
  tulips: {
    count: (w, h) => Math.min(34, Math.max(14, (w * h) / 45000)),
    colors: { light: ['#E7A1B4', '#D9849C', '#F1C3CF', '#F0D27A'], dark: ['#E7A1B4', '#F1C3CF', '#F0D27A'] },
    init: (p, w, h, top) => {
      fall([22, 48], [18, 40])(p, w, h, top);
      p.r = rand(8, 13);
    },
    draw: petal,
  },
  sakura: {
    count: (w, h) => Math.min(40, Math.max(16, (w * h) / 40000)),
    colors: { light: ['#F4C6D2', '#EDB0C1', '#F9DCE4'], dark: ['#F4C6D2', '#F9DCE4'] },
    init: (p, w, h, top) => {
      fall([20, 40], [25, 50])(p, w, h, top);
      p.vx = rand(14, 30); // ветер слева направо
      p.r = rand(7, 11);
    },
    draw: sakuraPetal,
  },
  flowers: {
    count: (w, h) => Math.min(30, Math.max(12, (w * h) / 50000)),
    colors: { light: ['#C3AEDD', '#E6B5CB', '#D9CBEA'], dark: ['#C3AEDD', '#E6B5CB'] },
    init: (p, w, h, top) => {
      fall([20, 42], [18, 36])(p, w, h, top);
      p.r = rand(7, 12);
    },
    draw: petal,
  },
  leaves: {
    count: (w, h) => Math.min(26, Math.max(12, (w * h) / 55000)),
    colors: { light: ['#C8733C', '#A85A34', '#D99A4E', '#8A5A3A'], dark: ['#D9843F', '#C26A3A', '#E3AA5C'] },
    init: (p, w, h, top) => {
      // примерно каждая восьмая — летучая мышь, летит поперёк экрана
      if (Math.random() < 0.12) {
        p.variant = 1;
        p.x = Math.random() < 0.5 ? -30 : w + 30;
        p.y = rand(h * 0.08, h * 0.6);
        p.vx = (p.x < 0 ? 1 : -1) * rand(60, 110);
        p.vy = 0;
        p.drift = rand(10, 30);
        p.r = rand(13, 18);
        return;
      }
      p.variant = 0;
      fall([26, 55], [20, 45])(p, w, h, top);
      p.r = rand(9, 15);
    },
    draw: leafOrBat,
  },
  confetti: {
    count: (w, h) => Math.min(60, Math.max(24, (w * h) / 28000)),
    colors: { light: ['#E7A1B4', '#F0D27A', '#A9C6DE', '#B58375', '#9FB19A'], dark: ['#E7A1B4', '#F0D27A', '#A9C6DE', '#D7A496'] },
    init: (p, w, h, top) => {
      fall([40, 80], [15, 35])(p, w, h, top);
      p.r = rand(4, 7);
      p.variant = Math.random() < 0.35 ? 1 : 0;
    },
    draw: (ctx, p, t) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.phase + t * 0.003 * p.spin);
      ctx.scale(1, Math.cos(t * 0.006 + p.phase));
      ctx.fillStyle = p.color;
      if (p.variant) {
        ctx.beginPath();
        ctx.arc(0, 0, p.r * 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else ctx.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9);
      ctx.restore();
    },
  },
  balloons: {
    count: (w) => (w < 640 ? 5 : 8),
    colors: { light: ['#E7A1B4', '#C3AEDD', '#F0D27A', '#A9C6DE', '#D7A496'], dark: ['#E7A1B4', '#C3AEDD', '#F0D27A', '#A9C6DE'] },
    rises: true,
    init: (p, w, h, top) => {
      p.x = Math.random() * w;
      p.y = top ? h + 60 + Math.random() * h * 0.4 : rand(h * 0.2, h + 60);
      p.vy = rand(20, 38);
      p.drift = rand(10, 22);
      p.r = rand(14, 22);
    },
    draw: (ctx, p, t) => {
      const sway = Math.sin(t * 0.0012 + p.phase) * 0.08;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(sway);
      ctx.strokeStyle = 'rgba(120,110,100,0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, p.r * 1.15);
      ctx.bezierCurveTo(-6, p.r * 1.7, 6, p.r * 2.2, 0, p.r * 2.9);
      ctx.stroke();
      ctx.fillStyle = p.color;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r * 0.86, p.r * 1.06, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-3, p.r * 1.02);
      ctx.lineTo(3, p.r * 1.02);
      ctx.lineTo(0, p.r * 1.2);
      ctx.fill();
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-p.r * 0.3, -p.r * 0.35, p.r * 0.16, p.r * 0.3, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
  },
  stars: {
    count: (w, h) => Math.min(36, Math.max(16, (w * h) / 40000)),
    colors: { light: ['#C9A24A', '#B08D57'], dark: ['#E2C489', '#F3E2B0'] },
    still: true,
    init: (p, w, h) => {
      p.x = Math.random() * w;
      p.y = Math.random() * h;
      p.r = rand(2.5, 6);
    },
    draw: (ctx, p, t) => {
      const a = 0.25 + 0.75 * Math.max(0, Math.sin(t * 0.0012 + p.phase));
      const r = p.r * (0.7 + 0.3 * a);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
      ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
      ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
      ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
      ctx.fill();
      ctx.restore();
    },
  },
};

/**
 * Праздничный декор на canvas поверх страницы (клики проходят насквозь): снег, лепестки, листья
 * и летучие мыши, конфетти, шары, звёзды. Частицы мягко уходят от курсора. Пауза в фоновой вкладке,
 * при «уменьшении движения» не показывается.
 */
export const HolidayParticles: React.FC<{ kind: ParticleKind; dark?: boolean }> = ({ kind, dark = false }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const spec = SPECS[kind];
    const palette = dark ? spec.colors.dark : spec.colors.light;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let parts: P[] = [];
    const mouse = { x: -9999, y: -9999 };
    let frame = 0;
    let last = performance.now();

    const make = (top: boolean): P => {
      const p: P = { x: 0, y: 0, r: 4, vx: 0, vy: 30, drift: 20, phase: Math.random() * Math.PI * 2, spin: rand(-1, 1), color: pick(palette), variant: 0, push: 0 };
      spec.init(p, w, h, top);
      return p;
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      parts = Array.from({ length: Math.round(spec.count(w, h)) }, () => make(false));
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        if (!spec.still) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 110 * 110) p.push += (dx / (Math.sqrt(d2) || 1)) * 260 * dt;
          p.push *= 0.94;
          p.y += (spec.rises ? -p.vy : p.vy) * dt;
          p.x += (p.vx + Math.sin(now / 1000 + p.phase) * p.drift + p.push) * dt;
          const out = spec.rises ? p.y < -80 : p.y > h + 30;
          const sideOut = p.variant === 1 && (p.x < -60 || p.x > w + 60);
          if (out || sideOut) Object.assign(p, make(true));
          else if (p.variant !== 1) {
            if (p.x < -20) p.x = w + 15;
            if (p.x > w + 20) p.x = -15;
          }
        }
        spec.draw(ctx, p, now);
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
  }, [kind, dark]);

  return <canvas ref={ref} className="fixed inset-0 z-30 pointer-events-none" aria-hidden="true" />;
};
