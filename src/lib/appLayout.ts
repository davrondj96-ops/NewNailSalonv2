import type { Language } from './i18n';
import { APP_LAYOUT_FLAG, type HomeSectionId } from './homeSections';
import { isNativeApp } from './native';

/**
 * Раскладка «приложение»: короткая главная и отдельные разделы в боковом меню.
 * Включена в Android-приложении; в браузере её можно посмотреть по ссылке ?app_layout=1 (выключить — ?app_layout=0).
 */
function detectAppLayout(): boolean {
  if (isNativeApp()) return true;
  try {
    const p = new URLSearchParams(window.location.search).get('app_layout');
    if (p === '1') sessionStorage.setItem('nailartistry_app_layout', '1');
    if (p === '0') sessionStorage.removeItem('nailartistry_app_layout');
    return sessionStorage.getItem('nailartistry_app_layout') === '1';
  } catch {
    return false;
  }
}

export const APP_LAYOUT = typeof window !== 'undefined' && detectAppLayout();
APP_LAYOUT_FLAG.value = APP_LAYOUT;

/** Пункты бокового меню приложения — в этом порядке */
export const APP_TABS = [
  'home',
  'services',
  'portfolio',
  'inspo',
  'masters',
  'reviews',
  'gifts',
  'about',
  'contacts',
  'articles',
  'appointments',
  'chat',
  'profile',
] as const;
export type AppTab = (typeof APP_TABS)[number];

/** В каком разделе приложения живёт блок главной сайта */
export const SECTION_TAB: Record<HomeSectionId, AppTab> = {
  slots: 'home',
  promos: 'home',
  location: 'contacts',
  philosophy: 'about',
  sterilization: 'about',
  faq: 'about',
  portfolio: 'portfolio',
  quiz: 'services',
  prices: 'services',
  masters: 'masters',
  reviews: 'reviews',
  gift: 'gifts',
  club: 'gifts',
};

const LABELS: Record<Language, Record<AppTab, string>> = {
  ru: {
    home: 'Главная',
    services: 'Услуги и цены',
    portfolio: 'Портфолио',
    inspo: 'Идеи дизайна',
    masters: 'Мастера',
    reviews: 'Отзывы',
    gifts: 'Сертификаты и клуб',
    about: 'О салоне',
    contacts: 'Контакты и карта',
    articles: 'Гид по уходу',
    appointments: 'Мои записи',
    chat: 'Чат с салоном',
    profile: 'Профиль',
  },
  uz: {
    home: 'Bosh sahifa',
    services: 'Xizmatlar va narxlar',
    portfolio: 'Portfolio',
    inspo: "Dizayn g'oyalari",
    masters: 'Ustalar',
    reviews: 'Sharhlar',
    gifts: 'Sertifikatlar va klub',
    about: 'Salon haqida',
    contacts: 'Kontaktlar va xarita',
    articles: "Parvarish qo'llanmasi",
    appointments: 'Yozilishlarim',
    chat: 'Salon bilan chat',
    profile: 'Profil',
  },
  en: {
    home: 'Home',
    services: 'Services & prices',
    portfolio: 'Portfolio',
    inspo: 'Design ideas',
    masters: 'Masters',
    reviews: 'Reviews',
    gifts: 'Gift cards & club',
    about: 'About the salon',
    contacts: 'Contacts & map',
    articles: 'Care guide',
    appointments: 'My appointments',
    chat: 'Chat with the salon',
    profile: 'Profile',
  },
};

export const appTabLabel = (lang: Language, tab: AppTab) => LABELS[lang][tab];

/** Подписи групп меню */
export const APP_GROUPS: Record<Language, { salon: string; mine: string; book: string }> = {
  ru: { salon: 'Салон', mine: 'Моё', book: 'Записаться' },
  uz: { salon: 'Salon', mine: 'Meniki', book: 'Yozilish' },
  en: { salon: 'Salon', mine: 'Mine', book: 'Book now' },
};
