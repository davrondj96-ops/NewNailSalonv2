/** Координаты салона и ссылки на карты — из ссылки salon_map_url (Яндекс Карты или Google Maps). */
export interface LatLng {
  lat: number;
  lon: number;
}

const valid = (lat: number, lon: number) =>
  Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;

/**
 * Достаёт координаты из ссылки на карту:
 * Яндекс — whatshere[point]=lon,lat, pt=lon,lat или ll=lon,lat; Google — @lat,lon, q=lat,lon или query=lat,lon.
 */
export function parseMapCoords(url?: string | null): LatLng | null {
  if (!url) return null;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const p = u.searchParams;
  const pair = (v: string | null, lonFirst: boolean): LatLng | null => {
    if (!v) return null;
    const [a, b] = v.split(',').map((x) => parseFloat(x));
    const res = lonFirst ? { lat: b, lon: a } : { lat: a, lon: b };
    return valid(res.lat, res.lon) ? res : null;
  };
  if (/yandex\./.test(u.hostname)) {
    return pair(p.get('whatshere[point]'), true) ?? pair(p.get('pt')?.split('~')[0] ?? null, true) ?? pair(p.get('ll'), true);
  }
  if (/google\./.test(u.hostname) || /goo\.gl$/.test(u.hostname)) {
    const at = u.pathname.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (at) return pair(`${at[1]},${at[2]}`, false);
    return pair(p.get('q'), false) ?? pair(p.get('query'), false) ?? pair(p.get('destination'), false);
  }
  return null;
}

/** Карта для встраивания (Яндекс, без ключа API) с меткой салона */
export const yandexEmbedUrl = ({ lat, lon }: LatLng, zoom = 16) =>
  `https://yandex.uz/map-widget/v1/?ll=${lon}%2C${lat}&z=${zoom}&pt=${lon}%2C${lat}%2Cpm2rdm`;

/** Маршрут до салона в Яндекс Картах (точку старта выберет приложение) */
/** Точка салона в Яндекс Картах (в приложении откроется приложение Яндекс Карт, если оно установлено) */
export const yandexPointUrl = ({ lat, lon }: LatLng, zoom = 17) =>
  `https://yandex.uz/maps/?ll=${lon}%2C${lat}&z=${zoom}&pt=${lon}%2C${lat}%2Cpm2rdm`;

export const yandexRouteUrl = ({ lat, lon }: LatLng) => `https://yandex.ru/maps/?rtext=~${lat}%2C${lon}&rtt=auto`;

/** Маршрут в Google Maps */
export const googleRouteUrl = ({ lat, lon }: LatLng) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat}%2C${lon}`;

/**
 * Открыт ли салон сейчас по строке часов работы «08:00-20:00» (время Ташкента «HH:MM»).
 * null — если формат часов не распознан.
 */
export function openStatus(hours: string | undefined, nowHHMM: string): { open: boolean; from: string; until: string } | null {
  const m = (hours || '').match(/(\d{1,2}):(\d{2})\s*[-–—]\s*(\d{1,2}):(\d{2})/);
  if (!m) return null;
  const pad = (h: string, mm: string) => `${h.padStart(2, '0')}:${mm}`;
  const from = pad(m[1], m[2]);
  const until = pad(m[3], m[4]);
  const open = from <= until ? nowHHMM >= from && nowHHMM < until : nowHHMM >= from || nowHHMM < until;
  return { open, from, until };
}
