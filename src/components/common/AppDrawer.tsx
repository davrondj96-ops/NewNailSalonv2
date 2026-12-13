import React, { useEffect } from 'react';
import {
  Home,
  Scissors,
  Images,
  Sparkles,
  Users,
  Star,
  Gift,
  Info,
  MapPin,
  BookOpen,
  CalendarCheck,
  MessageCircle,
  User,
  X,
  Moon,
  Sun,
  CalendarPlus,
  Palette,
} from 'lucide-react';
import { useI18n, Language } from '../../lib/i18n';
import { APP_GROUPS, AppTab, appTabLabel } from '../../lib/appLayout';
import { useBooking } from '../../context/BookingContext';
import { useTheme } from '../../context/ThemeContext';
import { useHolidayTheme } from '../../context/HolidayThemeContext';
import { useUnreadChat } from '../../lib/useUnreadChat';
import { useBackClose } from '../../lib/backStack';
import { Wordmark } from './Wordmark';
import { isNativeApp, openNailStudio } from '../../lib/native';

const ICONS: Record<AppTab, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  home: Home,
  services: Scissors,
  portfolio: Images,
  inspo: Sparkles,
  masters: Users,
  reviews: Star,
  gifts: Gift,
  about: Info,
  contacts: MapPin,
  articles: BookOpen,
  appointments: CalendarCheck,
  chat: MessageCircle,
  profile: User,
};

const SALON: AppTab[] = ['home', 'services', 'portfolio', 'inspo', 'masters', 'reviews', 'gifts', 'about', 'contacts', 'articles'];
const MINE: AppTab[] = ['appointments', 'chat', 'profile'];

const STUDIO_LABEL: Record<Language, string> = { ru: 'Студия дизайна', uz: 'Dizayn studiyasi', en: 'Design studio' };

const LANGS: Language[] = ['ru', 'uz', 'en'];

interface AppDrawerProps {
  open: boolean;
  onClose: () => void;
  currentTab: string;
  onTab: (tab: string) => void;
}

/** Боковое меню приложения: разделы салона, «Моё», язык, тема и запись. */
export const AppDrawer: React.FC<AppDrawerProps> = ({ open, onClose, currentTab, onTab }) => {
  const { t, language, setLanguage } = useI18n();
  const { openBookingModal } = useBooking();
  const { theme, toggleTheme } = useTheme();
  const { themeButtonText } = useHolidayTheme();
  const unread = useUnreadChat(currentTab);
  const g = APP_GROUPS[language];

  useBackClose(open, onClose);

  // Прокрутка страницы под меню заблокирована
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const item = (tab: AppTab) => {
    const Icon = ICONS[tab];
    const active = currentTab === tab;
    return (
      <li key={tab}>
        <button
          onClick={() => onTab(tab)}
          className={`w-full flex items-center gap-3.5 h-11 px-3.5 rounded-2xl text-left text-[15px] transition-colors cursor-pointer ${
            active ? 'bg-[var(--almond)] text-[var(--text)] font-medium' : 'text-[var(--text-2)] hover:bg-[var(--almond)]/60'
          }`}
          aria-current={active ? 'page' : undefined}
        >
          <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`} strokeWidth={1.7} />
          <span className="flex-1 truncate">{appTabLabel(language, tab)}</span>
          {tab === 'chat' && unread > 0 && (
            <span className="min-w-5 h-5 px-1.5 rounded-full neon text-[10px] leading-5 font-semibold text-center">{unread > 9 ? '9+' : unread}</span>
          )}
        </button>
      </li>
    );
  };

  return (
    <div className={`app-drawer fixed inset-0 z-[58] ${open ? 'is-open' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div className="app-drawer-scrim absolute inset-0 bg-[var(--overlay)]" onClick={onClose} />
      <aside
        className="app-drawer-panel absolute inset-y-0 left-0 w-[84vw] max-w-[340px] bg-[var(--card)] shadow-2xl flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-label={t.navHome}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-3 shrink-0">
          <Wordmark className="text-2xl" />
          <button
            onClick={onClose}
            className="h-10 w-10 -mr-2 rounded-xl flex items-center justify-center text-[var(--text-2)] hover:bg-[var(--almond)] cursor-pointer"
            aria-label={t.close ?? 'Закрыть'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 min-h-0 overflow-y-auto px-2.5 pb-3">
          <p className="eyebrow px-3.5 pt-2 pb-2">{g.salon}</p>
          <ul className="space-y-0.5">
            {SALON.slice(0, 4).map(item)}
            {isNativeApp() && (
              <li>
                <button
                  onClick={() => {
                    onClose();
                    openNailStudio().catch(() => undefined);
                  }}
                  className="w-full flex items-center gap-3.5 h-11 px-3.5 rounded-2xl text-left text-[15px] text-[var(--text-2)] hover:bg-[var(--almond)]/60 transition-colors cursor-pointer"
                >
                  <Palette className="w-[18px] h-[18px] shrink-0 text-[var(--accent)]" strokeWidth={1.7} />
                  <span className="flex-1 truncate">{STUDIO_LABEL[language]}</span>
                  <span className="h-5 px-1.5 rounded-full bg-[var(--blush)] text-[var(--accent-deep)] text-[10px] leading-5 font-semibold">NEW</span>
                </button>
              </li>
            )}
            {SALON.slice(4).map(item)}
          </ul>
          <p className="eyebrow px-3.5 pt-5 pb-2">{g.mine}</p>
          <ul className="space-y-0.5">{MINE.map(item)}</ul>
        </nav>

        <div className="shrink-0 border-t border-[var(--hairline)] px-4 pt-3 pb-4 space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex gap-1 flex-1">
              {LANGS.map((l) => (
                <button
                  key={l}
                  onClick={() => setLanguage(l)}
                  className={`h-9 flex-1 rounded-xl text-xs font-semibold uppercase cursor-pointer ${
                    language === l ? 'bg-[var(--text)] text-[var(--bg)]' : 'bg-[var(--almond)] text-[var(--text-muted)]'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
            <button
              onClick={toggleTheme}
              className="h-9 w-11 rounded-xl bg-[var(--almond)] flex items-center justify-center text-[var(--text-2)] cursor-pointer"
              aria-label={theme === 'dark' ? 'Light' : 'Dark'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
          <button
            onClick={() => {
              onClose();
              openBookingModal();
            }}
            className="w-full h-12 rounded-2xl neon text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4" />
            {themeButtonText || g.book}
          </button>
        </div>
      </aside>
    </div>
  );
};
