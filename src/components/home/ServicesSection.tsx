import React, { useState } from 'react';
import { Clock, Sparkles, ChevronRight, Eye } from 'lucide-react';
import { Service } from '../../types/database';
import { useI18n, pickLang, translateCategoryOrTag } from '../../lib/i18n';
import { useBooking } from '../../context/BookingContext';
import { useHolidayTheme } from '../../context/HolidayThemeContext';
import { HolidayCornerRibbon } from '../common/HolidayCornerRibbon';
import { CategoryChips } from './CategoryChips';
import { calculateHolidayPrice } from '../../lib/supabase';

interface ServicesSectionProps {
  services: Service[];
  isLoading: boolean;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ services, isLoading }) => {
  const { t, language } = useI18n();
  const { openBookingModal, openServiceDetail } = useBooking();
  const { holidayTheme, themeButtonText, themeBadgeText } = useHolidayTheme();
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Extract unique categories
  const categories = Array.from(new Set(services.map((s) => s.category).filter(Boolean)));

  const filteredServices = services.filter((s) => {
    if (selectedCategory === 'all') return true;
    return s.category === selectedCategory;
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU').format(price);
  };

  const getServiceName = (s: Service) => pickLang(language, s.name, s.name_uz, s.name_en);
  const getServiceDesc = (s: Service) => pickLang(language, s.description, s.description_uz, s.description_en);
  const getServiceCat = (s: Service) => translateCategoryOrTag(s.category, language);

  return (
    <section className="py-12 border-t border-[var(--glass-edge-bottom)]">
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-[var(--accent)] text-xs font-bold uppercase tracking-wider mb-2">
              <span className="neon-dot !w-1.5 !h-1.5" />
              <span>Couture Menu</span>
            </div>
            <h2 className="font-['Unbounded'] text-2xl sm:text-3xl lg:text-4xl font-bold text-[var(--text)]">
              {t.popularServicesTitle}
            </h2>
            <p className="text-sm text-[var(--text-2)] mt-1.5 max-w-xl font-normal">
              {t.popularServicesSub}
            </p>
          </div>

          {/* Category tabs */}
          <div className="w-full md:w-auto">
            <CategoryChips
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              allLabel={t.allCategories}
            />
          </div>
        </div>

        {/* Services Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-96 rounded-[24px] glass animate-pulse" />
            ))}
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="py-16 text-center text-[var(--text-muted)] glass rounded-[24px]">
            <p className="text-base font-medium">В этой категории пока нет услуг</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => {
              const hasDiscount = Boolean(holidayTheme && holidayTheme.discount_percent > 0);
              const finalPrice = hasDiscount 
                ? calculateHolidayPrice(service.price, holidayTheme?.discount_percent)
                : service.price;

              return (
                <div
                  key={service.id}
                  className="group flex flex-col glass-card overflow-hidden"
                >
                  {/* Photo container with Holiday Corner Ribbon */}
                  <div 
                    onClick={() => openServiceDetail(service)}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-black/10 cursor-pointer"
                  >
                    <HolidayCornerRibbon size="md" />

                    <img
                      src={service.image_url}
                      alt={getServiceName(service)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/15 pointer-events-none" />
                    
                    {/* Category unboxed text metadata in top left */}
                    <div className="absolute top-3 left-3 px-3 py-1 rounded-full glass text-[11px] font-medium text-white shadow-sm">
                      {getServiceCat(service)}
                    </div>

                    {/* Duration chip */}
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full glass text-[11px] text-white flex items-center gap-1 shadow-sm">
                      <Clock className="w-3 h-3 text-[var(--accent)]" />
                      <span>{service.duration_minutes} {t.durationMin}</span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Holiday Badge if present */}
                      {themeBadgeText && (
                        <div className="mb-2">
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
                        </div>
                      )}

                      <h3 
                        onClick={() => openServiceDetail(service)}
                        className="font-['Unbounded'] text-base sm:text-lg font-bold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors cursor-pointer mb-2 line-clamp-1"
                      >
                        {getServiceName(service)}
                      </h3>
                      <p className="text-xs text-[var(--text-2)] leading-relaxed line-clamp-2 mb-4 font-normal">
                        {getServiceDesc(service)}
                      </p>
                    </div>

                    {/* Price & Action row */}
                    <div className="pt-4 border-t border-[var(--glass-edge-bottom)] flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] block font-semibold">
                          {t.totalAmount}
                        </span>
                        {hasDiscount ? (
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-base font-bold text-[var(--accent-hi)] font-mono tabular-nums">
                              {formatPrice(finalPrice)} {t.currency}
                            </span>
                            <span className="text-xs text-[var(--text-muted)] line-through font-mono tabular-nums">
                              {formatPrice(service.price)}
                            </span>
                          </div>
                        ) : (
                          <span className="text-base font-bold text-[var(--accent-hi)] font-mono tabular-nums">
                            {formatPrice(service.price)} {t.currency}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openServiceDetail(service)}
                          title={t.viewDetails}
                          className="p-2.5 rounded-full glass hover:border-[var(--glass-edge-top)] text-[var(--text-2)] hover:text-[var(--text)] transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => openBookingModal(service)}
                          className="px-4 py-2 rounded-full neon text-white text-xs font-semibold tracking-wide transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                        >
                          <span>{themeButtonText || t.bookService}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
};
