import React, { useEffect, useMemo, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { Service, AddonChoice } from '../../types/database';
import { useI18n, pickLang, translateCategoryOrTag, formatMinutes } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { useBooking } from '../../context/BookingContext';
import { useHolidayTheme } from '../../context/HolidayThemeContext';
import { calculateHolidayPrice, getAddonLocalized } from '../../lib/supabase';
import { Container, Reveal, SectionCard, SectionHeading, formatSum } from '../ui/Editorial';
import { sectionCounter } from '../../lib/homeSections';

interface ServicesSectionProps {
  services: Service[];
  isLoading: boolean;
}

/**
 * Прайс и калькулятор визита. Услуги и дополнения — из админки; итог считается с праздничной скидкой,
 * кнопка «Записаться» открывает запись с уже выбранной услугой и дополнениями.
 */
export const ServicesSection: React.FC<ServicesSectionProps> = ({ services, isLoading }) => {
  const { t, language } = useI18n();
  const c = getHomeCopy(language);
  const { openBookingModal, openServiceDetail, addonsByService, setSelectedAddons } = useBooking();
  const { holidayTheme, themeButtonText } = useHolidayTheme();
  const discount = holidayTheme?.discount_percent || 0;
  const priceOf = (value: number) => (discount > 0 ? calculateHolidayPrice(value, discount) : value);

  const categories = useMemo(
    () => Array.from(new Set(services.map((s) => s.category || ''))),
    [services]
  );
  const [tab, setTab] = useState<string>('');
  const activeTab = categories.includes(tab) ? tab : categories[0] ?? '';
  const tabServices = services.filter((s) => (s.category || '') === activeTab);

  // Калькулятор
  const [baseId, setBaseId] = useState<string>('');
  const base = services.find((s) => s.id === baseId) ?? services[0];
  const addons = base ? addonsByService[base.id] || [] : [];
  const [choices, setChoices] = useState<AddonChoice[]>([]);

  useEffect(() => setChoices([]), [base?.id]);

  const qtyOf = (id: string) => choices.find((ch) => ch.addonId === id)?.qty ?? 0;
  const setQty = (id: string, qty: number) =>
    setChoices((prev) => [...prev.filter((ch) => ch.addonId !== id), ...(qty > 0 ? [{ addonId: id, qty }] : [])]);

  const totals = useMemo(() => {
    if (!base) return { price: 0, minutes: 0 };
    let price = priceOf(base.price);
    let minutes = base.duration_minutes;
    for (const ch of choices) {
      const addon = addons.find((a) => a.id === ch.addonId);
      if (!addon) continue;
      price += addon.price * ch.qty;
      minutes += addon.duration_minutes * ch.qty;
    }
    return { price, minutes };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, choices, addons, discount]);

  const bookFromCalculator = () => {
    if (!base) return;
    openBookingModal(base);
    setSelectedAddons(choices);
  };

  const serviceName = (s: Service) => pickLang(language, s.name, s.name_uz, s.name_en);

  return (
    <SectionCard id="prices" tint>
      <Container>
        <Reveal className="mb-12">
          <SectionHeading counter={sectionCounter('prices')} eyebrow={c.pricesEyebrow} title={c.pricesTitle} accent={c.pricesAccent} />
        </Reveal>

        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Прайс по категориям */}
          <div className="lg:col-span-7 bg-[var(--card)] rounded-3xl p-6 sm:p-10">
            {categories.length > 1 && (
              <div className="flex gap-6 hairline-b mb-6 text-sm overflow-x-auto no-scrollbar">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setTab(cat)}
                    className={`pb-4 -mb-px whitespace-nowrap transition-colors cursor-pointer border-b-2 ${
                      cat === activeTab
                        ? 'font-medium text-[var(--text)] border-[var(--accent)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text)] border-transparent'
                    }`}
                  >
                    {cat ? translateCategoryOrTag(cat, language) : t.allCategories}
                  </button>
                ))}
              </div>
            )}

            {isLoading ? (
              <div className="space-y-5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 rounded-xl bg-[var(--almond)] animate-pulse" />
                ))}
              </div>
            ) : tabServices.length === 0 ? (
              <p className="py-10 text-center text-sm text-[var(--text-muted)]">{c.pricesEmpty}</p>
            ) : (
              <div className="divide-y divide-[var(--hairline)]">
                {tabServices.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => openServiceDetail(s)}
                    className="w-full text-left py-5 first:pt-0 last:pb-0 flex items-start justify-between gap-4 group cursor-pointer"
                  >
                    <div className="min-w-0">
                      <h4 className="font-medium text-[var(--text)] text-sm sm:text-base group-hover:text-[var(--accent)] transition-colors">
                        {serviceName(s)}
                      </h4>
                      <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed line-clamp-2">
                        {pickLang(language, s.description, s.description_uz, s.description_en)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-medium text-[var(--text)] text-sm sm:text-base tabular-nums">
                        {formatSum(priceOf(s.price), t.currency)}
                      </p>
                      {discount > 0 && (
                        <p className="text-[11px] text-[var(--text-muted)] line-through tabular-nums">
                          {formatSum(s.price, t.currency)}
                        </p>
                      )}
                      <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                        {formatMinutes(s.duration_minutes, language)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Калькулятор */}
          <div className="lg:col-span-5 bg-[var(--card)] rounded-3xl p-6 sm:p-8 lg:sticky lg:top-28">
            <div className="flex items-center justify-between gap-3 mb-5">
              <h3 className="font-serif text-2xl text-[var(--text)]">{c.calcTitle}</h3>
              <span className="text-xs px-2.5 py-1 rounded-full bg-[var(--almond)] text-[var(--text-muted)] whitespace-nowrap">
                {c.calcBadge}
              </span>
            </div>

            {!base ? (
              <p className="text-sm text-[var(--text-muted)]">{c.pricesEmpty}</p>
            ) : (
              <div className="space-y-5 text-sm">
                <div>
                  <label htmlFor="calc-base" className="block text-xs uppercase tracking-wider text-[var(--text-muted)] mb-2">
                    {c.calcBase}
                  </label>
                  <select
                    id="calc-base"
                    value={base.id}
                    onChange={(e) => setBaseId(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--surface)] hairline text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  >
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {serviceName(s)} ({formatSum(priceOf(s.price), t.currency)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className="block text-xs uppercase tracking-wider text-[var(--text-muted)] mb-2">{c.calcExtras}</p>
                  {addons.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)] p-3 rounded-xl hairline">{c.calcNoExtras}</p>
                  ) : (
                    <div className="space-y-2">
                      {addons.map((addon) => {
                        const loc = getAddonLocalized(addon, language);
                        const qty = qtyOf(addon.id);
                        const maxQty = Math.max(1, addon.max_qty || 1);
                        return (
                          <div
                            key={addon.id}
                            className={`flex items-center justify-between gap-3 p-3 rounded-xl hairline transition-colors ${
                              qty > 0 ? 'bg-[var(--blush)]/50 !border-[var(--accent)]' : 'hover:bg-[var(--almond)]/40'
                            }`}
                          >
                            {addon.per_unit && maxQty > 1 ? (
                              <>
                                <span className="min-w-0">
                                  <span className="block text-[var(--text)]">{loc.name}</span>
                                  <span className="text-[var(--text-muted)] text-xs">
                                    + {formatSum(addon.price, t.currency)}
                                    {loc.unit_label ? ` / ${loc.unit_label}` : ''}
                                  </span>
                                </span>
                                <span className="flex items-center gap-2 shrink-0">
                                  <button
                                    onClick={() => setQty(addon.id, Math.max(0, qty - 1))}
                                    disabled={qty === 0}
                                    aria-label="−"
                                    className="w-7 h-7 rounded-full hairline flex items-center justify-center text-[var(--text)] disabled:opacity-40 cursor-pointer"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="w-5 text-center tabular-nums text-[var(--text)]">{qty}</span>
                                  <button
                                    onClick={() => setQty(addon.id, Math.min(maxQty, qty + 1))}
                                    disabled={qty >= maxQty}
                                    aria-label="+"
                                    className="w-7 h-7 rounded-full hairline flex items-center justify-center text-[var(--text)] disabled:opacity-40 cursor-pointer"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </span>
                              </>
                            ) : (
                              <label className="flex items-center justify-between gap-3 w-full cursor-pointer">
                                <span className="flex items-center gap-2.5 min-w-0">
                                  <input
                                    type="checkbox"
                                    checked={qty > 0}
                                    onChange={(e) => setQty(addon.id, e.target.checked ? 1 : 0)}
                                    className="w-4 h-4 shrink-0 accent-[var(--accent)]"
                                  />
                                  <span className="text-[var(--text)]">{loc.name}</span>
                                </span>
                                <span className="text-[var(--text-muted)] text-xs whitespace-nowrap">
                                  + {formatSum(addon.price, t.currency)}
                                </span>
                              </label>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="pt-4 hairline-t flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {c.calcTime}:{' '}
                      <strong className="text-[var(--text)] font-medium">{formatMinutes(totals.minutes, language)}</strong>
                    </p>
                    <p className="font-serif text-3xl text-[var(--text)] mt-1 tabular-nums">
                      {formatSum(totals.price, t.currency)}
                    </p>
                  </div>
                  <button
                    data-magnetic
                onClick={bookFromCalculator}
                    className="px-6 py-3 rounded-full neon text-xs font-medium tracking-wide cursor-pointer shrink-0"
                  >
                    {themeButtonText || c.calcBook}
                  </button>
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </Container>
    </SectionCard>
  );
};
