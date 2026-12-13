import React, { useEffect, useState } from 'react';
import { Clock, Copy, MapPin, Navigation, Phone, Send } from 'lucide-react';
import { PublicSettings } from '../../types/database';
import { useI18n } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { sectionCounter } from '../../lib/homeSections';
import { tashkentNow } from '../../lib/tashkentTime';
import { formatTelegramLink } from '../../lib/contactUtils';
import { googleRouteUrl, openStatus, parseMapCoords, yandexEmbedUrl, yandexPointUrl, yandexRouteUrl } from '../../lib/location';
import { APP_LAYOUT } from '../../lib/appLayout';
import { TileMap } from './TileMap';
import { Container, Reveal, SectionCard, SectionHeading } from '../ui/Editorial';

interface LocationSectionProps {
  settings: PublicSettings | null;
}

/** «Как нас найти»: адрес, часы с живым статусом, телефон, карта с меткой и маршруты. */
export const LocationSection: React.FC<LocationSectionProps> = ({ settings }) => {
  const { language } = useI18n();
  const c = getHomeCopy(language);
  const [now, setNow] = useState(() => tashkentNow().time);
  const [copied, setCopied] = useState(false);
  const [mapOn, setMapOn] = useState(false);

  // Статус «открыто/закрыто» обновляется раз в минуту
  useEffect(() => {
    const id = setInterval(() => setNow(tashkentNow().time), 60_000);
    return () => clearInterval(id);
  }, []);

  const coords = parseMapCoords(settings?.salon_map_url);
  const address = settings?.salon_address?.trim() || '';
  const hours = settings?.salon_working_hours?.trim() || '';
  const status = openStatus(hours, now);
  const phone = settings?.salon_phone?.trim() || '';
  const phoneHref = phone ? `tel:+${phone.replace(/\D/g, '')}` : '';
  const phoneLabel = phone.replace(/^\+?998(\d{2})(\d{3})(\d{2})(\d{2})$/, '+998 $1 $2-$3-$4');
  const telegram = formatTelegramLink(settings?.salon_telegram);

  if (!address && !coords) return null;

  const copyAddress = async () => {
    const text = [settings?.salon_name || 'NailArtistry', address, coords ? `${coords.lat}, ${coords.lon}` : '']
      .filter(Boolean)
      .join(', ');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* нет доступа к буферу обмена */
    }
  };

  const btn =
    'inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm transition-colors cursor-pointer';

  return (
    <SectionCard id="location">
      <Container>
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col">
            <SectionHeading counter={sectionCounter('location')} eyebrow={c.findEyebrow} title={c.findTitle} accent={c.findAccent} />

            <dl className="mt-8 space-y-5">
              {address && (
                <div className="flex gap-4">
                  <MapPin className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">{c.findAddress}</dt>
                    <dd className="font-serif text-2xl md:text-3xl text-[var(--text)] mt-1">{address}</dd>
                  </div>
                </div>
              )}
              {hours && (
                <div className="flex gap-4">
                  <Clock className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">{c.findHours}</dt>
                    <dd className="text-[var(--text)] mt-1 tabular-nums">{hours}</dd>
                    {status && (
                      <dd className="mt-2 inline-flex items-center gap-2 text-sm">
                        <span className={`w-2 h-2 rounded-full ${status.open ? 'bg-[var(--sage)] animate-pulse' : 'bg-[var(--text-muted)]'}`} />
                        <span className={status.open ? 'text-[var(--text)]' : 'text-[var(--text-muted)]'}>
                          {status.open ? c.findOpenNow(status.until) : c.findClosedNow(status.from)}
                        </span>
                      </dd>
                    )}
                  </div>
                </div>
              )}
              {phone && (
                <div className="flex gap-4">
                  <Phone className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">{c.findPhone}</dt>
                    <dd className="mt-1">
                      <a href={phoneHref} className="text-[var(--text)] hover:text-[var(--accent)] tabular-nums">
                        {phoneLabel}
                      </a>
                    </dd>
                  </div>
                </div>
              )}
            </dl>

            <div className="mt-8 lg:mt-auto lg:pt-8 flex flex-wrap gap-2">
              {coords && (
                <a data-magnetic href={yandexRouteUrl(coords)} target="_blank" rel="noopener noreferrer" className={`${btn} neon font-medium`}>
                  <Navigation className="w-4 h-4" />
                  {c.findRouteYandex}
                </a>
              )}
              {coords && (
                <a href={googleRouteUrl(coords)} target="_blank" rel="noopener noreferrer" className={`${btn} hairline text-[var(--text)] hover:bg-[var(--almond)]`}>
                  {c.findRouteGoogle}
                </a>
              )}
              {telegram && (
                <a href={telegram} target="_blank" rel="noopener noreferrer" className={`${btn} hairline text-[var(--text)] hover:bg-[var(--almond)]`} aria-label="Telegram">
                  <Send className="w-4 h-4" />
                </a>
              )}
              <button onClick={copyAddress} className={`${btn} hairline text-[var(--text)] hover:bg-[var(--almond)]`}>
                <Copy className="w-4 h-4" />
                {copied ? c.findCopied : c.findCopy}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-[320px] sm:h-[400px] lg:h-full lg:min-h-[440px] rounded-3xl overflow-hidden bg-[var(--card-tint)]">
              {coords ? (
                <>
                  {/* Карта грузится, когда раздел появляется на экране (не тормозит первую загрузку) */}
                  {APP_LAYOUT ? (
                    // Приложение: картинка карты без встроенного окна Яндекса (оно не грузится при VPN/блокировке
                    // и мешает прокрутке); нажатие открывает Яндекс Карты
                    <TileMap
                      coords={coords}
                      href={settings?.salon_map_url || yandexPointUrl(coords)}
                      title={c.findOpenMap}
                    />
                  ) : (
                    <MapFrame src={yandexEmbedUrl(coords)} onVisible={() => setMapOn(true)} visible={mapOn} title={c.findAccent} />
                  )}
                  {settings?.salon_map_url && !APP_LAYOUT && (
                    <a
                      href={settings.salon_map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute left-3 top-3 px-3.5 py-2 rounded-xl bg-[var(--card)] text-xs text-[var(--text)] shadow-[0_6px_20px_rgba(44,42,41,0.15)] hover:bg-[var(--almond)]"
                    >
                      {c.findOpenMap} ↗
                    </a>
                  )}
                </>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-[var(--text-muted)]">
                  <MapPin className="w-8 h-8" />
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </Container>
    </SectionCard>
  );
};

/** Встроенная карта, которая начинает грузиться только у края экрана */
const MapFrame: React.FC<{ src: string; visible: boolean; onVisible: () => void; title: string }> = ({ src, visible, onVisible, title }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    if (typeof IntersectionObserver === 'undefined') {
      onVisible();
      return;
    }
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && onVisible(), { rootMargin: '300px' });
    io.observe(el);
    return () => io.disconnect();
  }, [visible, onVisible]);
  return (
    <div ref={ref} className="absolute inset-0">
      {visible && <iframe src={src} title={title} className="w-full h-full border-0" loading="lazy" allowFullScreen />}
    </div>
  );
};
