import React from 'react';
import { Service } from '../../types/database';
import { useI18n, pickLang } from '../../lib/i18n';
import { useBooking } from '../../context/BookingContext';
import { useHolidayTheme } from '../../context/HolidayThemeContext';
import { holidayPalette } from '../../lib/holidayStyle';

interface ServicesMarqueeProps {
  services: Service[];
  /** Направление движения: влево (по умолчанию) или вправо */
  reverse?: boolean;
}

/** Слова на случай, если услуг пока нет */
const FALLBACK = ['Маникюр', 'Нюд', 'Френч', 'Укрепление', 'Дизайн', 'Уход'];

/**
 * Бегущая строка с услугами между разделами: тёмная лента, крупный курсив.
 * Останавливается при наведении; клик по названию открывает карточку услуги.
 */
export const ServicesMarquee: React.FC<ServicesMarqueeProps> = ({ services, reverse }) => {
  const { language } = useI18n();
  const { openServiceDetail } = useBooking();
  const { holidayTheme } = useHolidayTheme();
  const glyph = holidayPalette(holidayTheme?.decor, 'light')?.glyph || '✦';

  const items: { key: string; label: string; service?: Service }[] = services.length
    ? services.map((s) => ({ key: s.id, label: pickLang(language, s.name, s.name_uz, s.name_en), service: s }))
    : FALLBACK.map((w) => ({ key: w, label: w }));

  // Набираем достаточно элементов, чтобы лента была длиннее экрана
  const row: typeof items = [];
  while (row.length < 8) row.push(...items);

  const renderRow = (copy: number) => (
    <div className="marquee-row flex shrink-0 items-center" aria-hidden={copy > 0}>
      {row.map((item, i) => (
        <React.Fragment key={`${copy}-${i}`}>
          {item.service ? (
            <button
              type="button"
              tabIndex={copy > 0 ? -1 : 0}
              onClick={() => openServiceDetail(item.service!)}
              className="font-serif italic text-3xl md:text-5xl whitespace-nowrap px-6 md:px-10 text-[var(--on-inverse)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ) : (
            <span className="font-serif italic text-3xl md:text-5xl whitespace-nowrap px-6 md:px-10 text-[var(--on-inverse)]">
              {item.label}
            </span>
          )}
          <span className="text-[var(--accent)] text-lg md:text-2xl" aria-hidden="true">
            {glyph}
          </span>
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div
      className="section-card !bg-[var(--inverse)] overflow-hidden py-6 md:py-9 marquee"
      style={{ ['--marquee-duration' as string]: `${row.length * 9}s` }}
    >
      <div className={`marquee-track flex w-max ${reverse ? 'marquee-reverse' : ''}`}>
        {renderRow(0)}
        {renderRow(1)}
      </div>
    </div>
  );
};
