import React, { useEffect, useMemo, useState } from 'react';
import { CalendarPlus, Copy, Gift, Share2 } from 'lucide-react';
import { LoyaltyData, ReferralData } from '../../types/database';
import { useI18n } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { sectionCounter } from '../../lib/homeSections';
import { tashkentNow } from '../../lib/tashkentTime';
import { useAuth } from '../../context/AuthContext';
import { useBooking } from '../../context/BookingContext';
import { fetchMyAppointments, getMyLoyalty, getMyReferral, subscribeToLoyaltyChanges } from '../../lib/supabase';
import { Container, Reveal, SectionCard, SectionHeading } from '../ui/Editorial';
import { isNativeApp } from '../../lib/native';

interface ClubSectionProps {
  onOpenProfile: () => void;
}

const WEEKS = [2, 3, 4, 5];
/** Запись в окне бронирования доступна на 14 дней вперёд */
const BOOKING_WINDOW_DAYS = 13;

/** YYYY-MM-DD → дата в полдень UTC (без сдвигов часовых поясов) */
const parseDay = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12));
};
const toDay = (dt: Date) => dt.toISOString().slice(0, 10);
const addDays = (s: string, n: number) => toDay(new Date(parseDay(s).getTime() + n * 86_400_000));
const diffDays = (a: string, b: string) => Math.round((parseDay(a).getTime() - parseDay(b).getTime()) / 86_400_000);

/** Файл календаря (.ics) с событием на весь день и напоминанием за день */
function downloadIcs(date: string, title: string, details: string) {
  const d = date.replace(/-/g, '');
  const end = addDays(date, 1).replace(/-/g, '');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const esc = (v: string) => v.replace(/[\\,;]/g, (m) => `\\${m}`).replace(/\n/g, '\\n');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NailArtistry//Booking reminder//RU',
    'BEGIN:VEVENT',
    `UID:${d}-${Math.random().toString(36).slice(2)}@nailartistry`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${d}`,
    `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${esc(title)}`,
    `DESCRIPTION:${esc(details)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc(title)}`,
    'TRIGGER:-P1D',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `nailartistry-${date}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Карта лояльности: штампы визитов до скидки + приглашение подруг */
const LoyaltyCard: React.FC<{ onOpenProfile: () => void }> = ({ onOpenProfile }) => {
  const { language } = useI18n();
  const c = getHomeCopy(language);
  const { isAuthenticated } = useAuth();
  const [loyalty, setLoyalty] = useState<LoyaltyData | null>(null);
  const [referral, setReferral] = useState<ReferralData | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoyalty(null);
      setReferral(null);
      setLoaded(true);
      return;
    }
    const load = () =>
      Promise.all([getMyLoyalty(), getMyReferral()]).then(([l, r]) => {
        setLoyalty(l.loyalty);
        setReferral(r.referral);
        setLoaded(true);
      });
    load();
    return subscribeToLoyaltyChanges(load);
  }, [isAuthenticated]);

  const every = Math.max(1, loyalty?.every || 5);
  // Гостю — пустая карточка штампов (без чужого «прогресса»)
  const until = loyalty ? Math.max(0, loyalty.visits_until_discount) : every;
  const filled = until === 0 ? every : every - until;
  const link = referral?.code
    ? `${window.location.origin}${import.meta.env.BASE_URL}?ref=${encodeURIComponent(referral.code)}`
    : '';

  const share = async () => {
    if (!link) return;
    const text = c.loyaltyInvite(referral?.new_percent || 10);
    if (navigator.share) {
      try {
        await navigator.share({ title: 'NailArtistry', text, url: link });
        return;
      } catch {
        /* отменено — копируем */
      }
    }
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* нет доступа к буферу */
    }
  };

  const guest = !isAuthenticated;
  const off = isAuthenticated && loaded && (!loyalty || !loyalty.enabled);

  return (
    <div className="rounded-3xl bg-[var(--inverse)] text-[var(--on-inverse)] p-6 sm:p-8 flex flex-col lg:min-h-[360px] relative overflow-hidden">
      <div
        className="pointer-events-none absolute -right-16 -top-16 w-56 h-56 rounded-full opacity-30"
        style={{ background: 'radial-gradient(circle, var(--accent), transparent 70%)' }}
      />
      <p className="relative text-xs uppercase tracking-[0.18em] opacity-70">{c.loyaltyTitle}</p>

      {/* Штампы */}
      <div className="relative mt-6 flex flex-wrap gap-2.5" aria-hidden={guest}>
        {Array.from({ length: Math.min(every, 12) }, (_, i) => {
          const isLast = i === Math.min(every, 12) - 1;
          const on = i < filled;
          return (
            <span
              key={i}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors duration-500 ${
                on ? 'bg-[var(--accent)] text-[var(--inverse)]' : 'border border-current opacity-40'
              }`}
              style={{ transitionDelay: `${i * 60}ms` }}
            >
              {isLast ? <Gift className="w-4 h-4" /> : on ? <span className="w-2 h-2 rounded-full bg-current" /> : null}
            </span>
          );
        })}
      </div>

      <div className="relative mt-auto pt-8">
        {guest ? (
          <>
            <p className="text-sm opacity-80 leading-relaxed max-w-sm">{c.loyaltyGuest}</p>
            <button
              onClick={onOpenProfile}
              className="mt-5 px-6 py-3.5 rounded-2xl bg-[var(--on-inverse)] text-[var(--inverse)] text-sm font-medium hover:opacity-90 cursor-pointer"
            >
              {c.loyaltyLogin}
            </button>
          </>
        ) : off ? (
          <p className="text-sm opacity-80">{c.loyaltyOff}</p>
        ) : loyalty ? (
          <>
            <p className="font-serif text-3xl sm:text-4xl leading-tight">
              {until === 0 ? c.loyaltyReady(loyalty.percent) : c.loyaltyLeft(until, loyalty.percent)}
            </p>
            <p className="text-xs opacity-60 mt-2">{c.loyaltyVisits(loyalty.visits)}</p>
          </>
        ) : (
          <div className="h-10 w-2/3 rounded-xl bg-white/10 animate-pulse" />
        )}

        {referral?.enabled && link && (
          <div className="mt-6 pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs opacity-80 max-w-[60%]">{c.loyaltyInvite(referral.new_percent)}</p>
            <button
              onClick={share}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs inline-flex items-center gap-2 cursor-pointer"
            >
              {typeof navigator !== 'undefined' && 'share' in navigator ? <Share2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? c.loyaltyCopied : c.loyaltyCopy}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/** «Когда на коррекцию»: дата следующего визита, календарь и запись */
const NextVisitCard: React.FC = () => {
  const { language } = useI18n();
  const c = getHomeCopy(language);
  const { isAuthenticated } = useAuth();
  const { openBookingModal } = useBooking();
  const today = tashkentNow().date;
  const [last, setLast] = useState<string>(today);
  const [auto, setAuto] = useState(false);
  const [weeks, setWeeks] = useState(3);

  // Для вошедших — дата последнего завершённого визита из истории
  useEffect(() => {
    if (!isAuthenticated) {
      setAuto(false);
      return;
    }
    fetchMyAppointments().then((list) => {
      const done = list
        .filter((a) => a.status === 'completed' || (a.status !== 'cancelled' && a.appointment_date < today))
        .map((a) => a.appointment_date)
        .sort()
        .pop();
      if (done) {
        setLast(done);
        setAuto(true);
      }
    });
  }, [isAuthenticated, today]);

  const next = addDays(last, weeks * 7);
  const inDays = diffDays(next, today);
  const locale = language === 'ru' ? 'ru-RU' : language === 'uz' ? 'uz-UZ' : 'en-US';
  const nextLabel = useMemo(
    () => parseDay(next).toLocaleDateString(locale, { day: 'numeric', month: 'long', weekday: 'short', timeZone: 'UTC' }),
    [next, locale]
  );
  const googleUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    c.nextEventTitle
  )}&dates=${next.replace(/-/g, '')}/${addDays(next, 1).replace(/-/g, '')}&details=${encodeURIComponent(c.nextSub)}`;

  const book = () => {
    const target = inDays < 0 ? today : next;
    const within = diffDays(target, today) <= BOOKING_WINDOW_DAYS;
    openBookingModal(undefined, undefined, within ? target : undefined);
  };

  const chip = (active: boolean) =>
    `px-3.5 py-2 rounded-xl text-[13px] tabular-nums transition-colors cursor-pointer ${
      active ? 'bg-[var(--text)] text-[var(--bg)]' : 'bg-[var(--card)] text-[var(--text-2)] hover:text-[var(--text)]'
    }`;

  return (
    <div className="rounded-3xl bg-[var(--card-tint)] p-6 sm:p-8 flex flex-col lg:min-h-[360px]">
      <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">{c.nextTitle}</p>
      <p className="text-sm text-[var(--text-muted)] mt-3 leading-relaxed max-w-sm">{c.nextSub}</p>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="block text-xs text-[var(--text-muted)] mb-2">
            {c.nextLast}
            {auto && <span className="text-[var(--accent)]"> · {c.nextLastAuto}</span>}
          </span>
          <input
            type="date"
            value={last}
            max={today}
            onChange={(e) => {
              if (e.target.value) {
                setLast(e.target.value);
                setAuto(false);
              }
            }}
            className="w-full px-4 py-3 rounded-xl bg-[var(--card)] text-sm text-[var(--text)] border border-transparent focus:outline-none focus:border-[var(--accent)]"
          />
        </label>
        <div>
          <span className="block text-xs text-[var(--text-muted)] mb-2">{c.nextEvery}</span>
          <div className="flex flex-wrap gap-1.5">
            {WEEKS.map((w) => (
              <button key={w} onClick={() => setWeeks(w)} className={chip(weeks === w)}>
                {c.nextWeeks(w)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-auto pt-8">
        <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">{c.nextDate}</p>
        <p className="font-serif text-4xl sm:text-5xl text-[var(--text)] mt-2 first-letter:uppercase">{nextLabel}</p>
        <p className={`text-sm mt-1 ${inDays < 0 ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`}>
          {inDays < 0 ? c.nextOverdue : c.nextIn(inDays)}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button data-magnetic onClick={book} className="px-5 py-3 rounded-xl neon text-sm font-medium cursor-pointer">
            {c.nextBook}
          </button>
          {!isNativeApp() && <button
            onClick={() => downloadIcs(next, c.nextEventTitle, c.nextSub)}
            className="px-4 py-3 rounded-xl hairline text-sm text-[var(--text)] hover:bg-[var(--card)] inline-flex items-center gap-2 cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4" />
            {c.nextCalendar}
          </button>}
          <a
            href={googleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-3 rounded-xl hairline text-sm text-[var(--text)] hover:bg-[var(--card)]"
          >
            {c.nextGoogle}
          </a>
        </div>
      </div>
    </div>
  );
};

/** Клуб: карта лояльности и «когда на коррекцию» */
export const ClubSection: React.FC<ClubSectionProps> = ({ onOpenProfile }) => {
  const { language } = useI18n();
  const c = getHomeCopy(language);
  return (
    <SectionCard id="club">
      <Container>
        <Reveal className="mb-10">
          <SectionHeading counter={sectionCounter('club')} eyebrow={c.clubEyebrow} title={c.clubTitle} accent={c.clubAccent} />
        </Reveal>
        <Reveal className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
          <LoyaltyCard onOpenProfile={onOpenProfile} />
          <NextVisitCard />
        </Reveal>
      </Container>
    </SectionCard>
  );
};
