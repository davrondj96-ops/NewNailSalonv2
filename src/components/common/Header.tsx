import React, { useState } from 'react';
import { 
 Sparkles,
  Globe,
  User,
  MessageCircle, 
  Menu, 
  X, 
  BookOpen, 
  Home, 
  Star, 
  MapPin, 
  CalendarDays,
  ChevronRight,
  Sun,
  Moon,
  Download
} from 'lucide-react';
import { useI18n, Language } from '../../lib/i18n';
import { useAuth } from '../../context/AuthContext';
import { useBooking } from '../../context/BookingContext';
import { useTheme } from '../../context/ThemeContext';
import { useHolidayTheme } from '../../context/HolidayThemeContext';
import { getClientAvatarSignedUrl } from '../../lib/supabase';
import { useUnreadChat } from '../../lib/useUnreadChat';
import { useInstallPrompt } from '../../lib/pwa';
import { Wordmark } from './Wordmark';
import { ScrollNavigator } from './ScrollNavigator';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentTab, setCurrentTab }) => {
  const { language, setLanguage, t } = useI18n();
  const { clientProfile } = useAuth();
  const { openBookingModal } = useBooking();
  const { theme, toggleTheme } = useTheme();
  const { themeButtonText } = useHolidayTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const unread = useUnreadChat(currentTab);
  const installPrompt = useInstallPrompt();
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (clientProfile?.photo_path) {
      getClientAvatarSignedUrl(clientProfile.photo_path).then(setAvatarUrl);
    } else {
      setAvatarUrl(null);
    }
  }, [clientProfile?.photo_path]);

  const toggleLanguage = () => {
    const nextLang: Record<Language, Language> = {
      ru: 'uz',
      uz: 'en',
      en: 'ru'
    };
    setLanguage(nextLang[language]);
  };

  const navItems = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'articles', label: t.navArticles, icon: BookOpen },
    { id: 'inspo', label: t.navInspo, icon: Sparkles },
    { id: 'appointments', label: t.navAppointments, icon: CalendarDays },
    { id: 'reviews', label: t.navReviews, icon: Star },
    { id: 'contacts', label: t.navContacts, icon: MapPin },
  ];

  const handleNavClick = (tabId: string) => {
    setCurrentTab(tabId);
    setMobileMenuOpen(false);
  };

  const iconBtn =
    'h-9 w-9 rounded-full hairline hover:bg-[var(--almond)] text-[var(--text-2)] hover:text-[var(--text)] flex items-center justify-center transition-colors cursor-pointer';

  return (
    <header className="sticky top-0 z-40 w-full glass-frosted !border-x-0 !border-t-0">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 md:px-10 h-16 md:h-20 flex items-center justify-between gap-4">
        <button onClick={() => handleNavClick('home')} className="shrink-0 cursor-pointer focus:outline-none" aria-label={t.navHome}>
          <Wordmark className="text-2xl md:text-[26px]" />
        </button>

        <nav className="hidden lg:flex items-center gap-7 text-sm">
          {navItems.map((item) => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 whitespace-nowrap transition-colors cursor-pointer ${
                  isActive ? 'text-[var(--text)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {item.label}
                {isActive && <span className="absolute left-0 right-0 -bottom-1 h-px bg-[var(--accent)]" />}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
            title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            className={iconBtn}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={toggleLanguage}
            title="Сменить язык"
            className="h-9 px-3 rounded-full hairline hover:bg-[var(--almond)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-2)] hover:text-[var(--text)] flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{language}</span>
          </button>

          <button
            onClick={() => handleNavClick('chat')}
            className={`hidden md:flex ${iconBtn} relative ${currentTab === 'chat' ? '!bg-[var(--almond)] !text-[var(--text)]' : ''}`}
            title={t.navChatSalon}
            aria-label={t.navChatSalon}
          >
            <MessageCircle className="w-4 h-4" />
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full neon text-[10px] leading-[18px] font-semibold text-center">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>

          <button
            onClick={() => handleNavClick('profile')}
            title={clientProfile?.first_name || t.navProfile}
            aria-label={t.navProfile}
            className={`hidden sm:flex ${iconBtn} overflow-hidden ${currentTab === 'profile' ? '!border-[var(--accent)]' : ''}`}
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
            ) : clientProfile?.first_name ? (
              <span className="font-serif text-base text-[var(--text)]">{clientProfile.first_name[0].toUpperCase()}</span>
            ) : (
              <User className="w-4 h-4" />
            )}
          </button>

          <button
            onClick={() => openBookingModal()}
            className="hidden sm:inline-flex px-5 py-2.5 rounded-full neon text-xs md:text-sm font-medium tracking-wide whitespace-nowrap cursor-pointer"
          >
            {themeButtonText || t.quickBookBtn}
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`lg:hidden ${iconBtn}`}
            aria-label="Открыть меню"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {currentTab === 'home' && !mobileMenuOpen && <ScrollNavigator />}

      {mobileMenuOpen && (
        <div className="lg:hidden hairline-t bg-[var(--bg)]">
          <div className="max-w-6xl mx-auto px-5 sm:px-6 py-3">
            {[...navItems, { id: 'profile', label: t.navProfile, icon: User }].map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between py-3 hairline-b text-sm transition-colors cursor-pointer ${
                    isActive ? 'text-[var(--accent)]' : 'text-[var(--text)]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 opacity-70" />
                    {item.label}
                  </span>
                  <ChevronRight className="w-4 h-4 opacity-40" />
                </button>
              );
            })}

            {(installPrompt.canInstall || installPrompt.iosHint) && (
              <div className="pt-3">
                {installPrompt.canInstall ? (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      installPrompt.install();
                    }}
                    className="w-full py-3 rounded-full hairline text-xs font-medium text-[var(--text)] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>{t.installApp}</span>
                  </button>
                ) : (
                  <p className="text-[11px] text-[var(--text-muted)] text-center px-2">{t.installAppIos}</p>
                )}
              </div>
            )}

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                openBookingModal();
              }}
              className="w-full mt-3 py-3.5 rounded-full neon text-sm font-medium tracking-wide cursor-pointer"
            >
              {themeButtonText || t.quickBookBtn}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
