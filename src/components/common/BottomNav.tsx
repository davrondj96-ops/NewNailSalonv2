import React from 'react';
import { Home, Sparkles, CalendarPlus, MessageCircle, User } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { useUnreadChat } from '../../lib/useUnreadChat';
import { useBooking } from '../../context/BookingContext';

interface BottomNavProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, setCurrentTab }) => {
  const { t } = useI18n();
  const { openBookingModal, attachedInspos } = useBooking();
  const unread = useUnreadChat(currentTab);

  return (
    <div className="md:hidden fixed bottom-3 left-3 right-3 z-50 max-w-md mx-auto">
      <div className="glass-frosted rounded-full px-3 py-2">
        <div className="grid grid-cols-5 items-center">
          
          {/* 1. Главная */}
          <button
            onClick={() => setCurrentTab('home')}
            className={`flex flex-col items-center justify-center py-1 transition-all cursor-pointer ${
              currentTab === 'home' ? 'text-[var(--accent-hi)] font-bold scale-105' : 'text-[var(--text-2)] hover:text-[var(--text)] drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]'
            }`}
          >
            <div className="relative">
              <Home className="w-5 h-5" />
              {currentTab === 'home' && (
                <span className="neon-dot absolute -bottom-1.5 left-1/2 -translate-x-1/2 !w-1.5 !h-1.5" />
              )}
            </div>
            <span className="text-[10px] font-medium tracking-tight mt-1 truncate max-w-[54px]">
              {t.navHome}
            </span>
          </button>

          {/* 2. Чат с салоном («Гид по уходу» — в меню ☰ шапки) */}
          <button
            onClick={() => setCurrentTab('chat')}
            className={`flex flex-col items-center justify-center py-1 transition-all cursor-pointer relative ${
              currentTab === 'chat' ? 'text-[var(--accent-hi)] font-bold scale-105' : 'text-[var(--text-2)] hover:text-[var(--text)] drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]'
            }`}
          >
            <div className="relative">
              <MessageCircle className="w-5 h-5" />
              {unread > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 text-[9px] leading-4 font-bold neon text-white rounded-full text-center">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
              {currentTab === 'chat' && (
                <span className="neon-dot absolute -bottom-1.5 left-1/2 -translate-x-1/2 !w-1.5 !h-1.5" />
              )}
            </div>
            <span className="text-[10px] font-medium tracking-tight mt-1 truncate max-w-[54px]">
              {t.navChat}
            </span>
          </button>

          {/* 3. Центр: Записаться (Neon Floating Button) */}
          <div className="flex items-center justify-center -mt-6">
            <button
              onClick={() => openBookingModal()}
              className="w-12 h-12 rounded-full neon flex items-center justify-center text-white active:scale-90 transition-transform cursor-pointer shadow-lg"
              aria-label={t.quickBookBtn}
            >
              <CalendarPlus className="w-5 h-5" />
            </button>
          </div>

          {/* 4. Идеи (Inspo) */}
          <button
            onClick={() => setCurrentTab('inspo')}
            className={`flex flex-col items-center justify-center py-1 transition-all cursor-pointer relative ${
              currentTab === 'inspo' ? 'text-[var(--accent-hi)] font-bold scale-105' : 'text-[var(--text-2)] hover:text-[var(--text)] drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]'
            }`}
          >
            <div className="relative">
              <Sparkles className="w-5 h-5" />
              {attachedInspos.length > 0 && (
                <span className="absolute -top-1 -right-2 px-1 text-[8px] font-bold neon text-white rounded-full">
                  {attachedInspos.length}
                </span>
              )}
              {currentTab === 'inspo' && (
                <span className="neon-dot absolute -bottom-1.5 left-1/2 -translate-x-1/2 !w-1.5 !h-1.5" />
              )}
            </div>
            <span className="text-[10px] font-medium tracking-tight mt-1 truncate max-w-[54px]">
              {t.navInspo}
            </span>
          </button>

          {/* 5. Профиль */}
          <button
            onClick={() => setCurrentTab('profile')}
            className={`flex flex-col items-center justify-center py-1 transition-all cursor-pointer ${
              currentTab === 'profile' ? 'text-[var(--accent-hi)] font-bold scale-105' : 'text-[var(--text-2)] hover:text-[var(--text)] drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]'
            }`}
          >
            <div className="relative">
              <User className="w-5 h-5" />
              {currentTab === 'profile' && (
                <span className="neon-dot absolute -bottom-1.5 left-1/2 -translate-x-1/2 !w-1.5 !h-1.5" />
              )}
            </div>
            <span className="text-[10px] font-medium tracking-tight mt-1 truncate max-w-[54px]">
              {t.navProfile}
            </span>
          </button>

        </div>
      </div>
    </div>
  );
};
