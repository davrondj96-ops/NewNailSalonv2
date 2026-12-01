import React, { useState, useEffect, useRef } from 'react';
import { 
  Calendar, 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Clock, 
  Award,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Service, Master, HomeBanner } from '../../types/database';
import { useI18n, pickLang } from '../../lib/i18n';
import { useBooking } from '../../context/BookingContext';
import { useHolidayTheme } from '../../context/HolidayThemeContext';
import { HolidayCornerRibbon } from '../common/HolidayCornerRibbon';
import { calculateHolidayPrice } from '../../lib/supabase';

interface HeroSectionProps {
  banners?: HomeBanner[];
  services: Service[];
  masters: Master[];
  onExploreInspo: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ 
  banners = [], 
  services, 
  masters, 
  onExploreInspo 
}) => {
  const { t, language } = useI18n();
  const { openBookingModal } = useBooking();
  const { holidayTheme, themeButtonText } = useHolidayTheme();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Touch and pointer tracking for swipe gestures (~40px threshold)
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  // Check prefers-reduced-motion
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Reset index if banners array changes
  useEffect(() => {
    if (currentIndex >= banners.length && banners.length > 0) {
      setCurrentIndex(0);
    }
  }, [banners.length, currentIndex]);

  // Pause on hidden tab
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsPaused(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Autoplay every 5s unless reducedMotion or paused
  useEffect(() => {
    if (reducedMotion || isPaused || banners.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [reducedMotion, isPaused, banners.length]);

  const handlePrev = () => {
    if (banners.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleNext = () => {
    if (banners.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    }
  };

  // Touch handlers
  const onTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    setIsPaused(false);
    if (touchStartX.current === null) return;
    const clientX = e.changedTouches[0].clientX;
    const clientY = e.changedTouches[0].clientY;
    const diffX = touchStartX.current - clientX;
    const diffY = touchStartY.current !== null ? Math.abs(touchStartY.current - clientY) : 0;

    // Threshold ~40px and horizontal movement dominant
    if (Math.abs(diffX) > 40 && Math.abs(diffX) > diffY) {
      if (diffX > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  const featuredService = services[0] || null;
  const featuredMaster = masters[0] || null;

  const formatPrice = (p: number) => new Intl.NumberFormat('ru-RU').format(p);
  const getServiceName = (s: Service) => s.name;

  const hasBanners = banners && banners.length > 0;

  return (
    <section className="relative overflow-hidden pt-4 pb-10 lg:py-14">
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Copy */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            
            {/* Kicker tag with Neon Dot */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass text-xs font-medium mb-6 shadow-sm">
              <span className="neon-dot !w-2 !h-2" />
              <span className="tracking-wider uppercase text-[10px] sm:text-[11px] font-bold text-[var(--text)]">{t.heroKicker}</span>
              <span className="text-[var(--text-muted)]">·</span>
              <span className="text-[var(--accent)] text-[11px] font-semibold">Online Booking</span>
            </div>

            {/* Main Luxury Title */}
            <h1 className="font-['Unbounded'] text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text)] leading-[1.15] mb-5 text-balance">
              {t.heroTitle}
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-base text-[var(--text-2)] leading-relaxed max-w-2xl mb-8 font-normal">
              {t.heroSubtitle}
            </p>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
              <button
                onClick={() => openBookingModal(featuredService || undefined)}
                className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-3.5 rounded-full neon font-semibold text-xs tracking-wider uppercase shadow-lg active:scale-95 transition-all cursor-pointer group"
              >
                <Calendar className="w-4 h-4 text-white" />
                <span>{themeButtonText || t.quickBookBtn}</span>
                <ArrowRight className="w-4 h-4 text-white/80 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={onExploreInspo}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-full glass hover:border-[var(--glass-edge-top)] text-[var(--text)] font-semibold text-xs tracking-wide uppercase transition-all cursor-pointer shadow-sm"
              >
                <Sparkles className="w-4 h-4 text-[var(--accent)]" />
                <span>{t.exploreInspoBtn}</span>
              </button>
            </div>

            {/* Trust highlights with real database statistics */}
            <div className="grid grid-cols-3 gap-4 mt-10 pt-6 border-t border-[var(--glass-edge-bottom)] w-full">
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] mb-1">
                  <Award className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>Мастера в студии</span>
                </div>
                <span className="font-['Unbounded'] text-sm sm:text-base font-bold text-[var(--text)]">
                  {masters.length > 0 ? `${masters.length} стилистов` : 'Топ-мастера'}
                </span>
              </div>

              <div className="flex flex-col">
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] mb-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>Стерилизация</span>
                </div>
                <span className="font-['Unbounded'] text-sm sm:text-base font-bold text-[var(--text)]">
                  ГОСТ 100%
                </span>
              </div>

              <div className="flex flex-col">
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] mb-1">
                  <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>Услуг в меню</span>
                </div>
                <span className="font-['Unbounded'] text-sm sm:text-base font-bold text-[var(--text)]">
                  {services.length > 0 ? `${services.length} позиций` : 'Полный каталог'}
                </span>
              </div>
            </div>

          </div>

          {/* Right Visual Card - Banners Carousel or Fallback Single Card in Glass Frame */}
          <div className="lg:col-span-5 relative">
            {hasBanners ? (
              <div
                role="region"
                aria-roledescription="carousel"
                aria-label="Фото студии"
                tabIndex={0}
                onKeyDown={handleKeyDown}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
                className="relative outline-none group/carousel select-none"
              >
                {/* Carousel Glass Frame with inner rounded 28px */}
                <div className="glass p-2 sm:p-2.5 rounded-[36px] shadow-2xl">
                  <div className="relative rounded-[28px] overflow-hidden aspect-[4/5] w-full bg-black/10">
                    {/* Holiday Corner Ribbon */}
                    <HolidayCornerRibbon size="lg" />
                    
                    {/* Slider Track */}
                    <div
                      className={`flex h-full w-full ${
                        reducedMotion ? '' : 'transition-transform duration-500 ease-out'
                      }`}
                      style={{
                        transform: `translateX(-${currentIndex * 100}%)`,
                      }}
                    >
                      {banners.map((banner, idx) => {
                        const bannerTitle = pickLang(language, banner.title, banner.title_uz, banner.title_en);
                        const bannerSubtitle = pickLang(language, banner.subtitle, banner.subtitle_uz, banner.subtitle_en);

                        return (
                          <div
                            key={banner.id}
                            role="group"
                            aria-roledescription="slide"
                            aria-label={t.photoOf(idx + 1, banners.length)}
                            aria-hidden={currentIndex !== idx}
                            className="relative w-full h-full shrink-0 overflow-hidden bg-black/20"
                          >
                            <img
                              src={banner.imageUrl}
                              alt={bannerTitle || t.photoOf(idx + 1, banners.length)}
                              className="w-full h-full object-cover"
                              loading={idx === 0 ? 'eager' : 'lazy'}
                            />

                            {/* Dark Gradient Overlay for Titles */}
                            {(bannerTitle || bannerSubtitle) && (
                              <div className="absolute inset-x-0 bottom-0 p-6 pt-16 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none">
                                {bannerTitle && (
                                  <h3 className="font-['Unbounded'] text-lg sm:text-xl font-bold text-white tracking-wide leading-snug">
                                    {bannerTitle}
                                  </h3>
                                )}
                                {bannerSubtitle && (
                                  <p className="text-xs sm:text-sm text-white/80 font-normal mt-1 leading-relaxed line-clamp-2">
                                    {bannerSubtitle}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Desktop Prev / Next Buttons */}
                    {banners.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={handlePrev}
                          aria-label={t.prevPhoto}
                          className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full glass hover:neon text-white items-center justify-center transition-all opacity-0 group-hover/carousel:opacity-100 cursor-pointer shadow-lg z-10"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>

                        <button
                          type="button"
                          onClick={handleNext}
                          aria-label={t.nextPhoto}
                          className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full glass hover:neon text-white items-center justify-center transition-all opacity-0 group-hover/carousel:opacity-100 cursor-pointer shadow-lg z-10"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}

                    {/* Counter badge in top corner */}
                    {banners.length > 1 && (
                      <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full glass text-[10px] font-mono text-white pointer-events-none z-10 shadow-sm">
                        {currentIndex + 1} / {banners.length}
                      </div>
                    )}

                  </div>
                </div>

                {/* Dots indicator below carousel: active is elongated neon pill */}
                {banners.length > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-4">
                    {banners.map((_, dotIdx) => (
                      <button
                        key={dotIdx}
                        type="button"
                        onClick={() => setCurrentIndex(dotIdx)}
                        aria-label={t.photoOf(dotIdx + 1, banners.length)}
                        className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                          dotIdx === currentIndex
                            ? 'w-7 neon shadow-[0_0_12px_var(--glow)]'
                            : 'w-2 bg-[var(--text-muted)]/30 hover:bg-[var(--accent)]/50'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : featuredService ? (
              /* Fallback single service card in glass frame */
              <div className="glass p-2 sm:p-2.5 rounded-[36px] shadow-2xl">
                <div className="relative aspect-[4/5] w-full rounded-[28px] overflow-hidden group bg-black/10">
                  <HolidayCornerRibbon size="lg" />
                  <img
                    src={featuredService.image_url}
                    alt={getServiceName(featuredService)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    loading="eager"
                  />
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />
                  
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                    <div className="px-3 py-1 rounded-full glass text-[11px] font-medium text-white flex items-center gap-1.5 shadow-sm">
                      <span className="neon-dot !w-1.5 !h-1.5" />
                      <span>{featuredService.category || 'Nail Art'}</span>
                    </div>
                    {featuredService.duration_minutes && (
                      <div className="px-2.5 py-1 rounded-full neon text-white text-[10px] font-bold uppercase tracking-wider">
                        {featuredService.duration_minutes} {t.durationMin}
                      </div>
                    )}
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 p-4 rounded-2xl glass shadow-xl">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h4 className="text-sm font-semibold text-[var(--text)] truncate max-w-[200px]">
                          {getServiceName(featuredService)}
                        </h4>
                        {featuredMaster && (
                          <p className="text-xs text-[var(--text-muted)]">
                            {t.stylistLabel}: {featuredMaster.name}
                          </p>
                        )}
                      </div>
                      {holidayTheme && holidayTheme.discount_percent > 0 ? (
                        <div className="text-right">
                          <span className="text-xs font-bold text-[var(--accent-hi)] font-mono tabular-nums block">
                            {formatPrice(calculateHolidayPrice(featuredService.price, holidayTheme.discount_percent))} {t.currency}
                          </span>
                          <span className="text-[10px] text-[var(--text-muted)] line-through font-mono tabular-nums">
                            {formatPrice(featuredService.price)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs font-bold text-[var(--accent-hi)] font-mono tabular-nums">
                          {formatPrice(featuredService.price)} {t.currency}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between pt-2 border-t border-[var(--glass-edge-bottom)]">
                      <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                        <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>{t.onlineBookingLabel}</span>
                      </div>
                      <button
                        onClick={() => openBookingModal(featuredService, featuredMaster || undefined)}
                        className="px-3 py-1 rounded-full neon text-white text-xs font-semibold cursor-pointer shadow-sm"
                      >
                        {themeButtonText || t.bookService}
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            ) : null}
          </div>

        </div>
      </div>
    </section>
  );
};
