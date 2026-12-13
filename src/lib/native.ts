import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { App } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { closeTopOverlay } from './backStack';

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
