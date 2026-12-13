import React, { useEffect, useRef, useState } from 'react';
import { Check, Gift, X } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { sectionCounter } from '../../lib/homeSections';
import { useAuth } from '../../context/AuthContext';
import { requestGiftCertificate } from '../../lib/supabase';
import { parseSupabaseError } from '../../lib/errorUtils';
import { PhoneAuthForm } from '../common/PhoneAuthForm';
import { Container, Reveal, SectionCard, SectionHeading, formatSum } from '../ui/Editorial';
import { useBackClose } from '../../lib/backStack';

type Design = 'nude' | 'marble' | 'night' | 'holiday';

const AMOUNTS = [100000, 200000, 300000, 500000];
const MIN_AMOUNT = 50000;

/** Оформление открытки: фон, цвет текста, акцент */
const DESIGNS: Record<Design, { bg: string; text: string; muted: string; accent: string; swatch: string }> = {
  nude: {
    bg: 'linear-gradient(135deg, #F6EAE2 0%, #E8CFC3 100%)',
    text: '#2C2A29',
    muted: 'rgba(44,42,41,0.6)',
    accent: '#A9786A',
    swatch: '#EBD8CE',
  },
  marble: {
    bg: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='250'%3E%3Cg fill='none' stroke='%23cfc8c0' stroke-width='1.2' opacity='0.7'%3E%3Cpath d='M-20 60 C 80 20 140 120 240 70 S 380 40 430 90'/%3E%3Cpath d='M-20 170 C 60 140 160 220 260 160 S 360 120 430 180' stroke-width='0.8'/%3E%3Cpath d='M120 -10 C 140 60 90 120 150 260' stroke-width='0.6'/%3E%3C/g%3E%3C/svg%3E") center/cover, linear-gradient(135deg, #FFFFFF 0%, #EFEBE6 100%)`,
    text: '#2C2A29',
    muted: 'rgba(44,42,41,0.55)',
    accent: '#B08D57',
    swatch: '#F3F0EC',
  },
  night: {
    bg: 'radial-gradient(120% 120% at 80% 0%, #2E3850 0%, #141821 60%)',
    text: '#F3EFEA',
    muted: 'rgba(243,239,234,0.6)',
    accent: '#D7A496',
    swatch: '#2A2522',
  },
  holiday: {
    bg: `radial-gradient(circle at 20% 30%, rgba(255,255,255,0.35) 0 2px, transparent 3px), radial-gradient(circle at 70% 20%, rgba(255,255,255,0.3) 0 1.5px, transparent 2.5px), radial-gradient(circle at 85% 75%, rgba(255,255,255,0.3) 0 2px, transparent 3px), radial-gradient(circle at 40% 80%, rgba(255,255,255,0.25) 0 1.5px, transparent 2.5px), linear-gradient(135deg, #C08C7D 0%, #8E5F52 100%)`,
    text: '#FFFFFF',
    muted: 'rgba(255,255,255,0.75)',
    accent: '#FFE8DC',
    swatch: '#A9786A',
  },
};

interface GiftSectionProps {
  onOpenProfile: () => void;
}

/** Конструктор подарочного сертификата: живая открытка + заявка (оплата в студии, код — в профиле). */
export const GiftSection: React.FC<GiftSectionProps> = ({ onOpenProfile }) => {
  const { t, language } = useI18n();
  const c = getHomeCopy(language);
  const { isAuthenticated } = useAuth();

  const [design, setDesign] = useState<Design>('nude');
  const [amount, setAmount] = useState<number>(300000);
  const [custom, setCustom] = useState('');
  const [isCustom, setIsCustom] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [wish, setWish] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  useBackClose(authOpen, () => setAuthOpen(false));
  const pendingSubmit = useRef(false);

  const finalAmount = isCustom ? Number(custom.replace(/\D/g, '')) || 0 : amount;
  const d = DESIGNS[design];

  // 3D-наклон открытки за курсором
  const cardRef = useRef<HTMLDivElement>(null);
  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${px * 10}deg) rotateX(${-py * 10}deg)`;
    el.style.setProperty('--shine-x', `${(px + 0.5) * 100}%`);
    el.style.setProperty('--shine-y', `${(py + 0.5) * 100}%`);
  };
  const untilt = () => {
    if (cardRef.current) cardRef.current.style.transform = '';
  };

  const submit = async () => {
    setError(null);
    if (finalAmount < MIN_AMOUNT) {
      setError(t.giftAmountInvalid);
      return;
    }
    if (!isAuthenticated) {
      pendingSubmit.current = true;
      setAuthOpen(true);
      return;
    }
    setSending(true);
    const note = `${c.giftDesign}: ${c.giftDesigns[design]}`;
    const res = await requestGiftCertificate({
      amount: finalAmount,
      recipientName: name.trim() || null,
      recipientPhone: phone.trim() || null,
      message: wish.trim() ? `${wish.trim()}\n— ${note}` : note,
    });
    setSending(false);
    if (res.success) setDone(true);
    else setError(res.error ? parseSupabaseError(res.error, language) : t.genericError);
  };

  // После входа — отправить заявку, которую клиент уже собрал
  useEffect(() => {
    if (isAuthenticated && pendingSubmit.current) {
      pendingSubmit.current = false;
      setAuthOpen(false);
      submit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const chip = (active: boolean) =>
    `px-3.5 py-2 rounded-xl text-[13px] transition-colors cursor-pointer ${
      active ? 'bg-[var(--text)] text-[var(--bg)]' : 'bg-[var(--card-tint)] text-[var(--text-2)] hover:text-[var(--text)]'
    }`;
  const input =
    'w-full px-4 py-3 rounded-xl bg-[var(--card-tint)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] border border-transparent focus:outline-none focus:border-[var(--accent)]';

  return (
    <SectionCard id="gift">
      <Container>
        <Reveal className="mb-10">
          <SectionHeading counter={sectionCounter('gift')} eyebrow={c.giftEyebrow} title={c.giftTitle} accent={c.giftAccent} />
          <p className="text-sm text-[var(--text-muted)] mt-5 max-w-xl leading-relaxed">{c.giftSub}</p>
        </Reveal>

        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Открытка */}
          <div className="lg:col-span-6 lg:sticky lg:top-28" onPointerMove={tilt} onPointerLeave={untilt}>
            <div
              ref={cardRef}
              className="relative aspect-[1.6/1] rounded-[28px] overflow-hidden p-6 sm:p-8 flex flex-col justify-between shadow-[0_30px_60px_rgba(44,42,41,0.18)] transition-transform duration-300 ease-out will-change-transform"
              style={{ background: d.bg, color: d.text }}
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-60 mix-blend-soft-light"
                style={{ background: 'radial-gradient(circle at var(--shine-x, 30%) var(--shine-y, 20%), rgba(255,255,255,0.7), transparent 45%)' }}
              />
              <div className="relative flex items-start justify-between gap-4">
                <span className="font-serif text-2xl sm:text-3xl leading-none">
                  Nail<span className="italic" style={{ color: d.accent }}>Artistry</span>
                </span>
                <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-right" style={{ color: d.muted }}>
                  {c.giftCardLabel}
                </span>
              </div>
              <div className="relative">
                <p className="font-serif text-4xl sm:text-6xl leading-none tabular-nums">
                  {formatSum(Math.max(finalAmount, 0), t.currency)}
                </p>
                {name.trim() && (
                  <p className="font-serif italic text-xl sm:text-2xl mt-3" style={{ color: d.accent }}>
                    {c.giftCardFrom} {name.trim()}
                  </p>
                )}
                {wish.trim() && (
                  <p className="text-xs sm:text-sm mt-2 line-clamp-2 max-w-[90%]" style={{ color: d.muted }}>
                    {wish.trim()}
                  </p>
                )}
              </div>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-5">{c.giftHow}</p>
          </div>

          {/* Форма */}
          <div className="lg:col-span-6">
            {done ? (
              <div className="rounded-3xl bg-[var(--card-tint)] p-8 animate-fade-in">
                <span className="w-12 h-12 rounded-2xl neon flex items-center justify-center mb-5">
                  <Check className="w-5 h-5" />
                </span>
                <p className="text-[var(--text)] leading-relaxed">{t.requestGiftSuccessNotice}</p>
                <button
                  onClick={onOpenProfile}
                  className="mt-6 px-6 py-3.5 rounded-2xl hairline text-sm text-[var(--text)] hover:bg-[var(--almond)] cursor-pointer"
                >
                  {t.navProfile}
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)] mb-3">{c.giftDesign}</p>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(DESIGNS) as Design[]).map((k) => (
                      <button key={k} onClick={() => setDesign(k)} className={`${chip(design === k)} inline-flex items-center gap-2`}>
                        <span className="w-3.5 h-3.5 rounded-full ring-1 ring-black/10" style={{ background: DESIGNS[k].swatch }} />
                        {c.giftDesigns[k]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)] mb-3">{c.giftAmount}</p>
                  <div className="flex flex-wrap gap-2">
                    {AMOUNTS.map((a) => (
                      <button
                        key={a}
                        onClick={() => {
                          setAmount(a);
                          setIsCustom(false);
                        }}
                        className={`${chip(!isCustom && amount === a)} tabular-nums`}
                      >
                        {formatSum(a, t.currency)}
                      </button>
                    ))}
                    <button onClick={() => setIsCustom(true)} className={chip(isCustom)}>
                      {c.giftOther}
                    </button>
                  </div>
                  {isCustom && (
                    <input
                      autoFocus
                      inputMode="numeric"
                      value={custom}
                      onChange={(e) => setCustom(e.target.value.replace(/[^\d\s]/g, ''))}
                      placeholder={formatSum(MIN_AMOUNT, t.currency)}
                      className={`${input} mt-3 max-w-xs tabular-nums`}
                    />
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="block text-xs uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2">{c.giftTo}</span>
                    <input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder={c.giftToPlaceholder} className={input} />
                  </label>
                  <label className="block">
                    <span className="block text-xs uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2 truncate">{c.giftPhone}</span>
                    <input value={phone} inputMode="tel" maxLength={20} onChange={(e) => setPhone(e.target.value)} placeholder="+998" className={input} />
                  </label>
                </div>

                <label className="block">
                  <span className="block text-xs uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2">{c.giftWish}</span>
                  <textarea
                    value={wish}
                    maxLength={140}
                    rows={2}
                    onChange={(e) => setWish(e.target.value)}
                    placeholder={c.giftWishPlaceholder}
                    className={`${input} resize-none`}
                  />
                </label>

                {error && <p className="text-sm text-rose-600">{error}</p>}
                {!isAuthenticated && <p className="text-xs text-[var(--text-muted)]">{c.giftLoginFirst}</p>}

                <button
                  data-magnetic
                  onClick={submit}
                  disabled={sending}
                  className="px-7 py-4 rounded-2xl neon text-sm font-medium cursor-pointer inline-flex items-center gap-3"
                >
                  <Gift className="w-4 h-4" />
                  {sending ? '…' : c.giftSend}
                </button>
              </div>
            )}
          </div>
        </Reveal>
      </Container>

      {authOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--overlay)] backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            pendingSubmit.current = false;
            setAuthOpen(false);
          }}
        >
          <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-md glass-panel rounded-3xl p-6 sm:p-8 animate-fade-in">
            <button
              onClick={() => {
                pendingSubmit.current = false;
                setAuthOpen(false);
              }}
              aria-label={c.close}
              className="absolute top-4 right-4 w-9 h-9 rounded-xl hover:bg-[var(--almond)] flex items-center justify-center text-[var(--text-muted)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <p className="text-sm text-[var(--text-2)] mb-5 pr-8">{c.giftLoginFirst}</p>
            <PhoneAuthForm />
          </div>
        </div>
      )}
    </SectionCard>
  );
};
