import React from 'react';
import { 
  MapPin, 
  Phone, 
  Send as TelegramIcon, 
  Clock, 
  Navigation, 
  ShieldCheck, 
  Coffee, 
  Car,
  MessageCircle
} from 'lucide-react';
import { PublicSettings } from '../../types/database';
import { useI18n } from '../../lib/i18n';
import { useBooking } from '../../context/BookingContext';
import { formatPhoneDisplay } from '../../lib/phoneUtils';

interface ContactsViewProps {
  settings: PublicSettings | null;
}

export const ContactsView: React.FC<ContactsViewProps> = ({ settings }) => {
  const { t } = useI18n();
  const { openBookingModal } = useBooking();

  const salonName = settings?.salon_name || 'NailArtistry Studio';
  const hasAnyContact = Boolean(
    settings?.salon_address ||
    settings?.salon_phone ||
    settings?.salon_working_hours ||
    settings?.salon_telegram ||
    settings?.salon_whatsapp ||
    settings?.salon_map_url
  );

  const getWhatsAppUrl = (val: string) => {
    if (val.startsWith('http://') || val.startsWith('https://')) {
      return val;
    }
    const digits = val.replace(/\D/g, '');
    return `https://wa.me/${digits}`;
  };

  const getTelegramUrl = (val: string) => {
    if (val.startsWith('http://') || val.startsWith('https://')) {
      return val;
    }
    const clean = val.replace(/^@/, '').trim();
    return `https://t.me/${clean}`;
  };

  return (
    <div className="py-8 max-w-6xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-[var(--accent)] text-xs font-bold uppercase tracking-wider mb-1">
          <span className="neon-dot !w-1.5 !h-1.5" />
          <MapPin className="w-3.5 h-3.5" />
          <span>Location & Contacts</span>
        </div>
        <h1 className="font-['Unbounded'] text-2xl sm:text-3xl lg:text-4xl font-bold text-[var(--text)]">
          {t.contactsTitle}
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-2)] font-normal mt-1">
          {salonName} · Премиальное пространство красоты и ногтевой эстетики.
        </p>
      </div>

      {!hasAnyContact ? (
        <div className="p-8 text-center glass rounded-3xl max-w-lg mx-auto shadow-sm">
          <MapPin className="w-8 h-8 text-[var(--accent)] mx-auto mb-3" />
          <h3 className="font-['Unbounded'] text-base font-bold text-[var(--text)] mb-2">Контакты салона</h3>
          <p className="text-xs text-[var(--text-muted)] mb-4">
            Контактные данные салона настраиваются в панели управления.
          </p>
          <button
            onClick={() => openBookingModal()}
            className="px-6 py-2.5 rounded-full neon text-white text-xs font-semibold shadow-md transition-all cursor-pointer"
          >
            {t.quickBookBtn}
          </button>
        </div>
      ) : (
        /* Main Grid */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Contacts Cards */}
          <div className="lg:col-span-6 space-y-4">
            
            {/* Address card */}
            {settings?.salon_address && (
              <div className="p-6 rounded-3xl glass-card shadow-lg">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-2xl neon flex items-center justify-center text-white shrink-0 shadow-sm">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] block font-semibold">
                      Адрес студии
                    </span>
                    <h3 className="font-['Unbounded'] text-sm sm:text-base font-bold text-[var(--text)] mt-1">
                      {settings.salon_address}
                    </h3>

                    {settings.salon_map_url && (
                      <a
                        href={settings.salon_map_url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full glass hover:border-[var(--glass-edge-top)] text-xs font-semibold text-[var(--text)] transition-colors cursor-pointer"
                      >
                        <Navigation className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>Открыть на карте</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Working hours card */}
            {settings?.salon_working_hours && (
              <div className="p-6 rounded-3xl glass-card shadow-lg">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-2xl glass flex items-center justify-center text-[var(--accent)] shrink-0 shadow-sm">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] block font-semibold">
                      График работы
                    </span>
                    <h3 className="font-['Unbounded'] text-sm sm:text-base font-bold text-[var(--text)] mt-1">
                      {settings.salon_working_hours}
                    </h3>
                  </div>
                </div>
              </div>
            )}

            {/* Direct channels */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {settings?.salon_phone && (
                <a
                  href={`tel:${settings.salon_phone.replace(/[^\d+]/g, '')}`}
                  className="p-5 rounded-2xl glass-card flex items-center gap-3 transition-colors group cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl glass flex items-center justify-center text-[var(--accent)]">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] uppercase block font-semibold">Телефон</span>
                    <span className="text-xs font-semibold text-[var(--text)] font-mono">
                      {formatPhoneDisplay(settings.salon_phone)}
                    </span>
                  </div>
                </a>
              )}

              {settings?.salon_telegram && (
                <a
                  href={getTelegramUrl(settings.salon_telegram)}
                  target="_blank"
                  rel="noreferrer"
                  className="p-5 rounded-2xl glass-card flex items-center gap-3 transition-colors group cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl glass flex items-center justify-center text-[var(--accent)]">
                    <TelegramIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] uppercase block font-semibold">Telegram</span>
                    <span className="text-xs font-semibold text-[var(--text)] font-mono">
                      @{settings.salon_telegram.replace(/^@/, '')}
                    </span>
                  </div>
                </a>
              )}

              {settings?.salon_whatsapp && (
                <a
                  href={getWhatsAppUrl(settings.salon_whatsapp)}
                  target="_blank"
                  rel="noreferrer"
                  className="p-5 rounded-2xl glass-card flex items-center gap-3 transition-colors group cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl glass flex items-center justify-center text-emerald-400">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] uppercase block font-semibold">WhatsApp</span>
                    <span className="text-xs font-semibold text-[var(--text)] font-mono">Написать</span>
                  </div>
                </a>
              )}

            </div>

          </div>

          {/* Right: Studio Atmosphere */}
          <div className="lg:col-span-6 space-y-4">
            
            <div className="relative rounded-3xl overflow-hidden aspect-[16/10] glass shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=80"
                alt="Studio Lounge Interior"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none" />
              
              <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl glass flex items-center justify-between shadow-lg">
                <div>
                  <h4 className="text-xs font-bold text-white">{salonName}</h4>
                  <p className="text-[10px] text-white/80">Авторский интерьер и индивидуальный подход</p>
                </div>

                <button
                  onClick={() => openBookingModal()}
                  className="px-4 py-1.5 rounded-full neon text-white text-xs font-semibold shadow-md transition-all cursor-pointer"
                >
                  {t.quickBookBtn}
                </button>
              </div>
            </div>

            {/* Lounge Amenities */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl glass text-center shadow-sm">
                <Coffee className="w-5 h-5 text-[var(--accent)] mx-auto mb-1.5" />
                <span className="text-[11px] font-semibold text-[var(--text)] block">Coffee & Tea</span>
                <span className="text-[9px] text-[var(--text-muted)]">Горячие напитки</span>
              </div>

              <div className="p-3.5 rounded-2xl glass text-center shadow-sm">
                <Car className="w-5 h-5 text-[var(--accent)] mx-auto mb-1.5" />
                <span className="text-[11px] font-semibold text-[var(--text)] block">Parking</span>
                <span className="text-[9px] text-[var(--text-muted)]">Удобная парковка</span>
              </div>

              <div className="p-3.5 rounded-2xl glass text-center shadow-sm">
                <ShieldCheck className="w-5 h-5 text-[var(--accent)] mx-auto mb-1.5" />
                <span className="text-[11px] font-semibold text-[var(--text)] block">Sterilization</span>
                <span className="text-[9px] text-[var(--text-muted)]">3-этапная очистка</span>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
