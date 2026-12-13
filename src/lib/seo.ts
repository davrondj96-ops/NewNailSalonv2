import { PublicSettings } from '../types/database';
import { telegramStartParam } from './telegram';

/** Разделы сайта, на которые можно дать прямую ссылку: ?tab=chat, ?tab=inspo … */
export const LINKABLE_TABS = ['home', 'articles', 'inspo', 'appointments', 'chat', 'profile', 'reviews', 'contacts', 'services', 'portfolio', 'masters', 'gifts', 'about'] as const;
export type LinkableTab = (typeof LINKABLE_TABS)[number];

export function isLinkableTab(v: string | null): v is LinkableTab {
  return !!v && (LINKABLE_TABS as readonly string[]).includes(v);
}

/** Параметры прямой ссылки: вкладка и «открыть запись» (с услугой/мастером). */
export function readDeepLink(): { tab: LinkableTab | null; book: boolean; serviceId: string | null; masterId: string | null } {
  try {
    const p = new URLSearchParams(window.location.search);
    // Ссылка на бота t.me/<бот>/<app>?startapp=book | service_<id> | chat …
    const start = telegramStartParam();
    if (start) {
      if (start === 'book') return { tab: null, book: true, serviceId: null, masterId: null };
      if (start.startsWith('service_')) return { tab: null, book: true, serviceId: start.slice(8), masterId: null };
      if (isLinkableTab(start)) return { tab: start, book: false, serviceId: null, masterId: null };
    }
    const tab = p.get('tab');
    return {
      tab: isLinkableTab(tab) ? tab : null,
      book: p.has('book'),
      serviceId: p.get('service'),
      masterId: p.get('master'),
    };
  } catch {
    return { tab: null, book: false, serviceId: null, masterId: null };
  }
}

/** Адрес страницы отражает раздел (без перезагрузки): ссылку из адресной строки можно отправить. */
export function syncTabToUrl(tab: string) {
  try {
    const url = new URL(window.location.href);
    if (tab === 'home') url.searchParams.delete('tab');
    else url.searchParams.set('tab', tab);
    // Одноразовые параметры прямой ссылки после открытия больше не нужны
    url.searchParams.delete('book');
    url.searchParams.delete('service');
    url.searchParams.delete('master');
    url.searchParams.delete('src'); // источник уже запомнен (lib/supabase.ts)
    const next = url.pathname + (url.search ? url.search : '') + url.hash;
    if (next !== window.location.pathname + window.location.search + window.location.hash) {
      window.history.replaceState({}, '', next);
    }
  } catch {
    /* ignore */
  }
}

const TAB_TITLES: Record<string, { ru: string; uz: string; en: string }> = {
  home: { ru: 'Салон маникюра — онлайн-запись', uz: "Manikyur saloni — onlayn yozilish", en: 'Nail salon — book online' },
  articles: { ru: 'Гид по уходу за ногтями', uz: "Tirnoq parvarishi bo'yicha qo'llanma", en: 'Nail care guide' },
  inspo: { ru: 'Идеи дизайна ногтей', uz: "Tirnoq dizayni g'oyalari", en: 'Nail design ideas' },
  appointments: { ru: 'Мои записи', uz: 'Yozilishlarim', en: 'My appointments' },
  chat: { ru: 'Чат с салоном', uz: 'Salon bilan chat', en: 'Chat with the salon' },
  profile: { ru: 'Профиль', uz: 'Profil', en: 'Profile' },
  reviews: { ru: 'Отзывы клиентов', uz: 'Mijozlar sharhlari', en: 'Client reviews' },
  contacts: { ru: 'Контакты и адрес', uz: 'Kontaktlar va manzil', en: 'Contacts & address' },
  services: { ru: 'Услуги и цены', uz: 'Xizmatlar va narxlar', en: 'Services & prices' },
  portfolio: { ru: 'Портфолио', uz: 'Portfolio', en: 'Portfolio' },
  masters: { ru: 'Мастера', uz: 'Ustalar', en: 'Masters' },
  gifts: { ru: 'Сертификаты и клуб', uz: 'Sertifikatlar va klub', en: 'Gift cards & club' },
  about: { ru: 'О салоне', uz: 'Salon haqida', en: 'About the salon' },
};

function setMeta(selector: string, attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

/** Заголовок вкладки браузера и описание — по разделу и названию салона. */
export function updateSeo(tab: string, language: 'ru' | 'uz' | 'en', settings: PublicSettings | null) {
  const salon = settings?.salon_name?.trim() || 'NailArtistry';
  const t = TAB_TITLES[tab] ?? TAB_TITLES.home;
  const title = `${t[language]} | ${salon}`;
  document.title = title;
  document.documentElement.lang = language;
  setMeta('meta[property="og:title"]', 'property', 'og:title', title);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
}

/**
 * Разметка schema.org (BeautySalon) для Google/Яндекса: название, адрес, телефон, часы, рейтинг.
 * Обновляется, когда загружены настройки салона и отзывы.
 */
export function updateStructuredData(settings: PublicSettings | null, rating?: { value: number; count: number }) {
  if (!settings) return;
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'NailSalon',
    name: settings.salon_name || 'NailArtistry',
    url: window.location.origin + import.meta.env.BASE_URL,
    image: window.location.origin + import.meta.env.BASE_URL + 'og-image.png',
    priceRange: '$$',
  };
  if (settings.salon_phone) data.telephone = settings.salon_phone;
  if (settings.salon_address) {
    data.address = { '@type': 'PostalAddress', streetAddress: settings.salon_address, addressLocality: 'Ташкент', addressCountry: 'UZ' };
  }
  if (settings.salon_working_hours) {
    // «08:00-20:00» → «Mo-Su 08:00-20:00» (формат schema.org); другой текст оставляем как есть
    const h = settings.salon_working_hours.trim();
    data.openingHours = /^\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}$/.test(h) ? `Mo-Su ${h.replace(/\s+/g, '')}` : h;
  }
  if (rating && rating.count > 0) {
    data.aggregateRating = { '@type': 'AggregateRating', ratingValue: rating.value.toFixed(1), reviewCount: rating.count };
  }
  let el = document.getElementById('ld-salon') as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = 'ld-salon';
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}
