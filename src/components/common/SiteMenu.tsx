import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, Download, Moon, Sun, X } from 'lucide-react';
import { useI18n, Language } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { HOME_SECTIONS } from '../../lib/homeSections';
import { useBooking } from '../../context/BookingContext';
import { useTheme } from '../../context/ThemeContext';
import { useHolidayTheme } from '../../context/HolidayThemeContext';
import { useInstallPrompt } from '../../lib/pwa';
import { Wordmark } from './Wordmark';
import { useBackClose } from '../../lib/backStack';

interface SiteMenuProps {
  open: boolean;
  onClose: () => void;
  currentTab: string;
  activeSection: string | null;
  onTab: (tab: string) => void;
  onSection: (id: string) => void;
}

const LANGS: { id: Language; label: string }[] = [
  { id: 'ru', label: 'RU' },
  { id: 'uz', label: 'UZ' },
  { id: 'en', label: 'EN' },
];

/**
 * Полноэкранное меню: слева крупное оглавление главной (01–07), справа страницы
 * сайта, язык, тема, установка приложения и запись.
 */
export const SiteMenu: React.FC<SiteMenuProps> = ({ open, onClose, currentTab, activeSection, onTab, onSection }) => {
  const { t, language, setLanguage } = useI18n();
  const c = getHomeCopy(language);
  const { openBookingModal } = useBooking();
  const { theme, setTheme } = useTheme();
  const { themeButtonText } = useHolidayTheme();
  const installPrompt = useInstallPrompt();
  const closeRef = useRef<HTMLButtonElement>(null);

  // Esc закрывает, прокрутка страницы под меню заблокирована, фокус — на «Закрыть»
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  useBackClose(open, onClose);
  if (!open) return null;

  const pages = [
    { id: 'home', label: t.navHome },
    { id: 'inspo', label: t.navInspo },
    { id: 'articles', label: t.navArticles },
    { id: 'appointments', label: t.navAppointments },
    { id: 'chat', label: t.navChatSalon },
    { id: 'reviews', label: t.navReviews },
    { id: 'contacts', label: t.navContacts },
    { id: 'profile', label: t.navProfile },
  ];

  const pill = (active: boolean) =>
    `h-9 px-3.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
      active ? 'bg-[var(--text)] text-[var(--bg)]' : 'bg-[var(--almond)] text-[var(--text-muted)] hover:text-[var(--text)]'
    }`;

  return (
    <div
      className="fixed inset-0 z-[55] bg-[var(--page)] flex flex-col p-2.5 md:p-6 gap-1.5 md:gap-2 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={c.menu}
    >
      <div className="flex gap-1.5 md:gap-2 shrink-0">
        <button onClick={() => onTab('home')} className="plate px-4 md:px-6 cursor-pointer" aria-label={t.navHome}>
          <Wordmark className="text-[22px] md:text-2xl" />
        </button>
        <div className="plate flex-1 justify-end px-1.5 md:px-2">
          <button
            ref={closeRef}
            onClick={onClose}
            className="h-10 pl-3.5 pr-3 rounded-xl flex items-center gap-3 text-xs uppercase tracking-[0.14em] text-[var(--text)] hover:bg-[var(--almond)] transition-colors cursor-pointer"
          >
            {t.close ?? 'Закрыть'}
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto rounded-3xl md:rounded-[32px] bg-[var(--card)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 p-6 sm:p-10 md:p-14">
          {/* Оглавление главной */}
          <nav className="lg:col-span-7" aria-label={c.menuSections}>
            <p className="eyebrow mb-6">{c.menuSections}</p>
            <ol className="space-y-1">
              {HOME_SECTIONS.map((id, i) => {
                const isActive = currentTab === 'home' && activeSection === id;
                return (
                  <li key={id}>
                    <button
                      onClick={() => onSection(id)}
                      className="group flex items-baseline gap-5 md:gap-7 w-full text-left py-1 cursor-pointer"
                    >
                      <span
                        className={`text-xs md:text-sm tabular-nums w-6 shrink-0 ${
                          isActive ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span
                        className={`font-serif text-4xl sm:text-5xl md:text-6xl leading-[1.1] transition-colors duration-300 ${
                          isActive
                            ? 'italic text-[var(--text)]'
                            : 'text-[var(--text-muted)]/70 group-hover:text-[var(--text)] group-hover:italic'
                        }`}
                      >
                        {c.sectionNames[id]}
                      </span>
                      <ArrowUpRight
                        className={`w-5 h-5 self-center text-[var(--accent)] transition-all duration-300 ${
                          isActive ? 'opacity-100' : 'opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0'
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>

          {/* Страницы и настройки */}
          <div className="lg:col-span-5 lg:pl-10 lg:border-l border-[var(--hairline)] flex flex-col gap-10">
            <nav aria-label={c.menuPages}>
              <p className="eyebrow mb-4">{c.menuPages}</p>
              <ul className="divide-y divide-[var(--hairline)]">
                {pages.map((p) => (
                  <li key={p.id}>
                    <button
                      onClick={() => onTab(p.id)}
                      className={`w-full flex items-center justify-between py-3 text-base text-left transition-colors cursor-pointer ${
                        currentTab === p.id ? 'text-[var(--accent)]' : 'text-[var(--text)] hover:text-[var(--accent)]'
                      }`}
                    >
                      {p.label}
                      <ArrowUpRight className="w-4 h-4 opacity-40" />
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">{c.language}</span>
                <div className="flex gap-1.5">
                  {LANGS.map((l) => (
                    <button key={l.id} onClick={() => setLanguage(l.id)} className={pill(language === l.id)}>
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">{c.theme}</span>
                <div className="flex gap-1.5">
                  <button onClick={() => setTheme('light')} className={`${pill(theme === 'light')} flex items-center gap-1.5`}>
                    <Sun className="w-3.5 h-3.5" />
                    {c.themeLight}
                  </button>
                  <button onClick={() => setTheme('dark')} className={`${pill(theme === 'dark')} flex items-center gap-1.5`}>
                    <Moon className="w-3.5 h-3.5" />
                    {c.themeDark}
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {installPrompt.canInstall && (
                <button
                  onClick={() => {
                    onClose();
                    installPrompt.install();
                  }}
                  className="w-full h-12 rounded-2xl hairline flex items-center justify-center gap-2 text-sm text-[var(--text)] cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  {t.installApp}
                </button>
              )}
              {installPrompt.iosHint && <p className="text-xs text-[var(--text-muted)]">{t.installAppIos}</p>}
              <button
                onClick={() => {
                  onClose();
                  openBookingModal();
                }}
                className="w-full h-14 rounded-2xl neon text-sm uppercase tracking-[0.14em] font-medium cursor-pointer"
              >
                {themeButtonText || t.quickBookBtn}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
