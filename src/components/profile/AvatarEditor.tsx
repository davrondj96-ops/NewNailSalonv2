import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCw, ZoomIn, ZoomOut, Undo2 } from 'lucide-react';
import { useI18n } from '../../lib/i18n';

/** Размер окна редактора (px) и итогового аватара. */
const VIEW = 240;
const OUTPUT = 512;
const MAX_ZOOM = 4;

interface Props {
  /** object URL выбранного файла */
  src: string;
  /** Отдаёт функцию, которая рисует итоговый квадрат 512×512 и возвращает JPEG. */
  onReady: (exportBlob: () => Promise<Blob | null>) => void;
}

/**
 * Редактор аватара: перетаскивание (мышь/палец), масштаб (колесо, ползунок, щипок),
 * поворот на 90°. Видимая область в круге = то, что сохранится.
 */
export const AvatarEditor: React.FC<Props> = ({ src, onReady }) => {
  const { t } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0); // 0, 90, 180, 270
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchStart = useRef<{ dist: number; zoom: number } | null>(null);

  useEffect(() => {
    const image = new Image();
    image.onload = () => {
      setImg(image);
      setZoom(1);
      setRotation(0);
      setOffset({ x: 0, y: 0 });
    };
    image.src = src;
  }, [src]);

  /** Размеры картинки с учётом поворота и масштаб «заполнить круг». */
  const geometry = useCallback(
    (z: number, rot: number) => {
      if (!img) return { scale: 1, w: VIEW, h: VIEW };
      const sideways = rot % 180 !== 0;
      const rw = sideways ? img.naturalHeight : img.naturalWidth;
      const rh = sideways ? img.naturalWidth : img.naturalHeight;
      const scale = (VIEW / Math.min(rw, rh)) * z;
      return { scale, w: rw * scale, h: rh * scale };
    },
    [img]
  );

  /** Картинка всегда закрывает весь круг — сдвиг ограничен. */
  const clamp = useCallback(
    (o: { x: number; y: number }, z: number, rot: number) => {
      const g = geometry(z, rot);
      const mx = Math.max(0, (g.w - VIEW) / 2);
      const my = Math.max(0, (g.h - VIEW) / 2);
      return { x: Math.min(mx, Math.max(-mx, o.x)), y: Math.min(my, Math.max(-my, o.y)) };
    },
    [geometry]
  );

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, size: number) => {
      if (!img) return;
      const k = size / VIEW;
      const { scale } = geometry(zoom, rotation);
      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.imageSmoothingQuality = 'high';
      ctx.translate(size / 2 + offset.x * k, size / 2 + offset.y * k);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(scale * k, scale * k);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.restore();
    },
    [img, zoom, rotation, offset, geometry]
  );

  // Живой предпросмотр (с учётом плотности пикселей экрана)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = VIEW * dpr;
    canvas.height = VIEW * dpr;
    const ctx = canvas.getContext('2d');
    if (ctx) draw(ctx, VIEW * dpr);
  }, [draw]);

  // Экспорт для кнопки «Сохранить»
  useEffect(() => {
    onReady(
      () =>
        new Promise((resolve) => {
          if (!img) return resolve(null);
          const out = document.createElement('canvas');
          out.width = OUTPUT;
          out.height = OUTPUT;
          const ctx = out.getContext('2d');
          if (!ctx) return resolve(null);
          ctx.fillStyle = '#000';
          ctx.fillRect(0, 0, OUTPUT, OUTPUT);
          draw(ctx, OUTPUT);
          out.toBlob((b) => resolve(b), 'image/jpeg', 0.9);
        })
    );
  }, [draw, img, onReady]);

  const applyZoom = (z: number) => {
    const nz = Math.min(MAX_ZOOM, Math.max(1, z));
    setZoom(nz);
    setOffset((o) => clamp(o, nz, rotation));
  };

  const rotate = () => {
    const nr = (rotation + 90) % 360;
    setRotation(nr);
    setOffset((o) => clamp({ x: -o.y, y: o.x }, zoom, nr));
  };

  const reset = () => {
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
  };

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinchStart.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom };
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinchStart.current) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      applyZoom(pinchStart.current.zoom * (dist / pinchStart.current.dist));
      return;
    }
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    setOffset((o) => clamp({ x: o.x + dx, y: o.y + dy }, zoom, rotation));
  };

  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchStart.current = null;
  };

  // Колесо мыши — масштаб (passive: false, чтобы не прокручивалась страница)
  const wheelZoom = useRef<(up: boolean) => void>(() => {});
  wheelZoom.current = (up) => applyZoom(zoom * (up ? 1.08 : 1 / 1.08));
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      wheelZoom.current(e.deltaY < 0);
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, []);

  return (
    <div className="space-y-4">
      <div
        className="relative mx-auto rounded-full overflow-hidden border-4 border-[var(--accent)] shadow-2xl bg-black/40"
        style={{ width: VIEW, height: VIEW }}
      >
        <canvas
          ref={canvasRef}
          style={{ width: VIEW, height: VIEW, touchAction: 'none' }}
          className={img ? 'cursor-grab active:cursor-grabbing' : ''}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          aria-label={t.avatarEditHint}
        />
        {!img && (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-[var(--text-muted)] animate-pulse">
            {t.loading}
          </div>
        )}
      </div>

      <p className="text-[11px] text-[var(--text-muted)]">{t.avatarEditHint}</p>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => applyZoom(zoom / 1.2)}
          title={t.avatarZoomOut}
          className="p-2 rounded-full glass text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <input
          type="range"
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={zoom}
          onChange={(e) => applyZoom(Number(e.target.value))}
          aria-label={t.avatarZoomIn}
          className="flex-1 accent-[var(--accent)] cursor-pointer"
        />
        <button
          type="button"
          onClick={() => applyZoom(zoom * 1.2)}
          title={t.avatarZoomIn}
          className="p-2 rounded-full glass text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
      </div>

      <div className="flex gap-2 justify-center">
        <button
          type="button"
          onClick={rotate}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full glass text-[11px] font-semibold text-[var(--text)] hover:neon hover:text-white cursor-pointer transition-all"
        >
          <RotateCw className="w-3.5 h-3.5" />
          {t.avatarRotate}
        </button>
        <button
          type="button"
          onClick={reset}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full glass text-[11px] font-semibold text-[var(--text)] hover:neon hover:text-white cursor-pointer transition-all"
        >
          <Undo2 className="w-3.5 h-3.5" />
          {t.avatarReset}
        </button>
      </div>
    </div>
  );
};
