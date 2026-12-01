import React, { useState } from 'react';
import { X, Clock, Sparkles, CheckCircle2, ChevronRight } from 'lucide-react';
import { Service, Master } from '../../types/database';
import { useI18n, pickLang, translateCategoryOrTag } from '../../lib/i18n';
import { useBooking } from '../../context/BookingContext';
import { useHolidayTheme } from '../../context/HolidayThemeContext';
import { HolidayCornerRibbon } from '../common/HolidayCornerRibbon';
import { calculateHolidayPrice } from '../../lib/supabase';

interface ServiceDetailModalProps {
  service: Service | null;
  masters: Master[];
  onClose: () => void;
}

export const ServiceDetailModal: React.FC<ServiceDetailModalProps> = ({
  service,
  masters,
  onClose,
}) => {
  const { t, language } = useI18n();
  const { openBookingModal } = useBooking();
  const { holidayTheme, themeButtonText, themeBadgeText } = useHolidayTheme();
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  if (!service) return null;

  const images: string[] = service.image_url ? [service.image_url] : [];

  const formatPrice = (p: number) => new Intl.NumberFormat('ru-RU').format(p);
  const getServiceName = () => pickLang(language, service.name, service.name_uz, service.name_en);
  const getServiceDesc = () => pickLang(language, service.description, service.description_uz, service.description_en);

  const handleBookWithMaster = (master?: Master) => {
    onClose();
    openBookingModal(service, master);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-2xl glass rounded-3xl sm:rounded-[36px] overflow-hidden shadow-2xl my-auto relative border border-[var(--glass-edge-top)]">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full glass hover:neon flex items-center justify-center text-white transition-colors cursor-pointer shadow-md"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Gallery Hero */}
        <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full bg-black/10 overflow-hidden">
          <HolidayCornerRibbon size="lg" />
          <img
            src={images[activeImageIndex] || service.image_url}
            alt={getServiceName()}
            className="w-full h-full object-cover transition-all duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />

          {/* Gallery Thumbnails if multiple images exist */}
          {images.length > 1 && (
            <div className="absolute bottom-4 left-4 flex items-center gap-2 z-10">
              {images.map((img: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-12 h-12 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    activeImageIndex === idx
                      ? 'border-[var(--accent)] scale-105 shadow-md'
                      : 'border-white/30 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="Thumb" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Header & Pricing */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-[var(--accent-hi)] tracking-wider uppercase">
                  {translateCategoryOrTag(service.category, language)}
                </span>
                {themeBadgeText && (
                  <span 
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white shadow-sm"
                    style={{
                      background: `linear-gradient(135deg, ${holidayTheme?.primary_color || 'var(--accent)'}, ${holidayTheme?.secondary_color || 'var(--accent-hi)'})`,
                      boxShadow: `0 0 10px ${holidayTheme?.primary_color || 'var(--accent)'}66`
                    }}
                  >
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>{themeBadgeText}</span>
                  </span>
                )}
              </div>
              <h2 className="font-['Unbounded'] text-xl sm:text-2xl font-bold text-[var(--text)] mt-1">
                {getServiceName()}
              </h2>
              <div className="flex items-center gap-3 mt-2 text-xs text-[var(--text-muted)]">
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>{service.duration_minutes} {t.durationMin}</span>
                </div>
                <span>·</span>
                <div className="flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Премиум материалы</span>
                </div>
              </div>
            </div>

            <div className="glass px-4 py-3 rounded-2xl text-right shrink-0 shadow-sm border border-[var(--glass-edge-top)]">
              <span className="text-[10px] uppercase text-[var(--text-muted)] block font-semibold">{t.totalAmount}</span>
              {holidayTheme && holidayTheme.discount_percent > 0 ? (
                <div>
                  <span className="text-xl font-bold text-[var(--accent-hi)] font-mono tabular-nums block">
                    {formatPrice(calculateHolidayPrice(service.price, holidayTheme.discount_percent))} {t.currency}
                  </span>
                  <span className="text-xs text-[var(--text-muted)] line-through font-mono tabular-nums">
                    {formatPrice(service.price)}
                  </span>
                </div>
              ) : (
                <span className="text-xl font-bold text-[var(--accent-hi)] font-mono tabular-nums">
                  {formatPrice(service.price)} {t.currency}
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h4 className="text-xs uppercase font-bold text-[var(--text-muted)] tracking-wider">
              Описание процедуры
            </h4>
            <p className="text-sm text-[var(--text)] leading-relaxed font-normal">
              {getServiceDesc()}
            </p>
          </div>

          {/* Ritual Steps / Features */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="flex items-start gap-2.5 p-3.5 rounded-2xl glass">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-semibold text-[var(--text)] block">Стерилизация по СанПиН</span>
                <span className="text-[var(--text-muted)]">Крафт-пакет вскрывается при вас</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-3.5 rounded-2xl glass">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-semibold text-[var(--text)] block">Гарантия на покрытие</span>
                <span className="text-[var(--text-muted)]">Бесплатная коррекция до 7 дней</span>
              </div>
            </div>
          </div>

          {/* Stylists who perform this service */}
          <div>
            <h4 className="text-xs uppercase font-bold text-[var(--text-muted)] tracking-wider mb-3">
              {t.serviceMasters}
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {masters.slice(0, 4).map((m) => (
                <button
                  key={m.id}
                  onClick={() => handleBookWithMaster(m)}
                  className="flex flex-col items-center p-3 rounded-2xl glass-card transition-all cursor-pointer group text-center"
                >
                  <div className="w-12 h-12 rounded-full overflow-hidden mb-2 border border-[var(--glass-edge-top)] group-hover:border-[var(--accent)] transition-colors">
                    <img src={m.photo_url} alt={m.name} className="w-full h-full object-cover" />
                  </div>
                  <span className="text-xs font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors truncate w-full">
                    {m.name}
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)]">
                    {m.rating.toFixed(1)} ★
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Primary CTA */}
          <div className="pt-4 border-t border-[var(--glass-edge-bottom)] flex items-center justify-between gap-4">
            <button
              onClick={() => handleBookWithMaster(undefined)}
              className="w-full py-3.5 rounded-full neon text-white text-xs font-bold tracking-wider uppercase shadow-lg active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{themeButtonText || t.quickBookBtn}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
