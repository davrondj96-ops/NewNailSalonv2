import React from 'react';
import { PublicSettings } from '../../types/database';
import { useI18n } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { useBooking } from '../../context/BookingContext';
import { formatTelegramLink } from '../../lib/contactUtils';
import { Container } from '../ui/Editorial';
import { Wordmark } from './Wordmark';

interface FooterProps {
  settings: PublicSettings | null;
  onNavigate: (tab: string) => void;
}

/** Подвал: о студии, адрес и телефон из настроек салона, запись и Telegram. */
export const Footer: React.FC<FooterProps> = ({ settings, onNavigate }) => {
  const { t, language } = useI18n();
  const c = getHomeCopy(language);
  const { openBookingModal } = useBooking();
  const telegram = formatTelegramLink(settings?.salon_telegram);
  const phone = settings?.salon_phone?.trim();
  const phoneHref = phone ? `tel:+${phone.replace(/\D/g, '')}` : '';

  const links: { id: string; label: string }[] = [
    { id: 'home', label: t.navHome },
    { id: 'inspo', label: t.navInspo },
    { id: 'articles', label: t.navArticles },
    { id: 'appointments', label: t.navAppointments },
    { id: 'reviews', label: t.navReviews },
    { id: 'contacts', label: t.navContacts },
  ];

  return (
    <footer className="section-card section-card--tint mt-2.5 mb-24 md:mb-6 py-14 md:py-16">
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[var(--hairline)]">
          <div className="md:col-span-5 space-y-4">
            <button onClick={() => onNavigate('home')} className="cursor-pointer">
              <Wordmark className="text-3xl" />
            </button>
            <p className="text-sm text-[var(--text-muted)] max-w-sm leading-relaxed">
              {c.footerAbout}
              {settings?.salon_working_hours ? ` ${settings.salon_working_hours}` : ''}
            </p>
            <nav className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-xs text-[var(--text-muted)]">
              {links.map((l) => (
                <button key={l.id} onClick={() => onNavigate(l.id)} className="hover:text-[var(--text)] transition-colors cursor-pointer">
                  {l.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="md:col-span-4 space-y-2 text-sm">
            <p className="text-xs uppercase tracking-wider text-[var(--text-muted)] mb-3">{c.footerLocation}</p>
            {settings?.salon_address && <p className="text-[var(--text)]">{settings.salon_address}</p>}
            {settings?.salon_map_url && (
              <a
                href={settings.salon_map_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-[var(--text-muted)] hover:text-[var(--accent)] underline-offset-4 hover:underline"
              >
                {t.navContacts} ↗
              </a>
            )}
            {phone && (
              <a href={phoneHref} className="block text-[var(--text-muted)] pt-2 hover:text-[var(--text)]">
                {phone}
              </a>
            )}
          </div>

          <div className="md:col-span-3 space-y-3 text-sm">
            <p className="text-xs uppercase tracking-wider text-[var(--text-muted)] mb-3">{c.footerBooking}</p>
            <button
              data-magnetic
                onClick={() => openBookingModal()}
              className="w-full py-3 rounded-full neon text-xs font-medium tracking-wide cursor-pointer"
            >
              {c.footerBookOnline}
            </button>
            {telegram ? (
              <a
                href={telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full py-3 rounded-full hairline text-center text-xs text-[var(--text)] hover:bg-[var(--card)] transition-colors"
              >
                {c.footerTelegram}
              </a>
            ) : (
              <button
                onClick={() => onNavigate('chat')}
                className="block w-full py-3 rounded-full hairline text-center text-xs text-[var(--text)] hover:bg-[var(--card)] transition-colors cursor-pointer"
              >
                {t.navChatSalon}
              </button>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-[var(--text-muted)]">
          <p>
            © {new Date().getFullYear()} {settings?.salon_name || 'NailArtistry'}. {c.footerRights}
          </p>
        </div>
      </Container>
    </footer>
  );
};
