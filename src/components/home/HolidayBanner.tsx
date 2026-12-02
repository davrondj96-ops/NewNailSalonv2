import React from 'react';
import { Sparkles, Gift, Clock, Calendar, ArrowRight, PartyPopper, Flame } from 'lucide-react';
import { useHolidayTheme } from '../../context/HolidayThemeContext';
import { useI18n } from '../../lib/i18n';
import { useBooking } from '../../context/BookingContext';
import { Countdown } from '../holiday/Countdown';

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

  const primary = 'var(--btn)';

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

  const countdownLabels: [string, string, string, string] =
    language === 'uz' ? ['kun', 'soat', 'daqiqa', 'soniya'] : language === 'en' ? ['days', 'hours', 'min', 'sec'] : ['дней', 'часов', 'минут', 'секунд'];
  const holidayUntil = language === 'uz' ? 'Bayramgacha' : language === 'en' ? 'Until the holiday' : 'До праздника';
  const showCountdown = !holidayTheme.is_personal && !!holidayTheme.holiday_date && holidayTheme.days_left > 0;
  const badge = holidayTheme.is_personal
    ? language === 'uz' ? 'Tug‘ilgan kuningiz bilan!' : language === 'en' ? 'Happy Birthday!' : 'С днём рождения!'
    : holidayTheme.years
    ? language === 'uz' ? `Studiyamizga ${holidayTheme.years} yil!` : language === 'en' ? `${holidayTheme.years} years of the studio!` : `Нам ${holidayTheme.years} лет!`
    : language === 'uz' ? 'Bayramona taklif' : language === 'en' ? 'Holiday special' : 'Праздничное предложение';

  return (
    <section
      className="holiday-stage relative overflow-hidden rounded-[24px] md:rounded-[32px] px-5 pt-9 pb-6 sm:px-10 sm:py-10 mb-2.5"
      style={{ background: 'var(--holiday-stage)', color: 'var(--holiday-stage-text)' }}
    >
      {/* Мягкое свечение и иней */}
      <div
        className="pointer-events-none absolute -right-24 -top-24 w-[420px] h-[420px] rounded-full opacity-40"
        style={{ background: `radial-gradient(circle, ${primary} 0%, transparent 65%)` }}
      />
      <div
        className="pointer-events-none absolute -left-16 -bottom-28 w-[360px] h-[360px] rounded-full opacity-25"
        style={{ background: 'radial-gradient(circle, var(--holiday-stage-accent) 0%, transparent 65%)' }}
      />

      <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center">
        <div className="lg:col-span-7 space-y-2.5 sm:space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] uppercase tracking-[0.16em]"
              style={{ background: 'rgba(255,255,255,0.08)', color: 'var(--holiday-stage-accent)' }}
            >
              <PartyPopper className="w-3.5 h-3.5" />
              {badge}
            </span>
            {holidayTheme.discount_percent > 0 && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold bg-white text-[#2C2A29]">
                −{holidayTheme.discount_percent}% {language === 'uz' ? 'chegirma' : language === 'en' ? 'off' : 'скидка'}
              </span>
            )}
            {!showCountdown && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] bg-white/[0.08]">
                <Clock className="w-3 h-3" />
                {getDaysLeftText()}
              </span>
            )}
          </div>

          {themeTitle && (
            <h2 className="font-serif text-[34px] sm:text-5xl md:text-6xl leading-[1.05]" style={{ color: 'var(--holiday-stage-text)' }}>
              {themeTitle}
            </h2>
          )}
          {themeSubtitle && <p className="hidden sm:block text-sm sm:text-base opacity-75 max-w-xl leading-relaxed">{themeSubtitle}</p>}
          {themeGiftText && (
            <p className="inline-flex items-center gap-2 text-sm" style={{ color: 'var(--holiday-stage-accent)' }}>
              <Gift className="w-4 h-4 shrink-0" />
              {themeGiftText}
            </p>
          )}
          {freeText && (
            <p className="flex items-center gap-2 text-sm" style={{ color: 'var(--holiday-stage-accent)' }}>
              <Flame className="w-4 h-4 shrink-0" />
              {freeText}
            </p>
          )}
          {holidayTheme.deposit_on_peak && !holidayTheme.is_personal && (
            <p className="text-xs opacity-60">
              {language === 'uz'
                ? "Bayram arafasidagi kunlarga oldindan to'lov bilan yoziladi"
                : language === 'en'
                ? 'Bookings on the busiest days before the holiday need a prepayment'
                : 'На самые загруженные дни перед праздником — запись с предоплатой'}
            </p>
          )}
        </div>

        <div className="lg:col-span-5 space-y-5 lg:justify-self-end">
          {showCountdown && (
            <div>
              <p className="hidden sm:block text-[11px] uppercase tracking-[0.18em] opacity-60 mb-3">{holidayUntil}</p>
              <Countdown date={holidayTheme.holiday_date} labels={countdownLabels} />
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              data-magnetic
              onClick={() => openBookingModal()}
              className="flex-1 sm:flex-none justify-center px-5 sm:px-6 py-3 sm:py-3.5 rounded-2xl text-sm font-medium cursor-pointer inline-flex items-center gap-2 group transition-colors"
              style={{ background: 'var(--holiday-stage-text)', color: 'var(--holiday-stage)' }}
            >
              <Calendar className="w-4 h-4" />
              {themeButtonText || t.quickBookBtn}
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
            {holidayTheme.promote_gifts && onGift && (
              <button
                onClick={onGift}
                className="px-4 sm:px-5 py-3 sm:py-3.5 rounded-2xl text-sm border border-white/20 hover:bg-white/10 inline-flex items-center gap-2 cursor-pointer transition-colors"
                aria-label={giftLabel}
              >
                <Gift className="w-4 h-4" />
                <span className="hidden sm:inline">{giftLabel}</span>
              </button>
            )}
            {ideasTag && onIdeas && (
              <button
                onClick={() => onIdeas(ideasTag)}
                className="px-5 py-3.5 rounded-2xl text-sm border border-white/20 hover:bg-white/10 inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                {ideasLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
