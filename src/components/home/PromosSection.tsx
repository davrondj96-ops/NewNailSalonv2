import React from 'react';
import { ArrowRight, CalendarHeart, Gift, Repeat, Sparkles, Users } from 'lucide-react';
import { PublicSettings } from '../../types/database';
import { useI18n, pickLang } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { sectionCounter } from '../../lib/homeSections';
import { readOffers } from '../../lib/offers';
import { useBooking } from '../../context/BookingContext';
import { useHolidayTheme } from '../../context/HolidayThemeContext';
import { DragSlider } from '../ui/DragSlider';
import { Container, Reveal, SectionCard, SectionHeading } from '../ui/Editorial';

interface PromosSectionProps {
  settings: PublicSettings | null;
  onSection: (id: string) => void;
}

type Tone = 'dark' | 'accent' | 'tint' | 'card';

interface Promo {
  key: string;
  icon: React.ElementType;
  title: string;
  text: string;
  cta: string;
  onClick: () => void;
  tone: Tone;
}

const TONES: Record<Tone, string> = {
  dark: 'bg-[var(--inverse)] text-[var(--on-inverse)]',
  accent: 'bg-[var(--btn)] text-white',
  tint: 'bg-[var(--card-tint)] text-[var(--text)]',
  card: 'bg-[var(--almond)] text-[var(--text)]',
};

/**
 * «Акции месяца» — только реальные программы салона из настроек: первый визит, лояльность,
 * приглашение подруги, сертификат и праздничная скидка (если тема активна). Выключенные не показываются.
 */
export const PromosSection: React.FC<PromosSectionProps> = ({ settings, onSection }) => {
  const { language } = useI18n();
  const c = getHomeCopy(language);
  const { openBookingModal } = useBooking();
  const { holidayTheme } = useHolidayTheme();
  const o = readOffers(settings);

  const promos: Promo[] = [];
  if (holidayTheme && holidayTheme.discount_percent > 0) {
    promos.push({
      key: 'holiday',
      icon: Sparkles,
      title: pickLang(language, holidayTheme.title, holidayTheme.title_uz, holidayTheme.title_en) || `−${holidayTheme.discount_percent}%`,
      text: c.promoHolidayText(holidayTheme.discount_percent),
      cta: c.promoBook,
      onClick: () => openBookingModal(),
      tone: 'accent',
    });
  }
  if (o.firstVisit > 0) {
    promos.push({
      key: 'first',
      icon: CalendarHeart,
      title: c.promoFirstTitle(o.firstVisit),
      text: c.promoFirstText,
      cta: c.promoBook,
      onClick: () => openBookingModal(),
      tone: 'dark',
    });
  }
  if (o.loyaltyEvery > 0 && o.loyaltyPercent > 0) {
    promos.push({
      key: 'loyalty',
      icon: Repeat,
      title: c.promoLoyaltyTitle(o.loyaltyEvery, o.loyaltyPercent),
      text: c.promoLoyaltyText,
      cta: c.promoMore,
      onClick: () => onSection('club'),
      tone: 'tint',
    });
  }
  if (o.referralNew > 0 || o.referralInviter > 0) {
    promos.push({
      key: 'referral',
      icon: Users,
      title: c.promoReferralTitle(o.referralNew, o.referralInviter),
      text: c.promoReferralText,
      cta: c.promoInvite,
      onClick: () => onSection('club'),
      tone: 'card',
    });
  }
  promos.push({
    key: 'gift',
    icon: Gift,
    title: c.promoGiftTitle,
    text: c.promoGiftText,
    cta: c.promoGiftCta,
    onClick: () => onSection('gift'),
    tone: 'tint',
  });

  return (
    <SectionCard id="promos">
      <Container>
        <Reveal className="mb-8">
          <SectionHeading counter={sectionCounter('promos')} eyebrow={c.promoEyebrow} title={c.promoTitle} accent={c.promoAccent} />
        </Reveal>
        <DragSlider hint={c.dragHint} prevLabel={c.prev} nextLabel={c.next}>
          {promos.map((p) => {
            const Icon = p.icon;
            const onDark = p.tone === 'dark' || p.tone === 'accent';
            return (
              <article
                key={p.key}
                className={`shrink-0 snap-start w-[82%] sm:w-[46%] lg:w-[calc((100%-48px)/3)] min-h-[300px] rounded-3xl p-7 sm:p-8 flex flex-col ${TONES[p.tone]}`}
              >
                <span className={`w-11 h-11 rounded-2xl flex items-center justify-center ${onDark ? 'bg-white/10' : 'bg-[var(--card)]'}`}>
                  <Icon className="w-5 h-5" />
                </span>
                <h3 className="font-serif text-3xl sm:text-4xl leading-[1.08] mt-auto pt-10">{p.title}</h3>
                <p className={`text-sm leading-relaxed mt-3 ${onDark ? 'opacity-75' : 'text-[var(--text-muted)]'}`}>{p.text}</p>
                <button
                  onClick={p.onClick}
                  className={`mt-6 self-start inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    p.tone === 'dark'
                      ? 'bg-[var(--on-inverse)] text-[var(--inverse)] hover:opacity-90'
                      : onDark
                      ? 'bg-white text-[#2C2A29] hover:bg-white/90'
                      : 'neon'
                  }`}
                >
                  {p.cta}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </article>
            );
          })}
        </DragSlider>
      </Container>
    </SectionCard>
  );
};
