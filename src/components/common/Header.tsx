import React, { useState } from 'react';
import { 
  Sparkles, 
  Globe, 
  Calendar, 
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

  return (
    <header className="sticky top-3 z-40 px-3 sm:px-6 max-w-7xl 2xl:max-w-[1600px] mx-auto w-full transition-all">
      <div className="glass-frosted rounded-full px-3.5 sm:px-5 py-2.5 flex items-center justify-between shadow-lg">
        
        {/* Left: Brand Wordmark */}
        <button 
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 group text-left cursor-pointer focus:outline-none"
        >
          <div className="w-8 h-8 rounded-full neon flex items-center justify-center text-white font-['Unbounded'] font-bold text-sm shadow-md">
            N
          </div>
          <div className="flex flex-col">
            <span className="font-['Unbounded'] tracking-tight text-sm sm:text-base font-bold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors uppercase">
              NailArtistry
            </span>
            <span className="text-[8px] uppercase tracking-[0.2em] text-[var(--accent)] font-semibold -mt-0.5">
              Studio · Lounge
            </span>
          </div>
        </button>

        {/* Center: Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 text-xs font-medium">
          {navItems.map((item) => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`transition-all py-1.5 px-2.5 xl:px-3 2xl:px-3.5 whitespace-nowrap rounded-full cursor-pointer flex items-center gap-1.5 ${
                  isActive 
                    ? 'neon font-semibold text-white shadow-md' 
                    : 'text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--glass-top)]'
                }`}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Actions Zone */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          
          {/* Theme Toggle Button (Sun / Moon) */}
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
            title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            className="h-9 w-9 rounded-full bg-[var(--glass-top)] hover:bg-[var(--glass-bottom)] border border-[var(--glass-edge-bottom)] text-[var(--text-2)] hover:text-[var(--text)] flex items-center justify-center transition-all cursor-pointer shadow-sm hover:scale-105 active:scale-95"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4 text-purple-600" />
            )}
          </button>

          {/* Language Switcher */}
          <button
            onClick={toggleLanguage}
            title="Сменить язык"
            className="h-9 px-2.5 sm:px-3 rounded-full bg-[var(--glass-top)] hover:bg-[var(--glass-bottom)] border border-[var(--glass-edge-bottom)] text-xs font-semibold text-[var(--text-2)] hover:text-[var(--text)] flex items-center gap-1 transition-all cursor-pointer shadow-sm"
          >
            <Globe className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span className="uppercase text-[11px] font-bold">{language}</span>
          </button>

          {/* Чат с салоном — заметная кнопка с подписью и счётчиком непрочитанных */}
          <button
            onClick={() => handleNavClick('chat')}
            className={`hidden md:flex h-9 px-3.5 rounded-full items-center gap-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer relative hover:scale-105 active:scale-95 ${
              currentTab === 'chat'
                ? 'neon text-white'
                : 'border border-fuchsia-400/70 bg-gradient-to-r from-fuchsia-500/30 to-violet-500/30 text-[var(--text)] shadow-[0_0_14px_rgba(217,70,239,0.35)] hover:from-fuchsia-500/45 hover:to-violet-500/45'
            }`}
            title={t.chatTitle}
          >
            <span className="relative">
              <MessageCircle className="w-4 h-4" />
              <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[var(--bg)]" />
            </span>
            <span className="hidden 2xl:inline">{t.navChatSalon}</span>
            <span className="2xl:hidden">{t.navChat}</span>
            {unread > 0 && (
              <span className="min-w-5 h-5 px-1.5 rounded-full neon text-white text-[10px] leading-5 font-bold text-center">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>

          {/* Profile Trigger (Desktop/Tablet) */}
          <button
            onClick={() => handleNavClick('profile')}
            className="hidden sm:flex h-9 px-3 rounded-full bg-[var(--glass-top)] hover:bg-[var(--glass-bottom)] border border-[var(--glass-edge-bottom)] text-xs font-medium text-[var(--text)] items-center gap-2 transition-all cursor-pointer shadow-sm"
          >
            <div className="w-5 h-5 rounded-full neon overflow-hidden flex items-center justify-center text-[10px] text-white font-bold shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                clientProfile?.first_name ? clientProfile.first_name[0].toUpperCase() : 'N'
              )}
            </div>
            <span className="text-xs truncate max-w-[90px] font-medium text-[var(--text)] md:hidden xl:inline">
              {clientProfile?.first_name || t.navProfile}
            </span>
          </button>

          {/* Desktop Booking CTA */}
          <button
            onClick={() => openBookingModal()}
            className="hidden xl:flex items-center gap-2 px-4 py-2 rounded-full neon text-white text-xs font-semibold tracking-wide uppercase whitespace-nowrap shrink-0 active:scale-95 transition-all cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>{themeButtonText || t.quickBookBtn}</span>
          </button>

          {/* Mobile Hamburger Menu Trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden h-9 w-9 rounded-full bg-[var(--glass-top)] hover:bg-[var(--glass-bottom)] border border-[var(--glass-edge-bottom)] flex items-center justify-center text-[var(--text)] transition-colors cursor-pointer shadow-sm"
            aria-label="Открыть меню"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

        </div>

      </div>

      {/* MOBILE EXPANDABLE MENU DRAWER */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-2 glass-frosted rounded-3xl p-3 animate-fade-in shadow-2xl">
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-2xl text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'neon text-white font-semibold shadow-md'
                      : 'text-[var(--text-2)] hover:bg-[var(--glass-top)] hover:text-[var(--text)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                </button>
              );
            })}
          </div>

          {/* Установить сайт как приложение */}
          {(installPrompt.canInstall || installPrompt.iosHint) && (
            <div className="pt-3 mt-2 border-t border-[var(--glass-edge-bottom)]">
              {installPrompt.canInstall ? (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    installPrompt.install();
                  }}
                  className="w-full py-2.5 rounded-2xl glass text-xs font-semibold text-[var(--text)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[var(--accent)]" />
                  <span>{t.installApp}</span>
                </button>
              ) : (
                <p className="text-[11px] text-[var(--text-muted)] text-center px-2">{t.installAppIos}</p>
              )}
            </div>
          )}

          {/* Mobile Booking Button inside Drawer */}
          <div className="pt-3 mt-2 border-t border-[var(--glass-edge-bottom)]">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                openBookingModal();
              }}
              className="w-full py-3 rounded-2xl neon text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>{themeButtonText || t.quickBookBtn}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
