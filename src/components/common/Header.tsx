import React, { useEffect, useState } from 'react';
import { Globe, MessageCircle, Moon, Sun, User } from 'lucide-react';
import { useI18n, Language } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { HEADER_SECTIONS, HOME_SECTIONS } from '../../lib/homeSections';
import { useActiveSection } from '../../lib/useActiveSection';
import { useAuth } from '../../context/AuthContext';
import { useBooking } from '../../context/BookingContext';
import { useTheme } from '../../context/ThemeContext';
import { useHolidayTheme } from '../../context/HolidayThemeContext';
import { getClientAvatarSignedUrl } from '../../lib/supabase';
import { useUnreadChat } from '../../lib/useUnreadChat';
import { Wordmark } from './Wordmark';
import { SiteMenu } from './SiteMenu';
import { AppDrawer } from './AppDrawer';
import { APP_LAYOUT } from '../../lib/appLayout';
import { Garland } from '../holiday/Garland';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  /** Переход к разделу главной (с другой вкладки — сначала на главную) */
  onSection: (id: string) => void;
}

/** Иконка-бургер из двух линий */
export const BurgerIcon: React.FC<{ open?: boolean }> = ({ open }) => (
  <span className="relative block w-5 h-3" aria-hidden="true">
    <span
      className={`absolute left-0 right-0 h-px bg-current transition-transform duration-300 ${
        open ? 'top-1/2 rotate-45' : 'top-0.5'
      }`}
    />
    <span
      className={`absolute left-0 right-0 h-px bg-current transition-transform duration-300 ${
        open ? 'top-1/2 -rotate-45' : 'bottom-0.5'
      }`}
    />
  </span>
);

/** Три точки на кнопке записи */
const Dots: React.FC = () => (
  <span className="flex items-center gap-[3px]" aria-hidden="true">
    <span className="w-1 h-1 rounded-full bg-current opacity-60" />
    <span className="w-1 h-1 rounded-full bg-current" />
    <span className="w-1 h-1 rounded-full bg-current opacity-60" />
  </span>
);

/**
 * Шапка из отдельных плашек, «висящих» над страницей: логотип, разделы главной
 * (подсвечивается текущий), служебные кнопки с «Меню» и кнопка записи.
 */
export const Header: React.FC<HeaderProps> = ({ currentTab, setCurrentTab, onSection }) => {
  const { language, setLanguage, t } = useI18n();
  const c = getHomeCopy(language);
  const { clientProfile } = useAuth();
  const { openBookingModal } = useBooking();
  const { theme, toggleTheme } = useTheme();
  const { themeButtonText, holidayTheme } = useHolidayTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const unread = useUnreadChat(currentTab);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const activeSection = useActiveSection(HOME_SECTIONS, currentTab === 'home');

  useEffect(() => {
    if (clientProfile?.photo_path) {
      getClientAvatarSignedUrl(clientProfile.photo_path).then(setAvatarUrl);
    } else {
      setAvatarUrl(null);
    }
  }, [clientProfile?.photo_path]);

  const toggleLanguage = () => {
    const next: Record<Language, Language> = { ru: 'uz', uz: 'en', en: 'ru' };
    setLanguage(next[language]);
  };

  const go = (tab: string) => {
    setCurrentTab(tab);
    setMenuOpen(false);
  };

  const iconBtn =
    'h-10 w-10 rounded-xl flex items-center justify-center text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--almond)] transition-colors cursor-pointer';

  return (
    <>
      <header className="sticky top-0 z-40 px-2.5 md:px-6 pt-2.5 md:pt-4 pb-2.5 pointer-events-none">
        <div className="flex items-stretch gap-1.5 md:gap-2 pointer-events-auto">
          {/* Логотип */}
          <button
            onClick={() => go('home')}
            className="plate px-4 md:px-6 shrink-0 cursor-pointer"
            aria-label={t.navHome}
          >
            <Wordmark className="text-[22px] md:text-2xl" />
          </button>

          {/* Разделы главной */}
          {HEADER_SECTIONS.map((id) => {
            const isActive = currentTab === 'home' && activeSection === id;
            return (
              <button
                key={id}
                onClick={() => onSection(id)}
                className={`plate hidden lg:flex px-6 text-xs uppercase tracking-[0.14em] cursor-pointer ${
                  isActive
                    ? '!bg-[var(--text)] text-[var(--bg)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {c.sectionNames[id]}
              </button>
            );
          })}

          {/* Служебные кнопки и «Меню» */}
          <div className="plate flex-1 min-w-0 justify-end gap-1 px-1.5 md:px-2">
            <button onClick={toggleTheme} className={iconBtn} aria-label={`${c.theme}: ${theme === 'dark' ? c.themeLight : c.themeDark}`} title={theme === 'dark' ? c.themeLight : c.themeDark}>
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={toggleLanguage}
              className="h-10 px-2.5 rounded-xl flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--almond)] transition-colors cursor-pointer"
              title="Сменить язык"
            >
              <Globe className="w-3.5 h-3.5" />
              {language}
            </button>
            <button
              onClick={() => go('chat')}
              className={`hidden md:flex relative ${iconBtn} ${currentTab === 'chat' ? '!bg-[var(--almond)] !text-[var(--text)]' : ''}`}
              aria-label={t.navChatSalon}
              title={t.navChatSalon}
            >
              <MessageCircle className="w-4 h-4" />
              {unread > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full neon text-[9px] leading-4 font-semibold text-center">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </button>
            <button
              onClick={() => go('profile')}
              className={`hidden md:flex overflow-hidden ${iconBtn} ${currentTab === 'profile' ? '!bg-[var(--almond)] !text-[var(--text)]' : ''}`}
              aria-label={t.navProfile}
              title={clientProfile?.first_name || t.navProfile}
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt="" className="w-7 h-7 rounded-lg object-cover" />
              ) : clientProfile?.first_name ? (
                <span className="font-serif text-lg">{clientProfile.first_name[0].toUpperCase()}</span>
              ) : (
                <User className="w-4 h-4" />
              )}
            </button>
            <button
              onClick={() => setMenuOpen(true)}
              className="h-10 pl-3 pr-3.5 ml-0.5 rounded-xl flex items-center gap-3 text-xs uppercase tracking-[0.14em] text-[var(--text)] hover:bg-[var(--almond)] transition-colors cursor-pointer"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
            >
              <span className="hidden sm:inline">{c.menu}</span>
              <BurgerIcon />
            </button>
          </div>

          {/* Запись */}
          <button
            data-magnetic
                onClick={() => openBookingModal()}
            className="plate neon !bg-[var(--btn)] hover:!bg-[var(--btn-hover)] hidden sm:flex px-6 gap-4 text-xs uppercase tracking-[0.14em] font-medium whitespace-nowrap cursor-pointer"
          >
            {themeButtonText || t.quickBookBtn}
            <Dots />
          </button>
        </div>
        {holidayTheme?.decor === 'snow' && <Garland />}
      </header>

      {APP_LAYOUT ? (
        <AppDrawer open={menuOpen} onClose={() => setMenuOpen(false)} currentTab={currentTab} onTab={go} />
      ) : (
      <SiteMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        currentTab={currentTab}
        activeSection={activeSection}
        onTab={go}
        onSection={(id) => {
          setMenuOpen(false);
          onSection(id);
        }}
      />
      )}
    </>
  );
};
