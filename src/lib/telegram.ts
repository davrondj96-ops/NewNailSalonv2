/**
 * Telegram Mini App: сайт открыт кнопкой в боте салона.
 * Скрипт telegram-web-app.js подключается в index.html только при запуске из Telegram,
 * поэтому в обычном браузере здесь ничего не происходит.
 */

type TgBackButton = { show(): void; hide(): void; onClick(cb: () => void): void; offClick(cb: () => void): void };
type TgContactResponse = { response?: string; responseUnsafe?: unknown };
type TgWebApp = {
  initData: string;
  requestContact?(callback: (shared: boolean, response?: TgContactResponse) => void): void;
  initDataUnsafe?: { start_param?: string };
  colorScheme?: 'light' | 'dark';
  version?: string;
  ready(): void;
  expand(): void;
  setHeaderColor?(color: string): void;
  setBackgroundColor?(color: string): void;
  disableVerticalSwipes?(): void;
  isVersionAtLeast?(v: string): boolean;
  BackButton?: TgBackButton;
};

/** WebApp, если страница действительно открыта внутри Telegram (есть подписанные initData). */
export function telegramWebApp(): TgWebApp | null {
  if (typeof window === 'undefined') return null;
  const app = (window as any).Telegram?.WebApp as TgWebApp | undefined;
  return app && app.initData ? app : null;
}

export const isTelegramMiniApp = (): boolean => telegramWebApp() !== null;

/**
 * Параметр startapp из ссылки t.me/<бот>/<app>?startapp=… :
 * `book` — сразу запись, `service_<id>` — запись на услугу, имя вкладки (chat, appointments…) — раздел.
 */
export function telegramStartParam(): string | null {
  const p = telegramWebApp()?.initDataUnsafe?.start_param?.trim();
  return p ? p : null;
}

/** Подписанные данные запуска — для входа через Telegram (проверяет сервер). */
export function telegramInitData(): string | null {
  return telegramWebApp()?.initData || null;
}

/**
 * «Поделиться номером» в Telegram. Возвращает подписанный ответ (его проверяет сервер),
 * null — клиент отказался; 'unsupported' — старый Telegram без этой функции.
 */
export function requestTelegramContact(): Promise<string | null | 'unsupported'> {
  const app = telegramWebApp();
  if (!app?.requestContact || !app.isVersionAtLeast?.('6.9')) return Promise.resolve('unsupported');
  return new Promise((resolve) => {
    try {
      app.requestContact!((shared, response) => {
        resolve(shared && response?.response ? response.response : shared ? 'unsupported' : null);
      });
    } catch {
      resolve('unsupported');
    }
  });
}

function cssVar(name: string): string | null {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return /^#[0-9a-f]{6}$/i.test(v) ? v : null;
}

/** Подготовка при запуске: на весь экран, цвета шапки Telegram под тему сайта. */
export function initTelegram() {
  const app = telegramWebApp();
  if (!app) return;
  try {
    // Тема (как в Telegram, если клиент сам не выбирал) — в ThemeContext
    app.ready();
    app.expand();
    if (app.isVersionAtLeast?.('7.7')) app.disableVerticalSwipes?.();
    syncTelegramColors();
  } catch (e) {
    console.warn('Telegram init failed:', e);
  }
}

/** Шапка и фон Telegram — цветом фона сайта (вызывать и при смене темы). */
export function syncTelegramColors() {
  const app = telegramWebApp();
  if (!app || !app.isVersionAtLeast?.('6.1')) return;
  const bg = cssVar('--bg') ?? (document.documentElement.classList.contains('dark') ? '#07060d' : '#ffffff');
  try {
    app.setHeaderColor?.(bg);
    app.setBackgroundColor?.(bg);
  } catch { /* старый клиент Telegram */ }
}

/** Кнопка «Назад» в шапке Telegram: видна вне главной, возвращает на главную. */
export function bindTelegramBackButton(visible: boolean, onBack: () => void): () => void {
  const back = telegramWebApp()?.BackButton;
  if (!back || !telegramWebApp()?.isVersionAtLeast?.('6.1')) return () => {};
  if (!visible) {
    back.hide();
    return () => {};
  }
  back.onClick(onBack);
  back.show();
  return () => {
    back.offClick(onBack);
  };
}
