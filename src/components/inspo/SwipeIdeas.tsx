import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, RotateCcw, Undo2, X } from 'lucide-react';
import { InspirationItem } from '../../types/database';
import { useI18n, pickLang, translateCategoryOrTag } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { useBooking } from '../../context/BookingContext';
import { useBackClose } from '../../lib/backStack';

interface SwipeIdeasProps {
  inspos: InspirationItem[];
  open: boolean;
  onClose: () => void;
}

/** Сдвиг, после которого карточка улетает */
const THRESHOLD = 110;

type Verdict = 'like' | 'nope';

/**
 * «Нравится / нет» по идеям: стопка карточек, свайп вправо — нравится, влево — пропустить.
 * Понравившиеся сразу прикрепляются к записи как референсы.
 */
export const SwipeIdeas: React.FC<SwipeIdeasProps> = ({ inspos, open, onClose }) => {
  const { language } = useI18n();
  const c = getHomeCopy(language);
  const { attachedInspos, toggleAttachInspo, openBookingModal } = useBooking();
  const [index, setIndex] = useState(0);
  const [history, setHistory] = useState<{ item: InspirationItem; verdict: Verdict; wasAttached: boolean }[]>([]);
  const [dx, setDx] = useState(0);
  const [flying, setFlying] = useState<Verdict | null>(null);
  const drag = useRef<{ x: number; id: number } | null>(null);
  const attachedRef = useRef(attachedInspos);
  attachedRef.current = attachedInspos;

  const deck = inspos;
  const current = deck[index];
  const liked = history.filter((h) => h.verdict === 'like').map((h) => h.item);
  const done = index >= deck.length;

  const reset = () => {
    setIndex(0);
    setHistory([]);
    setDx(0);
    setFlying(null);
  };

  useEffect(() => {
    if (open) reset();
  }, [open]);

  const decide = useCallback(
    (verdict: Verdict) => {
      if (!current || flying) return;
      setFlying(verdict);
      setDx(verdict === 'like' ? 600 : -600);
      const wasAttached = attachedRef.current.some((a) => a.id === current.id);
      if (verdict === 'like' && !wasAttached) toggleAttachInspo(current);
      window.setTimeout(() => {
        setHistory((h) => [...h, { item: current, verdict, wasAttached }]);
        setIndex((i) => i + 1);
        setDx(0);
        setFlying(null);
      }, 260);
    },
    [current, flying, toggleAttachInspo]
  );

  const undo = useCallback(() => {
    const last = history[history.length - 1];
    if (!last || flying) return;
    if (last.verdict === 'like' && !last.wasAttached && attachedRef.current.some((a) => a.id === last.item.id)) {
      toggleAttachInspo(last.item);
    }
    setHistory((h) => h.slice(0, -1));
    setIndex((i) => Math.max(0, i - 1));
  }, [history, flying, toggleAttachInspo]);

  // Клавиатура: ← пропустить, → нравится, Backspace — вернуть, Esc — закрыть; прокрутка страницы заблокирована
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') decide('like');
      else if (e.key === 'ArrowLeft') decide('nope');
      else if (e.key === 'Backspace') undo();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose, decide, undo]);

  useBackClose(open, onClose);
  if (!open) return null;

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (flying) return;
    drag.current = { x: e.clientX, id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current || drag.current.id !== e.pointerId) return;
    setDx(e.clientX - drag.current.x);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (!drag.current || drag.current.id !== e.pointerId) return;
    drag.current = null;
    if (dx > THRESHOLD) decide('like');
    else if (dx < -THRESHOLD) decide('nope');
    else setDx(0);
  };

  const dragging = drag.current !== null;
  const likeOpacity = Math.min(1, Math.max(0, dx / THRESHOLD));
  const nopeOpacity = Math.min(1, Math.max(0, -dx / THRESHOLD));

  return (
    <div
      className="fixed inset-0 z-[56] bg-[var(--page)] flex flex-col p-2.5 md:p-6 gap-2 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={c.swipeTitle}
    >
      <div className="flex gap-2 shrink-0">
        <div className="plate flex-1 px-5 justify-between">
          <span className="font-serif text-xl md:text-2xl text-[var(--text)]">{c.swipeTitle}</span>
          {!done && deck.length > 0 && (
            <span className="text-sm text-[var(--text-muted)] tabular-nums">
              {Math.min(index + 1, deck.length)} / {deck.length}
            </span>
          )}
        </div>
        <button onClick={onClose} className="plate w-[52px] justify-center text-[var(--text)] cursor-pointer" aria-label={c.close}>
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 min-h-0 rounded-3xl md:rounded-[32px] bg-[var(--card)] flex flex-col items-center justify-center p-5 overflow-hidden">
        {!done && current ? (
          <>
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)] mb-5 text-center">{c.swipeHint}</p>
            <div className="relative w-full max-w-[360px] aspect-[3/4] max-h-[60vh]">
              {/* Следующая карточка под текущей */}
              {deck[index + 1] && (
                <div className="absolute inset-0 rounded-3xl overflow-hidden bg-[var(--almond)] scale-[0.94] translate-y-3 opacity-70">
                  <img src={deck[index + 1].image_url} alt="" className="w-full h-full object-cover" draggable={false} />
                </div>
              )}
              <div
                key={current.id}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                className={`absolute inset-0 rounded-3xl overflow-hidden bg-[var(--almond)] touch-none select-none cursor-grab active:cursor-grabbing shadow-[0_20px_50px_rgba(44,42,41,0.18)] ${
                  dragging ? '' : 'transition-transform duration-300 ease-out'
                }`}
                style={{ transform: `translateX(${dx}px) rotate(${dx / 18}deg)` }}
              >
                <img
                  src={current.image_url}
                  alt={pickLang(language, current.title, current.title_uz, current.title_en)}
                  className="w-full h-full object-cover pointer-events-none"
                  draggable={false}
                />
                <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/70 to-transparent text-white">
                  <p className="text-[11px] uppercase tracking-widest opacity-80">
                    {translateCategoryOrTag(current.category, language)}
                  </p>
                  <p className="font-serif text-2xl leading-tight mt-1 line-clamp-2">
                    {pickLang(language, current.title, current.title_uz, current.title_en)}
                  </p>
                </div>
                <span
                  className="absolute top-6 left-6 px-4 py-2 rounded-xl border-2 border-white text-white text-sm font-semibold uppercase tracking-widest -rotate-12 bg-[var(--btn)]"
                  style={{ opacity: likeOpacity }}
                >
                  {c.swipeLike}
                </span>
                <span
                  className="absolute top-6 right-6 px-4 py-2 rounded-xl border-2 border-white text-white text-sm font-semibold uppercase tracking-widest rotate-12 bg-black/40"
                  style={{ opacity: nopeOpacity }}
                >
                  {c.swipeNope}
                </span>
              </div>
            </div>

            <div className="mt-7 flex items-center gap-4">
              <button
                onClick={() => decide('nope')}
                className="w-16 h-16 rounded-full hairline bg-[var(--card)] flex items-center justify-center text-[var(--text)] hover:bg-[var(--almond)] transition-colors cursor-pointer"
                aria-label={c.swipeNope}
              >
                <X className="w-6 h-6" />
              </button>
              <button
                onClick={undo}
                disabled={history.length === 0}
                className="w-11 h-11 rounded-full hairline flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] disabled:opacity-30 cursor-pointer disabled:cursor-default"
                aria-label={c.swipeUndo}
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => decide('like')}
                className="w-16 h-16 rounded-full neon flex items-center justify-center cursor-pointer"
                aria-label={c.swipeLike}
              >
                <Heart className="w-6 h-6" />
              </button>
            </div>
          </>
        ) : (
          <div className="w-full max-w-2xl text-center animate-fade-in">
            <h3 className="font-serif text-4xl md:text-5xl text-[var(--text)]">
              {liked.length > 0 ? c.swipeDone(liked.length) : c.swipeTitle}
            </h3>
            {liked.length > 0 ? (
              <>
                <div className="mt-8 flex flex-wrap justify-center gap-2.5">
                  {liked.map((item) => (
                    <img
                      key={item.id}
                      src={item.image_url}
                      alt=""
                      className="w-24 h-32 sm:w-28 sm:h-36 rounded-2xl object-cover"
                    />
                  ))}
                </div>
                <p className="text-sm text-[var(--text-muted)] mt-6">{c.swipeAttached}</p>
              </>
            ) : (
              <p className="text-sm text-[var(--text-muted)] mt-6">{c.swipeDoneEmpty}</p>
            )}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {liked.length > 0 && (
                <button
                  onClick={() => {
                    onClose();
                    openBookingModal();
                  }}
                  className="px-7 py-4 rounded-2xl neon text-sm font-medium cursor-pointer"
                >
                  {c.swipeBook}
                </button>
              )}
              <button
                onClick={reset}
                className="px-6 py-4 rounded-2xl hairline text-sm text-[var(--text)] hover:bg-[var(--almond)] inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {c.swipeAgain}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
