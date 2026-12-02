import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { HolidayTheme } from '../types/database';
import { fetchActiveHolidayTheme, isSupabaseConfigured, supabase } from '../lib/supabase';
import { useI18n, pickLang } from '../lib/i18n';
import { holidayPalette } from '../lib/holidayStyle';
import { useTheme } from './ThemeContext';
import { useAuth } from './AuthContext';

interface HolidayThemeContextType {
  theme: HolidayTheme | null;
  loading: boolean;
  holidayTheme: HolidayTheme | null;
  isLoading: boolean;
  isHolidayActive: boolean;
  themeTitle: string;
  themeSubtitle: string;
  themeRibbonText: string;
  themeButtonText: string;
  themeBadgeText: string;
  themeGiftText: string;
  refetchHolidayTheme: () => Promise<void>;
}

const HolidayThemeContext = createContext<HolidayThemeContextType | undefined>(undefined);

export const HolidayThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { language } = useI18n();
  const { user } = useAuth();
  const { theme } = useTheme();

  const [holidayTheme, setHolidayTheme] = useState<HolidayTheme | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Throttling ref for visibilitychange
  const lastVisibilityFetch = useRef<number>(0);

  const loadTheme = useCallback(async () => {
    try {
      // Только в разработке: ?previewHoliday=<key> показывает любой праздник (в собранный сайт не попадает).
      // Выключенные праздники сайту не видны — для них ?previewDecor=balloons&previewColors=9333EA,EC4899&previewTitle=…
      if (import.meta.env.DEV) {
        const p = new URLSearchParams(window.location.search);
        const key = p.get('previewHoliday');
        if (key) {
          const { data } = await supabase.from('holiday_themes').select('*').eq('key', key).maybeSingle();
          const { data: row } = data ? { data } : await supabase.from('holiday_themes').select('*').limit(1).maybeSingle();
          if (row) {
            const [c1, c2] = (p.get('previewColors') || '').split(',');
            const title = p.get('previewTitle');
            setHolidayTheme({
              ...(row as HolidayTheme),
              ...(data ? {} : { key }),
              ...(p.get('previewDecor') ? { decor: p.get('previewDecor')! } : {}),
              ...(c1 ? { primary_color: `#${c1}` } : {}),
              ...(c2 ? { secondary_color: `#${c2}` } : {}),
              ...(title ? { title, title_uz: title, title_en: title, button_text: 'Записаться', ribbon_text: title, subtitle: p.get('previewSubtitle') || '' } : {}),
              days_left: 3,
              ...(p.get('previewFree') ? { free_windows: Number(p.get('previewFree')) } : {}),
              ...(p.get('previewGifts') ? { promote_gifts: true } : {}),
              ...(p.get('previewTag') ? { inspiration_tag: p.get('previewTag') } : {}),
              ...(p.get('previewDeposit') ? { deposit_on_peak: true } : {}),
            });
            return;
          }
        }
      }
      const active = await fetchActiveHolidayTheme();
      setHolidayTheme(active);
    } catch (e) {
      console.warn('Failed to load active holiday theme:', e);
      setHolidayTheme(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 1. Initial load and re-fetch when user logs in / out
  useEffect(() => {
    loadTheme();
  }, [user, loadTheme]);

  // 2. Realtime subscription to `holiday_themes` table changes
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const channel = supabase
      .channel('holiday_themes_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'holiday_themes' },
        () => {
          loadTheme();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadTheme]);

  // 3. Periodic refresh every 30 minutes
  useEffect(() => {
    const THIRTY_MINUTES_MS = 30 * 60 * 1000;
    const interval = setInterval(() => {
      loadTheme();
    }, THIRTY_MINUTES_MS);

    return () => clearInterval(interval);
  }, [loadTheme]);

  // 4. Visibilitychange handler (tab returns to visible)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const now = Date.now();
        // At least 30 seconds since last visibility check to prevent excessive requests
        if (now - lastVisibilityFetch.current >= 30000) {
          lastVisibilityFetch.current = now;
          loadTheme();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [loadTheme]);

  // 5. Dynamic CSS variable & class injection when holiday is active
  useEffect(() => {
    const root = document.documentElement;
    if (holidayTheme) {
      // Мягкая палитра по типу декора (под дизайн сайта); неизвестный декор — цвета из админки
      const palette = holidayPalette(holidayTheme.decor, theme === 'dark' ? 'dark' : 'light');
      const primary = palette?.btn || holidayTheme.primary_color || '#E11D48';
      const secondary = palette?.btnHover || holidayTheme.secondary_color || primary;
      const bg = holidayTheme.background_color || primary;

      // Calculate on-primary contrast color (white or #2C2A29)
      const getLuminance = (hex: string): number => {
        const clean = hex.replace('#', '');
        if (clean.length < 6) return 0.5;
        const r = parseInt(clean.substring(0, 2), 16) / 255;
        const g = parseInt(clean.substring(2, 4), 16) / 255;
        const b = parseInt(clean.substring(4, 6), 16) / 255;
        const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
        return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
      };

      const pLum = getLuminance(primary);
      const darkLum = getLuminance('#2C2A29');
      const whiteLum = 1.0;
      const contrastWhite = (whiteLum + 0.05) / (pLum + 0.05);
      const contrastDark = (Math.max(pLum, darkLum) + 0.05) / (Math.min(pLum, darkLum) + 0.05);
      const onPrimary = contrastDark > contrastWhite ? '#2C2A29' : '#FFFFFF';

      const themeClass = `holiday-${holidayTheme.key}`;
      const decorClass = `decor-${holidayTheme.decor || 'none'}`;
      root.classList.add('holiday', themeClass, decorClass);
      const stage = palette?.stage || '#1F1C1A';
      root.style.setProperty('--holiday-stage', stage);
      root.style.setProperty('--holiday-stage-text', palette?.stageText || '#F3EFEA');
      root.style.setProperty('--holiday-stage-accent', palette?.stageAccent || primary);
      root.style.setProperty('--holiday-bulb-1', palette?.stageAccent || primary);
      root.style.setProperty('--holiday-bulb-2', primary);
      root.style.setProperty('--holiday-bulb-3', theme === 'dark' ? '#DDE7F0' : '#9FB6CC');
      root.style.setProperty('--holiday-wire', theme === 'dark' ? 'rgba(255,255,255,0.25)' : 'rgba(44,42,41,0.25)');

      root.style.setProperty('--accent', palette?.accent || primary);
      root.style.setProperty('--accent-hi', palette?.accent || primary);
      root.style.setProperty('--accent-deep', secondary);
      root.style.setProperty('--glow', `${primary}33`);
      root.style.setProperty('--btn', primary);
      root.style.setProperty('--btn-hover', secondary);
      root.style.setProperty('--blob1', primary);
      root.style.setProperty('--blob2', secondary);
      root.style.setProperty('--blob3', bg);
      root.style.setProperty('--holiday-primary', primary);
      root.style.setProperty('--holiday-secondary', secondary);
      root.style.setProperty('--holiday-bg', bg);
      root.style.setProperty('--holiday-on-primary', onPrimary);

      return () => {
        root.classList.remove('holiday', themeClass, decorClass);
        ['--holiday-stage', '--holiday-stage-text', '--holiday-stage-accent', '--holiday-bulb-1', '--holiday-bulb-2', '--holiday-bulb-3', '--holiday-wire'].forEach((v) =>
          root.style.removeProperty(v)
        );
        root.style.removeProperty('--accent');
        root.style.removeProperty('--accent-hi');
        root.style.removeProperty('--accent-deep');
        root.style.removeProperty('--glow');
        root.style.removeProperty('--btn');
        root.style.removeProperty('--btn-hover');
        root.style.removeProperty('--blob1');
        root.style.removeProperty('--blob2');
        root.style.removeProperty('--blob3');
        root.style.removeProperty('--holiday-primary');
        root.style.removeProperty('--holiday-secondary');
        root.style.removeProperty('--holiday-bg');
        root.style.removeProperty('--holiday-on-primary');
      };
    } else {
      // Revert dynamic overrides
      root.classList.remove('holiday');
      Array.from(root.classList).forEach((cls) => {
        if (cls.startsWith('holiday-')) {
          root.classList.remove(cls);
        }
      });
      root.style.removeProperty('--accent');
      root.style.removeProperty('--accent-hi');
      root.style.removeProperty('--accent-deep');
      root.style.removeProperty('--glow');
      root.style.removeProperty('--blob1');
      root.style.removeProperty('--blob2');
      root.style.removeProperty('--blob3');
      root.style.removeProperty('--holiday-primary');
      root.style.removeProperty('--holiday-secondary');
      root.style.removeProperty('--holiday-bg');
      root.style.removeProperty('--holiday-on-primary');
    }
  }, [holidayTheme, theme]);

  // Localized ready-to-display strings
  const themeTitle = holidayTheme
    ? pickLang(language, holidayTheme.title, holidayTheme.title_uz, holidayTheme.title_en)
    : '';

  const themeSubtitle = holidayTheme
    ? pickLang(language, holidayTheme.subtitle, holidayTheme.subtitle_uz, holidayTheme.subtitle_en)
    : '';

  const themeRibbonText = holidayTheme
    ? pickLang(language, holidayTheme.ribbon_text, holidayTheme.ribbon_text_uz, holidayTheme.ribbon_text_en)
    : '';

  const themeButtonText = holidayTheme
    ? pickLang(language, holidayTheme.button_text, holidayTheme.button_text_uz, holidayTheme.button_text_en)
    : '';

  const themeBadgeText = holidayTheme
    ? pickLang(language, holidayTheme.badge_text, holidayTheme.badge_text_uz, holidayTheme.badge_text_en)
    : '';

  const themeGiftText = holidayTheme
    ? pickLang(language, holidayTheme.gift_text, holidayTheme.gift_text_uz, holidayTheme.gift_text_en)
    : '';

  return (
    <HolidayThemeContext.Provider
      value={{
        theme: holidayTheme,
        loading: isLoading,
        holidayTheme,
        isLoading,
        isHolidayActive: Boolean(holidayTheme),
        themeTitle,
        themeSubtitle,
        themeRibbonText,
        themeButtonText,
        themeBadgeText,
        themeGiftText,
        refetchHolidayTheme: loadTheme,
      }}
    >
      {children}
    </HolidayThemeContext.Provider>
  );
};

export const useHolidayTheme = (): HolidayThemeContextType => {
  const context = useContext(HolidayThemeContext);
  if (!context) {
    throw new Error('useHolidayTheme must be used within a HolidayThemeProvider');
  }
  return context;
};
