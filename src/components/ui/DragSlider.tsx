import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface DragSliderProps {
  children: React.ReactNode;
  /** Подпись на курсоре-плашке («Тяните») */
  hint: string;
  prevLabel: string;
  nextLabel: string;
  className?: string;
}

const finePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/**
 * Горизонтальный слайдер: листается перетаскиванием мышью (на телефоне — обычным свайпом),
 * над ним курсор превращается в круглую плашку «Тяните». Стрелки — постранично.
 * Клик по карточке после перетаскивания не срабатывает.
 */
export const DragSlider: React.FC<DragSliderProps> = ({ children, hint, prevLabel, nextLabel, className = '' }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; scroll: number; moved: boolean } | null>(null);
  const [hover, setHover] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [edges, setEdges] = useState({ start: true, end: false });

  const updateEdges = () => {
    const el = trackRef.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  };

  useEffect(() => {
    updateEdges();
    const el = trackRef.current;
    if (!el) return;
    const ro = new ResizeObserver(updateEdges);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const moveCursor = (x: number, y: number) => {
    if (cursorRef.current) cursorRef.current.style.translate = `${x}px ${y}px`;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !trackRef.current) return;
    drag.current = { x: e.clientX, scroll: trackRef.current.scrollLeft, moved: false };
    setPressed(true);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') moveCursor(e.clientX, e.clientY);
    const d = drag.current;
    if (!d || !trackRef.current) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      trackRef.current.setPointerCapture(e.pointerId);
      trackRef.current.style.scrollSnapType = 'none';
    }
    if (d.moved) trackRef.current.scrollLeft = d.scroll - dx;
  };

  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    setPressed(false);
    const el = trackRef.current;
    if (!el || !d) return;
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    el.style.scrollSnapType = '';
    if (d.moved) {
      // Гасим клик, который браузер пришлёт после отпускания
      const stop = (ev: Event) => {
        ev.stopPropagation();
        ev.preventDefault();
      };
      el.addEventListener('click', stop, { capture: true, once: true });
      setTimeout(() => el.removeEventListener('click', stop, { capture: true }), 0);
    }
  };

  const page = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  const showCursor = hover && finePointer();

  return (
    <div className={`relative ${className}`}>
      <div className="hidden md:flex justify-end gap-2 mb-5">
        <button
          type="button"
          onClick={() => page(-1)}
          disabled={edges.start}
          aria-label={prevLabel}
          className="w-12 h-12 rounded-2xl hairline flex items-center justify-center text-[var(--text)] hover:bg-[var(--almond)] disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-default"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => page(1)}
          disabled={edges.end}
          aria-label={nextLabel}
          className="w-12 h-12 rounded-2xl hairline flex items-center justify-center text-[var(--text)] hover:bg-[var(--almond)] disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-default"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div
        ref={trackRef}
        onScroll={updateEdges}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'mouse') return;
          moveCursor(e.clientX, e.clientY);
          setHover(true);
        }}
        onPointerLeave={() => setHover(false)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDragStart={(e) => e.preventDefault()}
        className={`flex gap-4 md:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory overscroll-x-contain -mx-5 px-5 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 select-none ${
          showCursor ? 'cursor-none [&_*]:cursor-none' : ''
        }`}
      >
        {children}
      </div>

      <div
        ref={cursorRef}
        className="drag-cursor"
        aria-hidden="true"
        style={{ opacity: showCursor ? 1 : 0, transform: `scale(${showCursor ? (pressed ? 0.82 : 1) : 0.4})` }}
      >
        {hint}
      </div>
    </div>
  );
};
