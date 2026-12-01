import React, { useEffect, useState } from 'react';
import { HomeBanner } from '../../types/database';
import { useI18n, pickLang } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { useBooking } from '../../context/BookingContext';
import { useHolidayTheme } from '../../context/HolidayThemeContext';
import { Container } from '../ui/Editorial';

interface HeroSectionProps {
  banners?: HomeBanner[];
  onCalculate: () => void;
}

/** Фото по умолчанию, пока в админке не загружены баннеры главной */
const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=85';

export const HeroSection: React.FC<HeroSectionProps> = ({ banners = [], onCalculate }) => {
  const { language } = useI18n();
  const c = getHomeCopy(language);
  const { openBookingModal } = useBooking();
  const { themeButtonText } = useHolidayTheme();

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
  const cardTitle = active ? pickLang(language, active.title, active.title_uz, active.title_en) : '';
  const cardSub = active ? pickLang(language, active.subtitle, active.subtitle_uz, active.subtitle_en) : '';

  return (
    <section id="hero" className="pt-8 pb-20 md:pt-16 md:pb-28 overflow-hidden">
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
                onClick={() => openBookingModal()}
                className="px-8 py-4 rounded-full neon text-sm font-medium tracking-wide cursor-pointer"
              >
                {themeButtonText || c.heroCtaBook}
              </button>
              <button
                onClick={onCalculate}
                className="px-7 py-4 rounded-full hairline hover:bg-[var(--almond)] text-[var(--text)] text-sm font-medium transition-colors duration-300 cursor-pointer"
              >
                {c.heroCtaCalc}
              </button>
            </div>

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
              <div className="arch-top overflow-hidden bg-[var(--almond)] aspect-[4/5] img-zoom-wrap hairline relative">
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

              <div className="absolute -bottom-6 -left-2 sm:-left-8 bg-[var(--frost-top)] backdrop-blur-md p-4 sm:p-5 rounded-2xl hairline max-w-[240px]">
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
    </section>
  );
};
