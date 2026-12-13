import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useBooking } from '../../context/BookingContext';
import { safeGet, safeSet } from '../../lib/safeStorage';
import { useBackClose } from '../../lib/backStack';

interface WelcomePopupProps {
  percent: number;
  enabled: boolean;
  title: string;
  text: (p: number) => string;
  book: string;
  later: string;
  closeLabel: string;
  onBook: () => void;
}

const SEEN_KEY = 'nailartistry_welcome_seen';
const DELAY_MS = 25_000;

/**
 * «Впервые у нас?» — деликатно: только гостям, один раз (запоминается в браузере),
 * через 25 секунд или после прокрутки на полстраницы; не поверх окна записи. Esc и клик мимо закрывают.
 */
export const WelcomePopup: React.FC<WelcomePopupProps> = ({ percent, enabled, title, text, book, later, closeLabel, onBook }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const { isBookingModalOpen } = useBooking();
  const [open, setOpen] = useState(false);
  useBackClose(open, () => setOpen(false));
  const fired = useRef(false);

  useEffect(() => {
    if (!enabled || percent <= 0 || isLoading || isAuthenticated) return;
    if (safeGet(SEEN_KEY)) return;
    const show = () => {
      if (fired.current) return;
      fired.current = true;
      safeSet(SEEN_KEY, '1');
      setOpen(true);
    };
    const timer = window.setTimeout(show, DELAY_MS);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max > 0.5) show();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [enabled, percent, isAuthenticated, isLoading]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open || isBookingModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[57] flex items-end sm:items-center justify-center p-3 sm:p-6 bg-[var(--overlay)] backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={() => setOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-[28px] bg-[var(--card)] p-7 sm:p-9 overflow-hidden"
      >
        <div
          className="pointer-events-none absolute -right-20 -top-20 w-64 h-64 rounded-full opacity-40"
          style={{ background: 'radial-gradient(circle, var(--blush), transparent 70%)' }}
        />
        <button
          onClick={() => setOpen(false)}
          aria-label={closeLabel}
          className="absolute top-4 right-4 w-9 h-9 rounded-xl hover:bg-[var(--almond)] flex items-center justify-center text-[var(--text-muted)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
        <p className="relative font-serif text-6xl sm:text-7xl text-[var(--accent)] leading-none">−{percent}%</p>
        <h3 className="relative font-serif text-3xl sm:text-4xl text-[var(--text)] mt-4">{title}</h3>
        <p className="relative text-sm text-[var(--text-muted)] mt-3 leading-relaxed">{text(percent)}</p>
        <div className="relative mt-7 flex flex-wrap gap-2">
          <button
            onClick={() => {
              setOpen(false);
              onBook();
            }}
            className="px-6 py-3.5 rounded-2xl neon text-sm font-medium cursor-pointer"
          >
            {book}
          </button>
          <button
            onClick={() => setOpen(false)}
            className="px-5 py-3.5 rounded-2xl text-sm text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--almond)] cursor-pointer"
          >
            {later}
          </button>
        </div>
      </div>
    </div>
  );
};
