import React, { useEffect, useRef, useState } from 'react';
import { HomeBanner } from '../../types/database';
import { useI18n, pickLang } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { useBooking } from '../../context/BookingContext';
import { useHolidayTheme } from '../../context/HolidayThemeContext';
import { Container, SectionCard } from '../ui/Editorial';
import { MapPin } from 'lucide-react';
import { RingButton } from './RingButton';
import { holidayPalette } from '../../lib/holidayStyle';
import { openStatus } from '../../lib/location';
import { tashkentNow } from '../../lib/tashkentTime';

interface HeroSectionProps {
  banners?: HomeBanner[];
  onCalculate: () => void;
  /** Адрес и часы салона — плашка «Как добраться» ведёт к разделу с картой */
  address?: string;
  hours?: string;
  onFind?: () => void;
  /** Скидка на первый визит, % (0 — на кольце текст про онлайн-запись) */
  firstVisitPercent?: number;
}

/** Фото по умолчанию, пока в админке не загружены баннеры главной */
const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=85';

export const HeroSection: React.FC<HeroSectionProps> = ({ banners = [], onCalculate, address, hours, onFind, firstVisitPercent = 0 }) => {
  const { language } = useI18n();
  const c = getHomeCopy(language);
  const status = openStatus(hours, tashkentNow().time);
  const { openBookingModal } = useBooking();
  const { themeButtonText, themeTitle, holidayTheme } = useHolidayTheme();
  const glyph = holidayPalette(holidayTheme?.decor, 'light')?.glyph || '✦';

  const photos = banners.filter((b) => b.imageUrl);
  const [index, setIndex] = useState(0);

  // Баннеры из админки плавно сменяют друг друга в арке
  useEffect(() => {
    if (photos.length <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % photos.length), 6000);
    return () => clearInterval(timer);
  }, [photos.length]);

  const active = photos[index % Math.max(photos.length, 1)];
  const activeSrc = active?.imageUrl || FALLBACK_PHOTO;

  // Лупа: круг с увеличенным фрагментом фото ходит за курсором (только мышь/тачпад)
  const archRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const [lensOn, setLensOn] = useState(false);
  const ZOOM = 2.2;
  const LENS_R = 85;

  // Параллакс: фото в арке чуть отстаёт от прокрутки (увеличено на PARALLAX_SCALE, чтобы не было краёв)
  const parallaxRef = useRef<HTMLDivElement>(null);
  const parallaxY = useRef(0);
  const PARALLAX_SCALE = 1.12;
  useEffect(() => {
    const layer = parallaxRef.current;
    const arch = archRef.current;
    if (!layer || !arch) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const update = () => {
      const r = arch.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const shift = (window.innerHeight / 2 - (r.top + r.height / 2)) * 0.08;
      const y = Math.max(-36, Math.min(36, shift));
      parallaxY.current = y;
      layer.style.transform = `translate3d(0, ${y}px, 0) scale(${PARALLAX_SCALE})`;
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const moveLens = (e: React.PointerEvent<HTMLDivElement>) => {
    const arch = archRef.current;
    const lens = lensRef.current;
    if (!arch || !lens) return;
    const img = arch.querySelector<HTMLImageElement>('img.opacity-100') ?? arch.querySelector('img');
    const rect = arch.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    // Точка под курсором в координатах фото с учётом параллакса (сдвиг и увеличение слоя)
    const S = parallaxRef.current?.style.transform ? PARALLAX_SCALE : 1;
    const px = rect.width / 2 + (x - rect.width / 2) / S;
    const py = rect.height / 2 + (y - parallaxY.current - rect.height / 2) / S;
    // Учитываем object-cover: фото масштабировано и обрезано по центру
    const nw = img?.naturalWidth || rect.width;
    const nh = img?.naturalHeight || rect.height;
    const scale = Math.max(rect.width / nw, rect.height / nh);
    const dw = nw * scale;
    const dh = nh * scale;
    const ox = (rect.width - dw) / 2;
    const oy = (rect.height - dh) / 2;
    lens.style.left = `${x}px`;
    lens.style.top = `${y}px`;
    lens.style.backgroundSize = `${dw * ZOOM}px ${dh * ZOOM}px`;
    lens.style.backgroundPosition = `${-((px - ox) * ZOOM - LENS_R)}px ${-((py - oy) * ZOOM - LENS_R)}px`;
  };
  const cardTitle = active ? pickLang(language, active.title, active.title_uz, active.title_en) : '';
  const cardSub = active ? pickLang(language, active.subtitle, active.subtitle_uz, active.subtitle_en) : '';

  return (
    <SectionCard id="hero" tint className="overflow-hidden" innerClassName="pt-10 pb-16 md:pt-16 md:pb-20">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Текст */}
          <div className="lg:col-span-7 space-y-7">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[var(--almond)] text-xs tracking-wider uppercase text-[var(--text-muted)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--sage)]" />
              {c.heroBadge}
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl md:text-[62px] leading-[1.08] text-[var(--text)] font-normal">
              {c.heroTitleStart}
              <span className="italic text-[var(--accent)]">{c.heroTitleAccent}</span>
              {c.heroTitleEnd}
            </h1>

            <p className="text-[var(--text-muted)] text-base md:text-lg leading-relaxed max-w-xl font-light">
              {c.heroText}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                data-magnetic
                onClick={() => openBookingModal()}
                className="px-8 py-4 rounded-full neon text-sm font-medium tracking-wide cursor-pointer"
              >
                {themeButtonText || c.heroCtaBook}
              </button>
              <button
                data-magnetic
                onClick={onCalculate}
                className="px-7 py-4 rounded-full hairline hover:bg-[var(--almond)] text-[var(--text)] text-sm font-medium transition-colors duration-300 cursor-pointer"
              >
                {c.heroCtaCalc}
              </button>
            </div>

            {address && onFind && (
              <button
                onClick={onFind}
                className="group inline-flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 rounded-2xl bg-[var(--card)] text-left text-sm text-[var(--text)] hover:bg-[var(--almond)] transition-colors cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <span>{address}</span>
                {status && (
                  <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                    <span className={`w-1.5 h-1.5 rounded-full ${status.open ? 'bg-[var(--sage)]' : 'bg-[var(--text-muted)]'}`} />
                    {status.open ? c.findOpenNow(status.until) : c.findClosedNow(status.from)}
                  </span>
                )}
                <span className="text-[var(--accent)] inline-flex items-center gap-1">
                  {c.findHeroChip}
                  <span className="transition-transform group-hover:translate-x-0.5">→</span>
                </span>
              </button>
            )}

            <div className="pt-8 grid grid-cols-3 gap-6 hairline-t max-w-lg">
              {c.heroFacts.map((fact) => (
                <div key={fact.label}>
                  <p className="font-serif text-2xl md:text-3xl text-[var(--text)]">{fact.value}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-1">{fact.label}</p>
                </div>
              ))}
            </div>

            <button
              onClick={() =>
                document.getElementById('philosophy')?.scrollIntoView({
                  behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
                })
              }
              className="hidden md:inline-flex items-center gap-3 pt-2 text-xs uppercase tracking-[0.18em] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer group"
            >
              <span className="relative w-5 h-8 rounded-full border border-current flex justify-center" aria-hidden="true">
                <span className="scroll-dot absolute top-1.5 w-1 h-1.5 rounded-full bg-[var(--accent)]" />
              </span>
              {c.scrollHint}
            </button>
          </div>

          {/* Арочное фото */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md">
              <div
                ref={archRef}
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'mouse') return;
                  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                  moveLens(e);
                  setLensOn(true);
                }}
                onPointerMove={(e) => e.pointerType === 'mouse' && moveLens(e)}
                onPointerLeave={() => setLensOn(false)}
                className={`arch-top overflow-hidden bg-[var(--almond)] aspect-[4/5] relative ${lensOn ? 'cursor-none' : ''}`}
              >
                <div ref={parallaxRef} className="absolute inset-0 will-change-transform">
                {photos.length > 0 ? (
                  photos.map((b, i) => (
                    <img
                      key={b.id}
                      src={b.imageUrl}
                      alt={pickLang(language, b.title, b.title_uz, b.title_en) || 'NailArtistry'}
                      className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                        i === index % photos.length ? 'opacity-100' : 'opacity-0'
                      }`}
                      loading={i === 0 ? 'eager' : 'lazy'}
                    />
                  ))
                ) : (
                  <img
                    src={FALLBACK_PHOTO}
                    alt="Нюдовый маникюр"
                    className="w-full h-full object-cover"
                  />
                )}
                </div>
                <div
                  ref={lensRef}
                  className="hero-lens"
                  aria-hidden="true"
                  style={{
                    backgroundImage: `url("${activeSrc}")`,
                    opacity: lensOn ? 1 : 0,
                    transform: `scale(${lensOn ? 1 : 0.6})`,
                  }}
                />
              </div>

              <RingButton
                text={
                  holidayTheme && themeTitle
                    ? `${themeTitle} ${glyph} ${themeButtonText || c.ringBook} ${glyph} `
                    : firstVisitPercent > 0
                    ? c.ringText(firstVisitPercent)
                    : c.ringTextNoDiscount
                }
                label={c.ringBook}
                onClick={() => openBookingModal()}
                className="!absolute right-1 sm:-right-12 -top-4 sm:top-[12%] z-10 !w-28 !h-28 sm:!w-44 sm:!h-44 shadow-[0_18px_40px_rgba(44,42,41,0.14)]"
              />

              <div className="absolute -bottom-6 -left-2 sm:-left-8 bg-[var(--card)] p-4 sm:p-5 rounded-2xl max-w-[240px] shadow-[0_12px_30px_rgba(44,42,41,0.08)]">
                {!cardTitle && (
                  <p className="text-[11px] uppercase tracking-widest text-[var(--text-muted)] mb-1">{c.heroCardEyebrow}</p>
                )}
                <p className="font-serif text-lg text-[var(--text)] leading-snug">{cardTitle || c.heroCardText}</p>
                {cardSub && <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-2">{cardSub}</p>}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </SectionCard>
  );
};
