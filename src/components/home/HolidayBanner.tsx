import React from 'react';
import { Sparkles, Gift, Clock, Calendar, ArrowRight, PartyPopper, Flame } from 'lucide-react';
import { useHolidayTheme } from '../../context/HolidayThemeContext';
import { useI18n } from '../../lib/i18n';
import { useBooking } from '../../context/BookingContext';

interface HolidayBannerProps {
  /** «Подарить сертификат» (если у праздника включено promote_gifts). */
  onGift?: () => void;
  /** «Идеи к празднику» — «Идеи» с тегом праздника. */
  onIdeas?: (tag: string) => void;
  /** Теги загруженных идей: кнопку показываем, только если с тегом праздника что-то есть. */
  inspoTags?: string[];
}

export const HolidayBanner: React.FC<HolidayBannerProps> = ({ onGift, onIdeas, inspoTags }) => {
  const { holidayTheme, themeTitle, themeSubtitle, themeButtonText, themeGiftText } = useHolidayTheme();
  const { language, t } = useI18n();
  const { openBookingModal } = useBooking();

  if (!holidayTheme || (!themeTitle && !holidayTheme.discount_percent)) {
    return null;
  }

  const primary = holidayTheme.primary_color || '#A855F7';
  const secondary = holidayTheme.secondary_color || '#EC4899';

  const getDaysLeftText = () => {
    if (holidayTheme.days_left === 0) {
      if (language === 'uz') return "Bugun so'nggi kun!";
      if (language === 'en') return 'Last day today!';
      return 'Сегодня последний день!';
    }
    if (language === 'uz') return `${holidayTheme.days_left} kun qoldi`;
    if (language === 'en') return `${holidayTheme.days_left} days left`;
    return `Осталось дней: ${holidayTheme.days_left}`;
  };

  // «Осталось ~N свободных часов до праздника» — подталкивает записаться заранее
  const free = typeof holidayTheme.free_windows === 'number' ? holidayTheme.free_windows : null;
  const getFreeText = () => {
    if (free === null) return null;
    if (free === 0) {
      if (language === 'uz') return "Bayramgacha bo'sh vaqt qolmadi — kutish ro'yxatiga yoziling";
      if (language === 'en') return 'No free slots left before the holiday — join the waitlist';
      return 'До праздника всё занято — запишитесь в лист ожидания';
    }
    if (language === 'uz') return `Bayramgacha atigi ${free} soat bo'sh vaqt qoldi`;
    if (language === 'en') return `Only ${free} free hours left before the holiday`;
    return `До праздника осталось свободных часов: ${free}`;
  };
  const freeText = getFreeText();
  const rawTag = holidayTheme.inspiration_tag?.trim() || null;
  const ideasTag =
    rawTag && (!inspoTags || inspoTags.some((tg) => tg.toLowerCase() === rawTag.toLowerCase())) ? rawTag : null;
  const giftLabel = language === 'uz' ? "Sertifikat sovg'a qilish" : language === 'en' ? 'Gift a certificate' : 'Подарить сертификат';
  const ideasLabel = language === 'uz' ? "Bayram g'oyalari" : language === 'en' ? 'Holiday ideas' : 'Идеи к празднику';

  return (
    <div className="w-full relative overflow-hidden rounded-[28px] sm:rounded-[32px] glass p-5 sm:p-7 shadow-2xl border border-[var(--glass-edge-top)] my-6">
      {/* Background glow mesh */}
      <div 
        className="absolute -right-20 -top-20 w-72 h-72 rounded-full filter blur-[50px] opacity-40 pointer-events-none"
        style={{ background: `radial-gradient(circle, ${primary} 0%, ${secondary} 70%)` }}
      />
      <div 
        className="absolute -left-20 -bottom-20 w-60 h-60 rounded-full filter blur-[50px] opacity-30 pointer-events-none"
        style={{ background: `radial-gradient(circle, ${secondary} 0%, transparent 70%)` }}
      />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        
        {/* Left Info Column */}
        <div className="flex-1 space-y-3">
          
          {/* Top badges: Theme type / Discount / Days Left */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Holiday celebration badge */}
            <span 
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white shadow-md uppercase tracking-wider"
              style={{
                background: `linear-gradient(135deg, ${primary}, ${secondary})`,
                boxShadow: `0 0 12px ${primary}80`
              }}
            >
              <PartyPopper className="w-3.5 h-3.5" />
              <span>
                {holidayTheme.is_personal
                  ? (language === 'uz' ? 'Tug‘ilgan kuningiz bilan!' : language === 'en' ? 'Happy Birthday!' : 'С Днём Рождения!')
                  : holidayTheme.years
                  ? (language === 'uz' ? `Studiyamizga ${holidayTheme.years} yil!` : language === 'en' ? `${holidayTheme.years} Years Studio Anniversary!` : `Нам ${holidayTheme.years} лет!`)
                  : (language === 'uz' ? 'Bayramona taklif' : language === 'en' ? 'Holiday Special' : 'Праздничное предложение')}
              </span>
            </span>

            {/* Discount pill if discount > 0 */}
            {holidayTheme.discount_percent > 0 && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-white text-slate-950 font-mono shadow-sm">
                <span>-{holidayTheme.discount_percent}%</span>
                <span className="text-[10px] font-sans font-semibold uppercase">
                  {language === 'uz' ? 'chegirma' : language === 'en' ? 'off' : 'скидка'}
                </span>
              </span>
            )}

            {/* Days left pill */}
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full glass text-[11px] font-medium text-[var(--text-2)] shadow-sm">
              <Clock className="w-3 h-3 text-[var(--accent)]" />
              <span>{getDaysLeftText()}</span>
            </span>
          </div>

          {/* Main Title */}
          {themeTitle && (
            <h2 className="font-['Unbounded'] text-xl sm:text-2xl md:text-3xl font-bold text-[var(--text)] tracking-tight">
              {themeTitle}
            </h2>
          )}

          {/* Subtitle */}
          {themeSubtitle && (
            <p className="text-xs sm:text-sm text-[var(--text-2)] leading-relaxed max-w-2xl font-normal">
              {themeSubtitle}
            </p>
          )}

          {/* Gift announcement if gift_text provided */}
          {themeGiftText && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl glass border border-[var(--glass-edge-top)] text-xs text-[var(--text)] font-medium">
              <Gift className="w-4 h-4 text-[var(--accent-hi)] shrink-0 animate-bounce" />
              <span>{themeGiftText}</span>
            </div>
          )}

          {/* Свободное время до праздника */}
          {freeText && (
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[var(--accent-hi)]">
              <Flame className="w-4 h-4 shrink-0" />
              <span>{freeText}</span>
            </div>
          )}

          {/* Предупреждение о предоплате в пиковые дни */}
          {holidayTheme.deposit_on_peak && !holidayTheme.is_personal && (
            <p className="text-[11px] text-[var(--text-2)]">
              {language === 'uz'
                ? "Bayram arafasidagi kunlarga oldindan to'lov bilan yoziladi"
                : language === 'en'
                ? 'Bookings on the busiest days before the holiday need a prepayment'
                : 'На самые загруженные дни перед праздником — запись с предоплатой'}
            </p>
          )}

        </div>

        {/* Right CTA Buttons */}
        <div className="shrink-0 w-full sm:w-auto flex flex-col gap-2.5">
          <button
            onClick={() => openBookingModal()}
            className="w-full sm:w-auto px-7 py-3.5 rounded-full neon font-semibold text-xs tracking-wider uppercase shadow-xl active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 group"
          >
            <Calendar className="w-4 h-4 text-white" />
            <span>{themeButtonText || t.quickBookBtn}</span>
            <ArrowRight className="w-4 h-4 text-white/80 group-hover:translate-x-1 transition-transform" />
          </button>
          {(holidayTheme.promote_gifts && onGift) || (ideasTag && onIdeas) ? (
            <div className="flex gap-2">
              {holidayTheme.promote_gifts && onGift && (
                <button
                  onClick={onGift}
                  className="flex-1 px-4 py-2.5 rounded-full glass border border-[var(--glass-edge-top)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text)] hover:border-[var(--accent)] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Gift className="w-3.5 h-3.5 text-[var(--accent-hi)]" />
                  <span>{giftLabel}</span>
                </button>
              )}
              {ideasTag && onIdeas && (
                <button
                  onClick={() => onIdeas(ideasTag)}
                  className="flex-1 px-4 py-2.5 rounded-full glass border border-[var(--glass-edge-top)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text)] hover:border-[var(--accent)] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[var(--accent-hi)]" />
                  <span>{ideasLabel}</span>
                </button>
              )}
            </div>
          ) : null}
        </div>

      </div>
    </div>
  );
};
