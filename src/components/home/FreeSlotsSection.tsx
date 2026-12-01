import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Clock } from 'lucide-react';
import { Master, MasterService, Service, TimeSlot } from '../../types/database';
import { useI18n, pickLang, formatMinutes } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { sectionCounter } from '../../lib/homeSections';
import { tashkentDateAt } from '../../lib/tashkentTime';
import { useBooking } from '../../context/BookingContext';
import {
  fetchMasterServices,
  filterMastersForService,
  getAvailableSlotsForAnyMaster,
  isSupabaseConfigured,
} from '../../lib/supabase';
import { Container, Reveal, SectionCard, SectionHeading } from '../ui/Editorial';

interface FreeSlotsSectionProps {
  services: Service[];
  masters: Master[];
  isLoading: boolean;
}

const DAYS = 7;

/** Услуга по умолчанию: первая «основная» (не снятие покрытия) */
function defaultService(services: Service[]): Service | undefined {
  return services.find((s) => !/снят|remov/i.test(`${s.name} ${s.category}`)) ?? services[0];
}

/**
 * Живые свободные окна: услуга → день → время. Клик по времени открывает запись
 * на шаге «Дата и время» с уже выбранными услугой, днём и временем.
 */
export const FreeSlotsSection: React.FC<FreeSlotsSectionProps> = ({ services, masters, isLoading }) => {
  const { language } = useI18n();
  const c = getHomeCopy(language);
  const { openBookingAtSlot } = useBooking();

  const [masterServices, setMasterServices] = useState<MasterService[] | null>(null);
  const [serviceId, setServiceId] = useState<string>('');
  const [date, setDate] = useState<string>('');
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const autoPicked = useRef<string | null>(null);

  const service = services.find((s) => s.id === serviceId) ?? defaultService(services);
  const qualified = useMemo(
    () => (service && masterServices ? filterMastersForService(masters, masterServices, service.id) : []),
    [service, masters, masterServices]
  );

  useEffect(() => {
    fetchMasterServices().then(setMasterServices);
  }, []);

  const days = useMemo(() => {
    const locale = language === 'ru' ? 'ru-RU' : language === 'uz' ? 'uz-UZ' : 'en-US';
    return Array.from({ length: DAYS }, (_, i) => {
      const dateStr = tashkentDateAt(i);
      const [y, m, d] = dateStr.split('-').map(Number);
      const obj = new Date(Date.UTC(y, m - 1, d, 12));
      const weekday =
        i === 0 ? c.slotsToday : i === 1 ? c.slotsTomorrow : obj.toLocaleDateString(locale, { weekday: 'short', timeZone: 'UTC' });
      const month = obj.toLocaleDateString(locale, { month: 'short', timeZone: 'UTC' }).replace(/\.$/, '');
      return { dateStr, weekday, day: d, month };
    });
  }, [language, c.slotsToday, c.slotsTomorrow]);

  // При смене услуги — найти ближайший день, где есть окна, и сразу его показать
  useEffect(() => {
    if (!service || !masterServices || !isSupabaseConfigured) return;
    if (autoPicked.current === service.id) return;
    autoPicked.current = service.id;
    let cancelled = false;
    (async () => {
      setLoadingSlots(true);
      for (const day of days) {
        const res = await getAvailableSlotsForAnyMaster(qualified, service.id, day.dateStr);
        if (cancelled) return;
        if (res.slots.length > 0) {
          setDate(day.dateStr);
          setSlots(res.slots);
          setLoadingSlots(false);
          return;
        }
      }
      if (!cancelled) {
        setDate(days[0].dateStr);
        setSlots([]);
        setLoadingSlots(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [service, masterServices, qualified, days]);

  const pickDay = async (dateStr: string) => {
    if (!service) return;
    setDate(dateStr);
    setLoadingSlots(true);
    const res = await getAvailableSlotsForAnyMaster(qualified, service.id, dateStr);
    setSlots(res.slots);
    setLoadingSlots(false);
  };

  const pickService = (id: string) => {
    setServiceId(id);
    setSlots([]);
  };

  const chip = (active: boolean) =>
    `px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl text-[13px] sm:text-sm transition-colors cursor-pointer ${
      active ? 'bg-[var(--text)] text-[var(--bg)]' : 'bg-[var(--card-tint)] text-[var(--text-2)] hover:text-[var(--text)]'
    }`;

  return (
    <SectionCard id="slots" tint>
      <Container>
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-5">
            <SectionHeading counter={sectionCounter('slots')} eyebrow={c.slotsEyebrow} title={c.slotsTitle} accent={c.slotsAccent} />
            <p className="text-sm text-[var(--text-muted)] mt-5 max-w-md leading-relaxed">{c.slotsSub}</p>
          </div>

          <div className="lg:col-span-7 bg-[var(--card)] rounded-3xl p-5 sm:p-8">
            {isLoading ? (
              <div className="space-y-4">
                <div className="h-10 rounded-xl bg-[var(--almond)] animate-pulse" />
                <div className="h-16 rounded-xl bg-[var(--almond)] animate-pulse" />
                <div className="h-24 rounded-xl bg-[var(--almond)] animate-pulse" />
              </div>
            ) : !service ? (
              <p className="text-sm text-[var(--text-muted)] py-6 text-center">{c.slotsNoService}</p>
            ) : (
              <>
                {/* Услуга */}
                <div className="flex flex-wrap gap-2">
                  {services.map((s) => (
                    <button key={s.id} onClick={() => pickService(s.id)} className={chip(s.id === service.id)}>
                      {pickLang(language, s.name, s.name_uz, s.name_en)}
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-xs text-[var(--text-muted)] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {formatMinutes(service.duration_minutes, language)}
                </p>

                {/* День */}
                <div className="mt-6 flex gap-1.5 overflow-x-auto no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-7">
                  {days.map((d) => {
                    const active = d.dateStr === date;
                    return (
                      <button
                        key={d.dateStr}
                        onClick={() => pickDay(d.dateStr)}
                        className={`shrink-0 w-[68px] sm:w-auto rounded-xl py-2.5 px-1 text-center transition-colors cursor-pointer ${
                          active ? 'bg-[var(--btn)] text-white' : 'bg-[var(--card-tint)] text-[var(--text)] hover:bg-[var(--almond)]'
                        }`}
                      >
                        <span className={`block text-[10px] uppercase tracking-wide truncate ${active ? 'text-white/80' : 'text-[var(--text-muted)]'}`}>
                          {d.weekday}
                        </span>
                        <span className="block text-lg font-medium leading-none mt-1.5 tabular-nums">{d.day}</span>
                        <span className={`block text-[10px] mt-0.5 ${active ? 'text-white/80' : 'text-[var(--text-muted)]'}`}>{d.month}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Время */}
                <div className="mt-6 min-h-[104px]" aria-live="polite">
                  {loadingSlots ? (
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                      {Array.from({ length: 6 }, (_, i) => (
                        <div key={i} className="h-11 rounded-xl bg-[var(--almond)] animate-pulse" />
                      ))}
                    </div>
                  ) : slots.length === 0 ? (
                    <p className="text-sm text-[var(--text-muted)] py-8 text-center">{c.slotsEmpty}</p>
                  ) : (
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                      {slots.map((slot) => (
                        <button
                          key={slot.time}
                          onClick={() => openBookingAtSlot(service, date, slot.time)}
                          className="h-11 rounded-xl hairline text-sm font-medium tabular-nums text-[var(--text)] hover:neon transition-colors cursor-pointer"
                        >
                          {slot.time}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <p className="mt-4 text-[11px] text-[var(--text-muted)]">{c.slotsHint}</p>
              </>
            )}
          </div>
        </Reveal>
      </Container>
    </SectionCard>
  );
};
