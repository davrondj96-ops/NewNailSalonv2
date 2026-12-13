import { Capacitor, SystemBars, SystemBarsStyle, registerPlugin } from '@capacitor/core';
import { App } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { closeTopOverlay } from './backStack';

const AppTheme = registerPlugin<{ setBackground(o: { color: string }): Promise<void> }>('AppTheme');

const NailStudio = registerPlugin<{ open(o: { dark: boolean }): Promise<void> }>('NailStudio');

/** Открыть «Студию дизайна» (NailTrace) — родной экран приложения. */
export function openNailStudio(): Promise<void> {
  const dark = document.documentElement.classList.contains('dark');
  return NailStudio.open({ dark });
}

/** Сайт открыт внутри приложения (Android / iOS), а не в браузере. */
export const isNativeApp = () => Capacitor.isNativePlatform();

/** Разовая настройка приложения: класс для стилей, цвет значков строки состояния, заставка. */
export function initNativeApp() {
  if (!isNativeApp()) return;
  document.documentElement.classList.add('native-app');

  // Значки строки состояния: светлые на тёмной теме, тёмные на светлой
  const syncBars = () => {
    const dark = document.documentElement.classList.contains('dark');
    SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => undefined);
    // Полосы над и под страницей — цвета фона сайта
    const page = getComputedStyle(document.documentElement).getPropertyValue('--page').trim();
    if (/^#[0-9a-f]{6}$/i.test(page)) AppTheme.setBackground({ color: page }).catch(() => undefined);
  };
  syncBars();
  new MutationObserver(syncBars).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  // Заставка скрывается, как только страница отрисовалась
  requestAnimationFrame(() => setTimeout(() => SplashScreen.hide().catch(() => undefined), 150));
}

/**
 * Системная кнопка «Назад»: закрыть открытое окно → вернуться на главную → свернуть приложение.
 * Возвращает функцию отписки.
 */
export function bindNativeBackButton(isHome: () => boolean, goHome: () => void): () => void {
  if (!isNativeApp()) return () => undefined;
  const sub = App.addListener('backButton', () => {
    if (closeTopOverlay()) return;
    if (!isHome()) {
      goHome();
      return;
    }
    App.minimizeApp().catch(() => App.exitApp());
  });
  return () => {
    sub.then((h) => h.remove()).catch(() => undefined);
  };
}
