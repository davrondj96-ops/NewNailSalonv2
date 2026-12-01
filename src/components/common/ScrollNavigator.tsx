import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useI18n } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';

/** Разделы главной в порядке на странице (id секций). Отсутствующие на странице пропускаются. */
const SECTION_IDS = ['hero', 'philosophy', 'portfolio', 'prices', 'masters', 'sterilization', 'reviews', 'faq'];

interface Mark {
  id: string;
  /** Положение начала раздела на дорожке, 0…1 */
  at: number;
  /** Прокрутка окна, при которой раздел встаёт под шапку */
  top: number;
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Высота липкой шапки — разделы встают под неё. */
const headerOffset = () => (document.querySelector('header')?.getBoundingClientRect().height ?? 0) + 8;

const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

/** Маркер-флакончик лака */
const PolishBottle: React.FC = () => (
  <svg width="14" height="22" viewBox="0 0 14 22" aria-hidden="true">
    <rect x="4.5" y="0.5" width="5" height="7" rx="1.2" fill="var(--text)" />
    <rect x="3.5" y="6.5" width="7" height="2" rx="0.6" fill="var(--text)" />
    <rect x="1" y="8.5" width="12" height="13" rx="3.2" fill="var(--btn)" />
    <rect x="3" y="10.5" width="2" height="7" rx="1" fill="#FFFFFF" opacity="0.45" />
  </svg>
);

/**
 * Интерактивная навигация главной: дорожка прокрутки в шапке с отметками разделов.
 * Флакончик едет вслед за прокруткой; отметки, дорожка и сам флакончик кликабельны и перетаскиваются.
 */
export const ScrollNavigator: React.FC = () => {
  const { language } = useI18n();
  const c = getHomeCopy(language);
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [marks, setMarks] = useState<Mark[]>([]);
  const marksRef = useRef<Mark[]>([]);
  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  // Положения разделов: пересчитываются при изменении размеров страницы (догрузка фото и данных)
  const measure = useCallback(() => {
    const offset = headerOffset();
    const max = maxScroll();
    const list: Mark[] = [];
    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (!el) continue;
      const top = id === 'hero' ? 0 : Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset);
      list.push({ id, top, at: Math.min(1, top / max) });
    }
    marksRef.current = list;
    setMarks(list);
  }, []);

  const update = useCallback(() => {
    const y = window.scrollY;
    setProgress(Math.min(1, Math.max(0, y / maxScroll())));
    const list = marksRef.current;
    let idx = 0;
    // Активный — последний раздел, начало которого уже поднялось в верхнюю треть экрана
    list.forEach((m, i) => {
      if (m.top <= y + window.innerHeight * 0.33) idx = i;
    });
    // У самого низа страницы — последний раздел, даже если он короткий
    if (y >= maxScroll() - 4) idx = list.length - 1;
    setActive(Math.max(0, idx));
  }, []);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const remeasure = () => {
      measure();
      update();
    };
    remeasure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', remeasure);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(remeasure) : null;
    ro?.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', remeasure);
      ro?.disconnect();
    };
  }, [measure, update]);

  const scrollToMark = (index: number) => {
    const m = marks[Math.max(0, Math.min(marks.length - 1, index))];
    if (!m) return;
    window.scrollTo({ top: m.top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  // Доля дорожки под указателем → прокрутка страницы
  const ratioAt = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return 0;
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  };

  // Нажатие на дорожку: короткое — переход (к отметке или в точку), с движением — перетаскивание
  const press = useRef<{ x: number; id: number; mark: number | null; moved: boolean } | null>(null);

  const onTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const markEl = (e.target as HTMLElement).closest<HTMLElement>('[data-mark]');
    press.current = {
      x: e.clientX,
      id: e.pointerId,
      mark: markEl ? Number(markEl.dataset.mark) : null,
      moved: false,
    };
    trackRef.current?.setPointerCapture(e.pointerId);
  };

  const onTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    if (!p.moved && Math.abs(e.clientX - p.x) < 4) return;
    if (!p.moved) {
      p.moved = true;
      setDragging(true);
    }
    window.scrollTo({ top: ratioAt(e.clientX) * maxScroll(), behavior: 'auto' });
  };

  const endPress = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    press.current = null;
    setDragging(false);
    if (trackRef.current?.hasPointerCapture(e.pointerId)) trackRef.current.releasePointerCapture(e.pointerId);
    if (p.moved || cancelled) return;
    if (p.mark !== null) scrollToMark(p.mark);
    else
      window.scrollTo({
        top: ratioAt(e.clientX) * maxScroll(),
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      scrollToMark(active + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      scrollToMark(active - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      scrollToMark(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      scrollToMark(marks.length - 1);
    }
  };

  if (marks.length < 2) return null;

  const current = marks[active];
  const label = (id: string) => c.navSections[id] ?? id;
  const pct = `${progress * 100}%`;

  return (
    <div className="hairline-t">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 md:px-10 h-9 md:h-10 flex items-center gap-4 md:gap-6">
        {/* Текущий раздел */}
        <span
          key={current?.id}
          className="block w-[4.5rem] sm:w-24 shrink-0 font-serif italic text-sm sm:text-base text-[var(--text)] truncate animate-fade-in"
          aria-live="polite"
        >
          {current && label(current.id)}
        </span>

        {/* Дорожка */}
        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label={c.navLabel}
          aria-valuemin={1}
          aria-valuemax={marks.length}
          aria-valuenow={active + 1}
          aria-valuetext={current ? label(current.id) : undefined}
          onKeyDown={onKeyDown}
          onPointerDown={onTrackPointerDown}
          onPointerMove={onTrackPointerMove}
          onPointerUp={(e) => endPress(e)}
          onPointerCancel={(e) => endPress(e, true)}
          className={`relative flex-1 h-full touch-none select-none rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--bg)] group/track ${
            dragging ? 'cursor-grabbing' : 'cursor-pointer'
          }`}
        >
          {/* Линия и пройденная часть */}
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-px bg-[var(--sand)] rounded-full" />
          <div
            className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] bg-[var(--accent)] rounded-full"
            style={{ width: pct }}
          />

          {/* Отметки разделов */}
          {marks.map((m, i) => {
            const passed = i <= active;
            const isActive = i === active;
            const showLabel = hovered === m.id;
            return (
              <button
                key={m.id}
                type="button"
                data-mark={i}
                tabIndex={-1}
                onMouseEnter={() => setHovered(m.id)}
                onMouseLeave={() => setHovered((h) => (h === m.id ? null : h))}
                onFocus={() => setHovered(m.id)}
                onBlur={() => setHovered(null)}
                aria-label={label(m.id)}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center cursor-pointer"
                style={{ left: `${m.at * 100}%` }}
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-2.5 h-2.5 bg-[var(--accent)]'
                      : passed
                      ? 'w-1.5 h-1.5 bg-[var(--accent)]'
                      : 'w-1.5 h-1.5 bg-[var(--bg)] border border-[var(--text-muted)]'
                  } ${showLabel ? 'scale-150' : ''}`}
                />
                <span
                  className={`pointer-events-none absolute top-full mt-1 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-full text-[11px] bg-[var(--text)] text-[var(--bg)] transition-all duration-200 ${
                    showLabel ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1'
                  }`}
                >
                  {label(m.id)}
                </span>
              </button>
            );
          })}

          {/* Флакончик */}
          <div
            className={`absolute top-1/2 pointer-events-none ${dragging ? '' : 'transition-[left] duration-150 ease-out'}`}
            style={{ left: pct, transform: `translate(-50%, -62%) rotate(${dragging ? -12 : 0}deg)` }}
          >
            <div className={`transition-transform duration-200 ${dragging ? 'scale-110' : 'group-hover/track:scale-110'}`}>
              <PolishBottle />
            </div>
          </div>
        </div>

        {/* Номер раздела */}
        <span className="hidden sm:inline shrink-0 font-serif text-sm text-[var(--text-muted)] tabular-nums">
          <span className="text-[var(--text)]">{String(active + 1).padStart(2, '0')}</span>
          <span className="mx-1">/</span>
          {String(marks.length).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
};
