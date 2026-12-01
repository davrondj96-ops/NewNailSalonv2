import React, { createContext, useContext, useEffect, useState } from 'react';
import { safeGet, safeSet } from '../lib/safeStorage';
import { syncTelegramColors, telegramWebApp } from '../lib/telegram';

type Theme = 'dark' | 'light';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = safeGet('nailartistry_theme');
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
    // Открыто в Telegram — как тема Telegram
    const tgScheme = telegramWebApp()?.colorScheme;
    if (tgScheme === 'dark' || tgScheme === 'light') return tgScheme;
    // Фирменная тема студии — светлая; тёмную клиент включает сам
    return 'light';
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    safeSet('nailartistry_theme', theme);
    syncTelegramColors();
  }, [theme]);

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
