import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  X, 
  ChevronLeft, 
  Check, 
  Calendar as CalendarIcon, 
  Clock, 
  Sparkles, 
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Tag,
  Heart,
  Package as PackageIcon,
  Gift,
  MessageCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Service, Master, TimeSlot, MasterService, ClientPackage, Appointment } from '../../types/database';
import { useI18n, pickLang, translateCategoryOrTag, formatMinutes } from '../../lib/i18n';
import { useAuth } from '../../context/AuthContext';
import { useBooking } from '../../context/BookingContext';
import { 
  getAvailableMasterSlots, 
  getAvailableSlotsForAnyMaster, 
  createMyAppointment,
  fetchMasterServices,
  filterMastersForService,
  previewMyBookingPrice,
  PricePreview,
  calculateHolidayPrice,
  getAddonLocalized,
  setMyFavoriteMaster,
  fetchMyPackages,
  checkGiftCertificate,
  fetchMyAppointments,
  fetchPublicSettings,
  joinWaitlist
} from '../../lib/supabase';
import { parseSupabaseError } from '../../lib/errorUtils';
import { formatTelegramLink } from '../../lib/contactUtils';
import { tashkentDateAt } from '../../lib/tashkentTime';
import { PhoneAuthForm } from '../common/PhoneAuthForm';
import { formatPhoneDisplay } from '../../lib/phoneUtils';
import { useHolidayTheme } from '../../context/HolidayThemeContext';

interface BookingFlowModalProps {
  services: Service[];
  masters: Master[];
  onSuccessRedirect?: () => void;
  onNavigateTab?: (tab: string) => void;
}

type FlowStepKey = 'service' | 'addons' | 'master' | 'datetime' | 'auth' | 'confirm' | 'success';

export const BookingFlowModal: React.FC<BookingFlowModalProps> = ({
  services,
  masters,
  onSuccessRedirect,
  onNavigateTab,
}) => {
  const { language, t } = useI18n();
  const { isAuthenticated, clientProfile, refreshProfile } = useAuth();
  const { holidayTheme, themeButtonText } = useHolidayTheme();
  const {
    isBookingModalOpen,
    closeBookingModal,
    selectedService,
    setSelectedService,
    selectedMaster,
    setSelectedMaster,
    selectedDate,
    setSelectedDate,
    selectedTimeSlot,
    setSelectedTimeSlot,
    bookingComment,
    setBookingComment,
    attachedInspos,
    bookingStep,
    setBookingStep,
    nextStep,
    prevStep,
    resetBooking,
    lastCreatedAppointment,
    setLastCreatedAppointment,
    addonsByService,
    selectedAddons,
    getAddonQty,
    toggleAddon,
    setAddonQty,
  } = useBooking();

  const [masterServices, setMasterServices] = useState<MasterService[]>([]);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [anyMasterSlotMap, setAnyMasterSlotMap] = useState<Map<string, Set<string>>>(new Map());
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  // User history and packages state for loyalty
  const [userPackages, setUserPackages] = useState<ClientPackage[]>([]);
  const [completedAppts, setCompletedAppts] = useState<Appointment[]>([]);
  const [salonTelegram, setSalonTelegram] = useState<string>('');

  // Package & Gift Certificate booking state
  const [usePackage, setUsePackage] = useState<boolean>(true);
  const [giftCodeInput, setGiftCodeInput] = useState<string>('');
  const [appliedGiftCode, setAppliedGiftCode] = useState<string | null>(null);
  const [giftCodeError, setGiftCodeError] = useState<string | null>(null);
  const [isCheckingGift, setIsCheckingGift] = useState<boolean>(false);
  const [showGiftCodeInput, setShowGiftCodeInput] = useState<boolean>(false);

  // Waitlist state
  const [waitlistTimeWindow, setWaitlistTimeWindow] = useState<'ANY' | 'MORNING' | 'DAY' | 'EVENING'>('ANY');
  const [waitlistComment, setWaitlistComment] = useState<string>('');
  const [isJoiningWaitlist, setIsJoiningWaitlist] = useState<boolean>(false);
  const [waitlistSuccess, setWaitlistSuccess] = useState<boolean>(false);
  const [waitlistError, setWaitlistError] = useState<string | null>(null);

  const handleJoinWaitlist = async () => {
    if (!selectedService || !selectedDate) return;
    setIsJoiningWaitlist(true);
    setWaitlistError(null);

    let timeFrom: string | null = null;
    let timeTo: string | null = null;
    if (waitlistTimeWindow === 'MORNING') {
      timeFrom = '08:00:00';
      timeTo = '12:00:00';
    } else if (waitlistTimeWindow === 'DAY') {
      timeFrom = '12:00:00';
      timeTo = '17:00:00';
    } else if (waitlistTimeWindow === 'EVENING') {
      timeFrom = '17:00:00';
      timeTo = '21:00:00';
    }

    const res = await joinWaitlist({
      serviceId: selectedService.id,
      masterId: selectedMaster?.id ?? null,
      desiredDate: selectedDate,
      timeFrom,
      timeTo,
      comment: waitlistComment,
    });

    setIsJoiningWaitlist(false);
    if (res.success) {
      setWaitlistSuccess(true);
    } else {
      setWaitlistError(res.error ? parseSupabaseError(res.error, language) : t.genericError);
    }
  };

  // Reset waitlist state on service, master, or date change
  useEffect(() => {
    setWaitlistSuccess(false);
    setWaitlistError(null);
    setWaitlistComment('');
  }, [selectedService?.id, selectedMaster?.id, selectedDate]);

  // Promo code & server price preview state
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [pricePreview, setPricePreview] = useState<PricePreview | null>(null);
  const [loadingPricePreview, setLoadingPricePreview] = useState(false);
  const [promoErrorMessage, setPromoErrorMessage] = useState<string | null>(null);
  const [promoStatusMessage, setPromoStatusMessage] = useState<string | null>(null);

  // Created deposit status for receipt
  const [createdDepositStatus, setCreatedDepositStatus] = useState<string | null>(null);

  // Addons for current service
  const currentServiceAddons = useMemo(() => {
    return selectedService ? (addonsByService[selectedService.id] || []) : [];
  }, [selectedService, addonsByService]);

  const totalRawPrice = useMemo(() => {
    if (!selectedService) return 0;
    let sum = selectedService.price;
    for (const choice of selectedAddons) {
      if (choice.qty <= 0) continue;
      const addon = currentServiceAddons.find((a) => a.id === choice.addonId);
      if (addon) {
        sum += addon.price * choice.qty;
      }
    }
    return sum;
  }, [selectedService, selectedAddons, currentServiceAddons]);

  const selectedAddonsCount = useMemo(() => {
    return selectedAddons.reduce((acc, c) => acc + (c.qty > 0 ? c.qty : 0), 0);
  }, [selectedAddons]);

  const selectedAddonsSummary = useMemo(() => {
    const list: string[] = [];
    for (const choice of selectedAddons) {
      if (choice.qty <= 0) continue;
      const addon = currentServiceAddons.find((a) => a.id === choice.addonId);
      if (addon) {
        const { name } = getAddonLocalized(addon, language);
        list.push(choice.qty > 1 ? `${name} × ${choice.qty}` : name);
      }
    }
    return list.join(', ');
  }, [selectedAddons, currentServiceAddons, language]);

  const totalAddonsMinutes = useMemo(() => {
    let mins = 0;
    for (const choice of selectedAddons) {
      if (choice.qty <= 0) continue;
      const addon = currentServiceAddons.find((a) => a.id === choice.addonId);
      if (addon) {
        mins += (addon.duration_minutes || 0) * choice.qty;
      }
    }
    return mins;
  }, [selectedAddons, currentServiceAddons]);

  const totalDurationMinutes = useMemo(() => {
    if (!selectedService) return 0;
    return (selectedService.duration_minutes || 0) + totalAddonsMinutes;
  }, [selectedService, totalAddonsMinutes]);

  // Load user completed appointments and packages
  useEffect(() => {
    if (isAuthenticated && clientProfile?.id) {
      fetchMyPackages(clientProfile.id).then(setUserPackages);
      fetchMyAppointments().then(setCompletedAppts);
    } else {
      setUserPackages([]);
      setCompletedAppts([]);
    }
  }, [isAuthenticated, clientProfile?.id]);

  useEffect(() => {
    fetchPublicSettings().then((s) => {
      if (s?.salon_telegram) {
        setSalonTelegram(s.salon_telegram.replace(/^@/, ''));
      }
    });
  }, []);

  // Find active matching package for selected service
  const activeMatchingPackage = useMemo(() => {
    if (!selectedService) return null;
    const todayStr = tashkentDateAt(0);
    return userPackages.find(
      (cp) =>
        cp.status === 'ACTIVE' &&
        cp.service_id === selectedService.id &&
        cp.visits_left > 0 &&
        (!cp.valid_until || cp.valid_until >= todayStr)
    );
  }, [selectedService, userPackages]);

  const loadPricePreview = useCallback(async (codeToApply?: string | null) => {
    if (!selectedService) return;
    setLoadingPricePreview(true);
    setPromoErrorMessage(null);
    setPromoStatusMessage(null);

    const packageIdToUse = usePackage && activeMatchingPackage ? activeMatchingPackage.id : null;
    const giftCodeToUse = appliedGiftCode || null;

    try {
      const res = await previewMyBookingPrice(
        selectedService.id,
        codeToApply,
        selectedAddons,
        packageIdToUse,
        giftCodeToUse
      );

      if (res.error) {
        setPromoErrorMessage(parseSupabaseError(res.error, language));
        setAppliedPromo(null);
        setPromoStatusMessage(null);
      } else if (res.preview) {
        const preview = res.preview;
        setPricePreview(preview);

        if (preview.promo_error) {
          setAppliedPromo(null);
          setPromoErrorMessage(parseSupabaseError(preview.promo_error, language));
          setPromoStatusMessage(null);
        } else if (codeToApply && preview.discount_reason === 'LOYALTY') {
          setAppliedPromo(null);
          setPromoErrorMessage(null);
          setPromoStatusMessage(t.loyaltyDiscountBetter);
        } else if (preview.discount_reason === 'PROMO') {
          setAppliedPromo(preview.promo_code || (codeToApply ? codeToApply.toUpperCase() : null));
          setPromoErrorMessage(null);
          setPromoStatusMessage(t.promoAppliedBadge);
        } else if (preview.discount_reason === 'REFERRAL') {
          setAppliedPromo(null);
          setPromoErrorMessage(null);
          setPromoStatusMessage(t.referralDiscountLabel(preview.referral_percent || 10));
        } else if (preview.discount_reason === 'FIRST_VISIT') {
          setAppliedPromo(null);
          setPromoErrorMessage(null);
          setPromoStatusMessage(t.firstVisitDiscountLabel);
        } else {
          if (codeToApply && !preview.promo_code) {
            setAppliedPromo(null);
          }
          setPromoErrorMessage(null);
          setPromoStatusMessage(null);
        }
      }
    } catch {
      // quiet fail
    } finally {
      setLoadingPricePreview(false);
    }
  }, [selectedService, selectedAddons, language, t, usePackage, activeMatchingPackage, appliedGiftCode]);

  // Load price preview on confirmation step
  useEffect(() => {
    if (bookingStep === 5 || bookingStep === 6) {
      if (selectedService && isAuthenticated) {
        loadPricePreview(appliedPromo);
      }
    }
  }, [bookingStep, selectedService, isAuthenticated, loadPricePreview, appliedPromo, usePackage, appliedGiftCode]);

  // Reset state when service or modal resets
  useEffect(() => {
    setPromoCodeInput('');
    setAppliedPromo(null);
    setPricePreview(null);
    setPromoErrorMessage(null);
    setPromoStatusMessage(null);
    setUsePackage(true);
    setAppliedGiftCode(null);
    setGiftCodeInput('');
    setGiftCodeError(null);
    setShowGiftCodeInput(false);
  }, [selectedService?.id, isBookingModalOpen]);

  const handleApplyPromo = () => {
    if (!promoCodeInput.trim()) return;
    loadPricePreview(promoCodeInput.trim().toUpperCase());
  };

  const handleRemovePromo = () => {
    setPromoCodeInput('');
    setAppliedPromo(null);
    setPromoErrorMessage(null);
    setPromoStatusMessage(null);
    loadPricePreview(null);
  };

  const handleApplyGiftCode = async () => {
    if (!giftCodeInput.trim()) return;
    setIsCheckingGift(true);
    setGiftCodeError(null);

    const res = await checkGiftCertificate(giftCodeInput);
    setIsCheckingGift(false);
    if (res.error) {
      setGiftCodeError(parseSupabaseError(res.error, language));
    } else {
      setAppliedGiftCode(giftCodeInput.trim().toUpperCase());
      setGiftCodeInput('');
      setShowGiftCodeInput(false);
    }
  };

  const handleRemoveGiftCode = () => {
    setAppliedGiftCode(null);
    setGiftCodeError(null);
  };

  // Fetch master services relations once
  useEffect(() => {
    fetchMasterServices().then(setMasterServices);
  }, []);

  // Filter masters who perform the selected service
  const qualifiedMasters = useMemo(() => {
    if (!selectedService) return masters;
    return filterMastersForService(masters, masterServices, selectedService.id);
  }, [masters, masterServices, selectedService]);

  // Count visits per master from completed appointments
  const masterVisitCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    completedAppts.forEach((a) => {
      if (a.status === 'completed' && a.master_id) {
        counts[a.master_id] = (counts[a.master_id] || 0) + 1;
      }
    });
    return counts;
  }, [completedAppts]);

  const favoriteMasterId = clientProfile?.favorite_master_id;

  // Order masters: 1) Favorite, 2) Visited most, 3) Others
  const orderedMasters = useMemo(() => {
    const list = [...qualifiedMasters];
    list.sort((a, b) => {
      const isFavA = a.id === favoriteMasterId ? 1 : 0;
      const isFavB = b.id === favoriteMasterId ? 1 : 0;
      if (isFavA !== isFavB) return isFavB - isFavA;

      const visitsA = masterVisitCounts[a.id] || 0;
      const visitsB = masterVisitCounts[b.id] || 0;
      if (visitsA !== visitsB) return visitsB - visitsA;

      return (a.sort_order || 0) - (b.sort_order || 0);
    });
    return list;
  }, [qualifiedMasters, favoriteMasterId, masterVisitCounts]);

  // Find master visited most often
  const mostVisitedMasterId = useMemo(() => {
    let maxVisits = 0;
    let maxId: string | null = null;
    Object.entries(masterVisitCounts).forEach(([id, count]) => {
      if (count > maxVisits) {
        maxVisits = count;
        maxId = id;
      }
    });
    return maxId;
  }, [masterVisitCounts]);

  // If selected master is not qualified for current service, reset to any master
  useEffect(() => {
    if (selectedMaster && !qualifiedMasters.some((m) => m.id === selectedMaster.id)) {
      setSelectedMaster(null);
    }
  }, [qualifiedMasters, selectedMaster, setSelectedMaster]);

  // Fetch available slots on Date & Time step (lengthened by addons)
  useEffect(() => {
    if (!selectedService || !selectedDate) return;

    let isMounted = true;
    setLoadingSlots(true);
    setBookingError(null);

    if (selectedMaster) {
      getAvailableMasterSlots(
        selectedMaster.id,
        selectedService.id,
        selectedDate,
        undefined,
        selectedAddons
      ).then((res) => {
        if (!isMounted) return;
        setSlots(res.slots || []);
        if (res.error && (!res.slots || res.slots.length === 0)) {
          setBookingError(res.error);
        }
        setLoadingSlots(false);
      }).catch(() => {
        if (!isMounted) return;
        setSlots([]);
        setLoadingSlots(false);
      });
    } else {
      getAvailableSlotsForAnyMaster(
        qualifiedMasters,
        selectedService.id,
        selectedDate,
        selectedAddons
      ).then((res) => {
        if (!isMounted) return;
        setSlots(res.slots || []);
        setAnyMasterSlotMap(res.masterAvailabilityMap);
        if (res.error && (!res.slots || res.slots.length === 0)) {
          setBookingError(res.error);
        }
        setLoadingSlots(false);
      }).catch(() => {
        if (!isMounted) return;
        setSlots([]);
        setLoadingSlots(false);
      });
    }

    return () => {
      isMounted = false;
    };
  }, [selectedMaster, selectedService, selectedDate, qualifiedMasters, selectedAddons]);

  if (!isBookingModalOpen) return null;

  const formatPrice = (p: number) => new Intl.NumberFormat('ru-RU').format(p);
  const getServiceName = (s: Service) => pickLang(language, s.name, s.name_uz, s.name_en);

  const availableDates = Array.from({ length: 14 }).map((_, idx) => {
    const dateStr = tashkentDateAt(idx);
    const [y, m, d] = dateStr.split('-').map(Number);
    const dateObj = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    const locale = language === 'ru' ? 'ru-RU' : language === 'uz' ? 'uz-UZ' : 'en-US';
    const weekday = dateObj.toLocaleDateString(locale, { weekday: 'short', timeZone: 'Asia/Tashkent' });
    const dayNumber = d;
    const monthName = dateObj.toLocaleDateString(locale, { month: 'short', timeZone: 'Asia/Tashkent' });
    return { dateStr, weekday, dayNumber, monthName };
  });

  const hasAddons = currentServiceAddons.length > 0;
  const flowStepKeys: FlowStepKey[] = hasAddons
    ? ['service', 'addons', 'master', 'datetime', 'auth', 'confirm']
    : ['service', 'master', 'datetime', 'auth', 'confirm'];

  const totalStepCount = flowStepKeys.length;
  const currentStepKey = flowStepKeys[bookingStep - 1] || 'service';

  const getStepTitle = () => {
    switch (currentStepKey) {
      case 'service': return t.stepService;
      case 'addons': return t.stepAddons;
      case 'master': return t.stepMaster;
      case 'datetime': return t.stepDate;
      case 'auth': return t.stepClientInfo;
      case 'confirm': return t.stepConfirm;
    }
  };

  const handleConfirmBooking = async () => {
    if (!selectedService || !selectedTimeSlot || !selectedDate) {
      setBookingError(t.selectDateTimeError);
      return;
    }
    if (!isAuthenticated || !clientProfile) {
      setBookingError(t.mustSignInError);
      const authIdx = flowStepKeys.indexOf('auth') + 1;
      setBookingStep(authIdx > 0 ? authIdx : 4);
      return;
    }

    setIsSubmitting(true);
    setBookingError(null);

    let effectiveMasterId = selectedMaster ? selectedMaster.id : '';
    if (!effectiveMasterId) {
      const pool = anyMasterSlotMap.get(selectedTimeSlot);
      if (pool && pool.size > 0) {
        effectiveMasterId = Array.from(pool)[0];
      } else if (qualifiedMasters.length > 0) {
        effectiveMasterId = qualifiedMasters[0].id;
      }
    }

    const packageIdToUse = usePackage && activeMatchingPackage ? activeMatchingPackage.id : null;
    const giftCodeToUse = appliedGiftCode || null;

    const result = await createMyAppointment({
      serviceId: selectedService.id,
      masterId: effectiveMasterId,
      appointmentDate: selectedDate,
      startTime: selectedTimeSlot,
      comment: bookingComment,
      referenceLinks: attachedInspos.map((i) => ({ title: i.title, url: i.image_url })),
      promoCode: appliedPromo,
      addons: selectedAddons,
      packageId: packageIdToUse,
      giftCode: giftCodeToUse,
    });

    setIsSubmitting(false);

    if (result.success) {
      setLastCreatedAppointment(result.appointment || null);
      setCreatedDepositStatus(result.deposit_status || result.appointment?.deposit_status || null);
      if (confetti) {
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      }
      const confirmStepIdx = flowStepKeys.indexOf('confirm') + 1;
      setBookingStep(confirmStepIdx + 1);
    } else {
      const rawError = result.errorCode || result.error || '';
      if (rawError.includes('PACKAGE_') || rawError.includes('GIFT_')) {
        if (rawError.includes('PACKAGE_')) setUsePackage(false);
        if (rawError.includes('GIFT_')) setAppliedGiftCode(null);
        setBookingError(parseSupabaseError(rawError, language));
        loadPricePreview(appliedPromo);
      } else if (rawError.includes('Selected time is not available') || rawError.includes('SLOT_ALREADY_BOOKED')) {
        setBookingError(parseSupabaseError(rawError, language));
        setSelectedTimeSlot('');
        const timeIdx = flowStepKeys.indexOf('datetime') + 1;
        if (timeIdx > 0) setBookingStep(timeIdx);
      } else {
        setBookingError(parseSupabaseError(rawError, language));
      }
    }
  };

  const handleToggleFavoriteMaster = async (masterId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const isFav = favoriteMasterId === masterId;
    await setMyFavoriteMaster(isFav ? null : masterId);
    refreshProfile();
  };

  const isSuccessStep = bookingStep > flowStepKeys.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[var(--overlay)] backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl glass-panel p-6 sm:p-8 rounded-[32px] my-auto shadow-2xl border border-[var(--glass-edge-top)] overflow-hidden">
        
        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-[var(--glass-edge-bottom)]">
          <div className="flex items-center gap-3">
            {bookingStep > 1 && !isSuccessStep && (
              <button
                onClick={prevStep}
                className="p-2 rounded-full glass hover:bg-[var(--almond)] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-[var(--accent)] block mb-0.5">
                {!isSuccessStep ? t.stepOf(bookingStep, totalStepCount) : t.onlineBookingLabel}
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-medium text-[var(--text)]">
                {isSuccessStep ? t.bookingSuccessTitle : getStepTitle()}
              </h3>
            </div>
          </div>

          <button
            onClick={() => {
              closeBookingModal();
              resetBooking();
            }}
            className="p-2 rounded-full glass hover:bg-[var(--almond)] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {bookingError && (
          <div className="mb-6 p-3.5 rounded-2xl glass border border-rose-500/50 text-xs text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{bookingError}</span>
          </div>
        )}

        {/* STEP CONTENT */}
        {!isSuccessStep && (
          <>
            {/* SERVICE SELECTION */}
            {currentStepKey === 'service' && (
              <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
                {services.map((srv) => {
                  const isSelected = selectedService?.id === srv.id;
                  return (
                    <div
                      key={srv.id}
                      onClick={() => {
                        setSelectedService(srv);
                        setSelectedMaster(null);
                        setSelectedDate('');
                        setSelectedTimeSlot('');
                        nextStep();
                      }}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                        isSelected
                          ? 'glass border-[var(--accent)] shadow-[0_0_20px_rgba(168,85,247,0.35)]'
                          : 'glass-card hover:border-[var(--accent)]/50'
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-white/10 bg-[var(--almond)]">
                          <img src={srv.image_url} alt={srv.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-semibold text-[var(--text)] truncate">
                            {getServiceName(srv)}
                          </h4>
                          <p className="text-xs text-[var(--text-muted)] mt-1">
                            {formatMinutes(srv.duration_minutes, language)}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-sm sm:text-base font-semibold text-[var(--accent-hi)]">
                          {formatPrice(srv.price)} {t.currency}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ADD-ONS SELECTION STEP */}
            {currentStepKey === 'addons' && selectedService && (
              <div className="space-y-5">
                <p className="text-xs text-[var(--text-2)]">{t.addonsSubtitle}</p>

                <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
                  {currentServiceAddons.map((addon) => {
                    const { name, description, unit_label: unitLabel } = getAddonLocalized(addon, language);
                    const qty = getAddonQty(addon.id);
                    const isSelected = qty > 0;

                    return (
                      <div
                        key={addon.id}
                        onClick={() => {
                          if (!addon.per_unit) {
                            toggleAddon(addon.id);
                          }
                        }}
                        className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                          !addon.per_unit ? 'cursor-pointer' : ''
                        } ${
                          isSelected
                            ? 'glass border-[var(--accent)] shadow-[0_0_15px_rgba(168,85,247,0.25)]'
                            : 'glass-card'
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                            isSelected ? 'bg-[var(--accent)] border-transparent text-white' : 'border-[var(--glass-edge-top)] glass'
                          }`}>
                            {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>

                          <div className="min-w-0">
                            <h5 className="text-xs font-semibold text-[var(--text)] truncate">
                              {name}
                            </h5>
                            {description && (
                              <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-normal">
                                {description}
                              </p>
                            )}
                            <p className="text-[11px] text-[var(--accent-hi)] mt-1 font-semibold">
                              {addon.price === 0
                                ? t.freeLabel
                                : `${addon.per_unit ? `${formatPrice(addon.price)} ${t.currency} ${t.perUnitSuffix(unitLabel)}` : `+${formatPrice(addon.price)} ${t.currency}`}`}
                              {addon.duration_minutes > 0 && ` · +${addon.duration_minutes} ${t.minutesShort}`}
                            </p>
                          </div>
                        </div>

                        {addon.per_unit && (
                          <div className="flex items-center gap-2 glass p-1 rounded-xl shrink-0" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => setAddonQty(addon.id, qty - 1)}
                              className="w-7 h-7 rounded-lg glass text-xs font-bold text-[var(--text)] hover:bg-[var(--almond)] flex items-center justify-center cursor-pointer"
                            >
                              −
                            </button>
                            <span className="w-5 text-center text-xs font-bold text-[var(--text)]">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => setAddonQty(addon.id, Math.min(addon.max_qty || 10, qty + 1))}
                              className="w-7 h-7 rounded-lg glass text-xs font-bold text-[var(--text)] hover:bg-[var(--almond)] flex items-center justify-center cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-[var(--glass-edge-bottom)] flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-xs text-[var(--text-2)]">
                    {t.totalBeforeDiscounts(formatPrice(totalRawPrice), formatMinutes(totalDurationMinutes, language))}
                  </div>

                  <button
                    onClick={nextStep}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-full neon text-white text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer transition-transform active:scale-95"
                  >
                    {selectedAddonsCount === 0 ? t.noAddonsBtn : t.chooseMasterWithAddonsBtn}
                  </button>
                </div>
              </div>
            )}

            {/* MASTER SELECTION (ORDERED BY FAVORITE & MOST VISITED) */}
            {currentStepKey === 'master' && (
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
                  {t.chooseMasterPrompt}
                </h4>

                {/* Any Master Option */}
                <div
                  onClick={() => setSelectedMaster(null)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                    selectedMaster === null
                      ? 'glass border-[var(--accent)] shadow-[0_0_15px_rgba(168,85,247,0.35)]'
                      : 'glass-card'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-full glass border border-[var(--glass-edge-top)] flex items-center justify-center text-[var(--accent)]">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h5 className="text-xs sm:text-sm font-semibold text-[var(--text)]">{t.anyMaster}</h5>
                      <p className="text-xs text-[var(--text-muted)] font-normal">{t.anyMasterDesc}</p>
                    </div>
                  </div>
                  {selectedMaster === null && <Check className="w-5 h-5 text-[var(--accent)]" />}
                </div>

                {/* Individual Masters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[50vh] overflow-y-auto pr-1">
                  {orderedMasters.map((mst) => {
                    const isSelected = selectedMaster?.id === mst.id;
                    const isFavorite = favoriteMasterId === mst.id;
                    const isMostVisited = mst.id === mostVisitedMasterId && !isFavorite;

                    return (
                      <div
                        key={mst.id}
                        onClick={() => setSelectedMaster(mst)}
                        className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 relative ${
                          isSelected
                            ? 'glass border-[var(--accent)] shadow-[0_0_15px_rgba(168,85,247,0.35)]'
                            : 'glass-card'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-white/10 relative">
                          <img
                            src={mst.photo_url}
                            alt={mst.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h5 className="text-xs font-semibold text-[var(--text)] truncate">
                              {mst.name}
                            </h5>
                          </div>

                          {/* Badges for Favorite & Most Visited */}
                          {isFavorite && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 inline-block my-0.5">
                              {t.favoriteMasterBadge}
                            </span>
                          )}

                          {isMostVisited && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 inline-block my-0.5">
                              {t.visitedMasterBadge}
                            </span>
                          )}

                          <p className="text-[11px] text-[var(--text-muted)] truncate">
                            {pickLang(language, mst.specialization, mst.title_uz, mst.title_en)}
                          </p>
                        </div>

                        {/* Favorite Heart Toggle */}
                        {isAuthenticated && (
                          <button
                            type="button"
                            onClick={(e) => handleToggleFavoriteMaster(mst.id, e)}
                            className="p-1.5 rounded-full hover:bg-[var(--almond)] transition-transform"
                            title={isFavorite ? 'Убрать из избранного' : 'В избранное'}
                          >
                            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : 'text-[var(--text-muted)] hover:text-rose-400'}`} />
                          </button>
                        )}

                        {isSelected && <Check className="w-4 h-4 text-[var(--accent)] shrink-0" />}
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={nextStep}
                    className="px-6 py-2.5 rounded-full neon text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Далее
                  </button>
                </div>
              </div>
            )}

            {/* DATE & TIME SELECTION */}
            {currentStepKey === 'datetime' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
                    {t.chooseDatePrompt}
                  </label>
                  <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-none">
                    {availableDates.map(({ dateStr, weekday, dayNumber, monthName }) => {
                      const isSelected = selectedDate === dateStr;
                      return (
                        <button
                          key={dateStr}
                          onClick={() => {
                            setSelectedDate(dateStr);
                            setSelectedTimeSlot('');
                          }}
                          className={`flex flex-col items-center justify-center min-w-[70px] py-3 px-2 rounded-2xl border transition-all cursor-pointer ${
                            isSelected
                              ? 'neon text-white scale-105'
                              : 'glass border-[var(--glass-edge-top)] text-[var(--text)] hover:border-[var(--accent)]/50'
                          }`}
                        >
                          <span className={`text-[11px] uppercase tracking-wider font-semibold ${isSelected ? 'text-white' : 'text-[var(--text-muted)]'}`}>
                            {weekday}
                          </span>
                          <span className="font-serif text-2xl font-medium my-0.5">
                            {dayNumber}
                          </span>
                          <span className={`text-[10px] ${isSelected ? 'text-white/90' : 'text-[var(--text-muted)]'}`}>
                            {monthName}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {t.chooseTimePrompt} {totalDurationMinutes > 0 && `(≈ ${formatMinutes(totalDurationMinutes, language)})`}
                    </label>
                    {loadingSlots && (
                      <span className="text-[11px] text-[var(--accent)] animate-pulse">
                        {t.loadingSlotsText}
                      </span>
                    )}
                  </div>

                  {slots.length === 0 && !loadingSlots ? (
                    <div className="p-5 rounded-2xl glass border border-blue-500/30 text-left space-y-4">
                      <p className="text-center text-xs text-[var(--text-muted)]">{t.noSlotsForDate}</p>
                      
                      {/* WAITLIST CARD */}
                      <div className="p-4 rounded-2xl glass border border-blue-500/40 text-left space-y-3">
                        <div className="flex items-center gap-2.5 text-blue-300">
                          <Clock className="w-4 h-4 shrink-0 text-blue-400" />
                          <h5 className="text-xs font-semibold text-[var(--text)]">
                            {t.waitlistCardTitle}
                          </h5>
                        </div>
                        <p className="text-[11px] text-[var(--text-2)] font-normal">
                          {t.waitlistCardSub}
                        </p>

                        {!isAuthenticated ? (
                          <div className="text-xs text-amber-300 font-semibold p-3 rounded-xl bg-amber-950/30 border border-amber-500/30">
                            {t.signInToJoinWaitlist}
                          </div>
                        ) : waitlistSuccess ? (
                          <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/50 text-emerald-300 font-semibold text-xs text-center flex items-center justify-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span>{t.waitlistJoinedSuccess}</span>
                          </div>
                        ) : (
                          <div className="space-y-3 pt-1">
                            {waitlistError && (
                              <p className="text-xs text-rose-300 p-2.5 rounded-xl bg-rose-950/40 border border-rose-500/40">
                                {waitlistError}
                              </p>
                            )}

                            <div>
                              <label className="block text-[11px] font-semibold text-[var(--text-2)] mb-1.5">
                                {t.waitlistTimeWindow}
                              </label>
                              <div className="grid grid-cols-2 gap-1.5">
                                {[
                                  { key: 'ANY', label: t.waitlistTimeAny },
                                  { key: 'MORNING', label: t.waitlistTimeMorning },
                                  { key: 'DAY', label: t.waitlistTimeDay },
                                  { key: 'EVENING', label: t.waitlistTimeEvening },
                                ].map((win) => (
                                  <button
                                    key={win.key}
                                    type="button"
                                    onClick={() => setWaitlistTimeWindow(win.key as any)}
                                    className={`p-2 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer ${
                                      waitlistTimeWindow === win.key
                                        ? 'bg-[var(--accent)] text-white border-transparent'
                                        : 'glass border-[var(--glass-edge-top)] text-[var(--text-2)] hover:text-[var(--text)]'
                                    }`}
                                  >
                                    {win.label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div>
                              <textarea
                                value={waitlistComment}
                                onChange={(e) => setWaitlistComment(e.target.value)}
                                placeholder={t.waitlistCommentPlaceholder}
                                rows={2}
                                maxLength={200}
                                className="w-full glass rounded-xl p-2.5 text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
                              />
                            </div>

                            <button
                              type="button"
                              disabled={isJoiningWaitlist}
                              onClick={handleJoinWaitlist}
                              className="w-full py-2.5 rounded-xl neon text-white font-bold text-xs uppercase tracking-wider shadow-md cursor-pointer disabled:opacity-50"
                            >
                              {isJoiningWaitlist ? t.loadingSlotsText : t.waitlistJoinBtn}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-56 overflow-y-auto pr-1">
                      {slots.map((slot) => {
                        const isSelected = selectedTimeSlot === slot.time;
                        return (
                          <button
                            key={slot.time}
                            disabled={!slot.available}
                            onClick={() => setSelectedTimeSlot(slot.time)}
                            className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                              !slot.available
                                ? 'opacity-30 cursor-not-allowed border-transparent glass'
                                : isSelected
                                ? 'neon text-white'
                                : 'glass border-[var(--glass-edge-top)] text-[var(--text)] hover:border-[var(--accent)]'
                            }`}
                          >
                            {slot.formattedDisplay}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    disabled={!selectedDate || !selectedTimeSlot}
                    onClick={nextStep}
                    className="px-6 py-2.5 rounded-full neon text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                  >
                    Далее
                  </button>
                </div>
              </div>
            )}

            {/* CLIENT DETAILS / PHONE LOGIN */}
            {currentStepKey === 'auth' && (
              <div className="space-y-6">
                {!isAuthenticated ? (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl glass border border-[var(--accent)]/40 flex items-start gap-3">
                      <Lock className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" />
                      <div>
                        <h5 className="text-xs sm:text-sm font-semibold text-[var(--text)]">
                          {t.signIn}
                        </h5>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">
                          {t.signInRequiredNote}
                        </p>
                      </div>
                    </div>
                    <PhoneAuthForm onSuccess={() => setBookingError(null)} />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl glass border border-emerald-500/40 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full neon flex items-center justify-center text-white">
                          <Check className="w-5 h-5" />
                        </div>
                        <div>
                          <h5 className="text-xs sm:text-sm font-semibold text-[var(--text)]">
                            {clientProfile?.first_name} {clientProfile?.last_name || ''}
                          </h5>
                          <p className="text-xs text-[var(--text-muted)]">
                            {formatPhoneDisplay(clientProfile?.phone)}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] uppercase font-bold text-emerald-400 glass px-2.5 py-1 rounded-full border border-emerald-500/30">
                        {t.authorizedBadge}
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                        {t.bookingCommentPrompt}
                      </label>
                      <textarea
                        value={bookingComment}
                        onChange={(e) => setBookingComment(e.target.value)}
                        placeholder={t.bookingCommentPlaceholder}
                        rows={3}
                        maxLength={500}
                        className="w-full glass rounded-2xl p-3.5 text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
                      />
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={nextStep}
                        className="px-6 py-2.5 rounded-full neon text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                      >
                        Перейти к подтверждению
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* CONFIRMATION & PRICE BREAKDOWN */}
            {currentStepKey === 'confirm' && selectedService && (
              <div className="space-y-6 max-h-[65vh] overflow-y-auto pr-1">
                <div className="p-4 sm:p-5 rounded-2xl glass space-y-3">
                  <div className="flex items-center gap-3.5 pb-3 border-b border-[var(--glass-edge-bottom)]">
                    <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-white/10">
                      <img src={selectedService.image_url} alt={selectedService.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="text-sm sm:text-base font-semibold text-[var(--text)]">
                        {getServiceName(selectedService)}
                      </h4>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {selectedMaster?.name || t.anyMaster}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="flex items-center gap-2 text-[var(--text)]">
                      <CalendarIcon className="w-4 h-4 text-[var(--accent)]" />
                      <span>{selectedDate}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[var(--text)]">
                      <Clock className="w-4 h-4 text-[var(--accent)]" />
                      <span>{selectedTimeSlot} ({formatMinutes(totalDurationMinutes, language)})</span>
                    </div>
                  </div>

                  {selectedAddonsSummary && (
                    <div className="pt-2 border-t border-[var(--glass-edge-bottom)] flex items-start gap-2 text-xs">
                      <span className="text-[var(--text-muted)] shrink-0">{t.addonsReceiptLabel}:</span>
                      <span className="text-[var(--accent-hi)] font-medium leading-relaxed">
                        {selectedAddonsSummary}
                      </span>
                    </div>
                  )}

                  {/* Section 6: Package Toggle */}
                  {activeMatchingPackage && (
                    <div className="pt-2 border-t border-[var(--glass-edge-bottom)]">
                      <label className="flex items-center justify-between p-3 rounded-2xl glass border border-emerald-500/40 cursor-pointer">
                        <div className="flex items-center gap-2.5">
                          <PackageIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span className="text-xs font-semibold text-emerald-300">
                            {t.usePackageToggle(
                              language === 'uz' ? (activeMatchingPackage.package_name_uz || activeMatchingPackage.package_name || '') : language === 'en' ? (activeMatchingPackage.package_name_en || activeMatchingPackage.package_name || '') : (activeMatchingPackage.package_name || ''),
                              activeMatchingPackage.visits_left
                            )}
                          </span>
                        </div>
                        <input
                          type="checkbox"
                          checked={usePackage}
                          onChange={(e) => setUsePackage(e.target.checked)}
                          className="w-4 h-4 rounded text-[var(--accent)] focus:ring-0 cursor-pointer"
                        />
                      </label>
                    </div>
                  )}

                  {/* Section 6: Gift Certificate Input */}
                  <div className="pt-2 border-t border-[var(--glass-edge-bottom)]">
                    {!appliedGiftCode && !showGiftCodeInput ? (
                      <button
                        type="button"
                        onClick={() => setShowGiftCodeInput(true)}
                        className="text-xs text-[var(--accent)] hover:underline font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Gift className="w-3.5 h-3.5" />
                        <span>{t.haveGiftCodeLink}</span>
                      </button>
                    ) : appliedGiftCode ? (
                      <div className="flex items-center justify-between p-3 rounded-2xl glass border border-[var(--accent)]/40 text-xs">
                        <div className="flex items-center gap-2">
                          <Gift className="w-4 h-4 text-[var(--accent)]" />
                          <span className="font-semibold text-[var(--text)]">{t.giftDiscountLabel}: {appliedGiftCode}</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveGiftCode}
                          className="text-xs text-rose-400 hover:underline font-medium cursor-pointer"
                        >
                          {t.removeGiftCodeBtn}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {giftCodeError && <p className="text-xs text-rose-400">{giftCodeError}</p>}
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={giftCodeInput}
                            onChange={(e) => setGiftCodeInput(e.target.value.toUpperCase())}
                            placeholder="GIFT-XXXX-XXXX-XXXX"
                            className="flex-1 px-3 py-2 rounded-xl glass text-xs uppercase text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                          />
                          <button
                            type="button"
                            onClick={handleApplyGiftCode}
                            disabled={isCheckingGift || !giftCodeInput.trim()}
                            className="px-4 py-2 rounded-xl neon text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                          >
                            {isCheckingGift ? '...' : t.applyGiftCodeBtn}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Promo Code Input */}
                  <div className="pt-2 border-t border-[var(--glass-edge-bottom)]">
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <input
                          type="text"
                          disabled={Boolean(appliedPromo)}
                          value={promoCodeInput}
                          onChange={(e) => {
                            setPromoCodeInput(e.target.value.toUpperCase());
                            setPromoErrorMessage(null);
                          }}
                          placeholder={t.promoCodePlaceholder}
                          className="w-full px-3.5 py-2.5 rounded-xl glass text-xs uppercase tracking-wider text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                        />
                      </div>
                      {appliedPromo ? (
                        <button
                          type="button"
                          onClick={handleRemovePromo}
                          className="px-3.5 py-2.5 rounded-xl border border-rose-500/40 text-rose-400 text-xs font-semibold hover:bg-rose-500/10 transition-colors cursor-pointer"
                        >
                          {t.removePromoBtn}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleApplyPromo}
                          disabled={!promoCodeInput.trim() || loadingPricePreview}
                          className="px-4 py-2.5 rounded-xl neon text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                        >
                          {loadingPricePreview ? '...' : t.applyPromoBtn}
                        </button>
                      )}
                    </div>
                    {promoErrorMessage && (
                      <p className="mt-1.5 text-[11px] text-rose-400 font-medium">
                        {promoErrorMessage}
                      </p>
                    )}
                    {promoStatusMessage && !promoErrorMessage && (
                      <p className={`mt-1.5 text-[11px] font-medium flex items-center gap-1 ${
                        appliedPromo ? 'text-emerald-400' : 'text-amber-400'
                      }`}>
                        <Check className="w-3.5 h-3.5" />
                        <span>{promoStatusMessage}</span>
                      </p>
                    )}
                  </div>

                  {/* Section 6: Price Breakdown in Specified Order */}
                  <div className="pt-2 space-y-4">
                    {(() => {
                      const servicePrice = pricePreview?.service_price !== undefined 
                        ? pricePreview.service_price 
                        : selectedService.price;
                      const basePrice = pricePreview ? pricePreview.base_price : totalRawPrice;
                      const finalPrice = pricePreview
                        ? pricePreview.final_price
                        : totalRawPrice;

                      const packageCovered = pricePreview?.package_covered || 0;
                      const giftAmount = pricePreview?.gift_amount || 0;
                      const toPay = pricePreview?.to_pay !== undefined ? pricePreview.to_pay : finalPrice;
                      const depositAmount = pricePreview?.deposit_amount || 0;
                      const depositHoldHours = pricePreview?.deposit_hold_hours ?? 3;
                      const depositReasonCode = pricePreview?.deposit_reason || 'SERVICE';

                      let depositReasonStr = t.depositReasonService;
                      if (depositReasonCode === 'STRIKES') depositReasonStr = t.depositReasonStrikes;
                      if (depositReasonCode === 'LONG') depositReasonStr = t.depositReasonLong;
                      if (depositReasonCode === 'HOLIDAY') depositReasonStr = t.depositReasonHoliday;

                      const holidayDiscount = pricePreview?.holiday_discount || 0;
                      const holidayPercent = pricePreview?.holiday_percent || 0;
                      const promoOrLoyaltyDiscount = pricePreview
                        ? Math.max(0, pricePreview.discount_amount - holidayDiscount)
                        : 0;
                      const hasDiscount = (pricePreview ? pricePreview.discount_amount > 0 : false) || holidayDiscount > 0;

                      return (
                        <div className="space-y-2 pt-2 border-t border-[var(--glass-edge-bottom)] text-xs">
                          
                          {/* 1. Package Covered Row */}
                          {packageCovered > 0 && (
                            <div className="flex items-center justify-between text-emerald-400 font-semibold">
                              <span>{t.packageCoveredLabel}</span>
                              <span className="font-mono">−{formatPrice(packageCovered)} {t.currency}</span>
                            </div>
                          )}

                          {/* 2. Main Service Row */}
                          <div className="flex items-center justify-between text-[var(--text-muted)]">
                            <span>{getServiceName(selectedService)}</span>
                            <span className="font-mono text-[var(--text)]">
                              {formatPrice(servicePrice)} {t.currency}
                            </span>
                          </div>

                          {/* Selected Addons Individual Rows */}
                          {selectedAddons.map((choice) => {
                            if (choice.qty <= 0) return null;
                            const addon = currentServiceAddons.find((a) => a.id === choice.addonId);
                            if (!addon) return null;
                            const { name } = getAddonLocalized(addon, language);
                            const totalAddonCost = addon.price * choice.qty;
                            const label = choice.qty > 1 ? `+ ${name} × ${choice.qty}` : `+ ${name}`;
                            return (
                              <div key={choice.addonId} className="flex items-center justify-between text-[var(--text-2)] pl-2">
                                <span className="text-[11px]">{label}</span>
                                <span className="font-mono text-[11px] text-[var(--text)]">
                                  {totalAddonCost === 0 ? t.freeLabel : `+${formatPrice(totalAddonCost)} ${t.currency}`}
                                </span>
                              </div>
                            );
                          })}

                          {/* 3. Strikethrough Base Price if discount applied */}
                          {hasDiscount && (
                            <div className="flex items-center justify-between text-[var(--text-muted)] pt-1 border-t border-dashed border-[var(--glass-edge-bottom)]">
                              <span>{t.basePriceLabel}</span>
                              <span className="font-mono line-through text-[11px]">
                                {formatPrice(basePrice)} {t.currency}
                              </span>
                            </div>
                          )}

                          {/* Promo / Loyalty / Referral Row */}
                          {promoOrLoyaltyDiscount > 0 && (
                            <div className="flex items-center justify-between text-emerald-400 font-medium">
                              <span>
                                {pricePreview?.discount_reason === 'LOYALTY'
                                  ? t.loyaltyDiscountLabel(pricePreview.loyalty_every || 5, pricePreview.loyalty_percent || 10)
                                  : pricePreview?.discount_reason === 'REFERRAL'
                                  ? t.referralDiscountLabel(pricePreview.referral_percent || 10)
                                  : pricePreview?.discount_reason === 'FIRST_VISIT'
                                  ? t.firstVisitDiscountLabel
                                  : (pricePreview?.promo_code ? `${pricePreview.promo_code}` : t.promoAppliedBadge)}
                              </span>
                              <span className="font-mono">
                                −{formatPrice(promoOrLoyaltyDiscount)} {t.currency}
                              </span>
                            </div>
                          )}

                          {/* Holiday Discount Row */}
                          {holidayDiscount > 0 && (
                            <div className="flex items-center justify-between text-[var(--accent-hi)] font-medium">
                              <span>{t.holidayDiscountLabel(holidayPercent)}</span>
                              <span className="font-mono">
                                −{formatPrice(holidayDiscount)} {t.currency}
                              </span>
                            </div>
                          )}

                          {/* 4. Final Price */}
                          <div className="flex items-center justify-between pt-2 border-t border-[var(--glass-edge-bottom)] font-bold text-[var(--text)]">
                            <span>{t.finalPriceLabel}</span>
                            <span className="font-mono text-sm">
                              {formatPrice(finalPrice)} {t.currency}
                            </span>
                          </div>

                          {/* 5. Certificate Deduction */}
                          {giftAmount > 0 && (
                            <div className="space-y-1 pt-1">
                              <div className="flex items-center justify-between text-[var(--accent-hi)] font-medium">
                                <span>{t.giftDiscountLabel}</span>
                                <span className="font-mono">−{formatPrice(giftAmount)} {t.currency}</span>
                              </div>

                              <div className="flex items-center justify-between pt-1 font-bold text-[var(--accent-hi)] text-sm">
                                <span>{t.toPayAtSalon}:</span>
                                <span className="font-mono">{formatPrice(toPay)} {t.currency}</span>
                              </div>
                            </div>
                          )}

                          {/* 6. Deposit Red Alert Box */}
                          {depositAmount > 0 && (
                            <div className="p-3.5 rounded-2xl glass border border-rose-500/50 bg-rose-950/30 space-y-1 text-rose-300 mt-2">
                              <div className="flex items-center gap-2 font-bold text-rose-200">
                                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                                <span>{t.depositAmountTitle(`${formatPrice(depositAmount)} ${t.currency}`)}</span>
                              </div>
                              <p className="text-[11px] leading-relaxed font-normal">
                                {t.depositRequiredAlert(formatPrice(depositAmount) + ' ' + t.currency, depositReasonStr, depositHoldHours)}
                              </p>
                            </div>
                          )}

                        </div>
                      );
                    })()}

                    <button
                      disabled={isSubmitting}
                      onClick={handleConfirmBooking}
                      className="w-full py-3.5 rounded-full neon text-white text-xs font-bold tracking-wider uppercase shadow-lg active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <span className="animate-pulse">{t.loading}</span>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4 text-white" />
                          <span>{themeButtonText || t.confirmBookingBtn}</span>
                        </>
                      )}
                    </button>
                  </div>

                </div>
              </div>
            )}

            {/* SUCCESS RESULT / RECEIPT */}
            {currentStepKey === 'success' && selectedService && (
              <div className="py-6 text-center space-y-6">
                <div className="w-16 h-16 rounded-full neon flex items-center justify-center text-white mx-auto shadow-xl">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[var(--text)] mb-2">
                    {t.bookingSuccessTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-2)] max-w-md mx-auto font-normal leading-relaxed">
                    {t.bookingSuccessSub}
                  </p>
                </div>

                {/* Receipt Summary Card */}
                <div className="p-4 sm:p-5 rounded-2xl glass max-w-md mx-auto text-left space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-[var(--glass-edge-bottom)]">
                    <span className="text-[var(--text-muted)]">{t.serviceReceiptLabel}</span>
                    <span className="font-semibold text-[var(--text)]">{getServiceName(selectedService)}</span>
                  </div>

                  {selectedAddonsSummary && (
                    <div className="flex justify-between py-1 border-b border-[var(--glass-edge-bottom)]">
                      <span className="text-[var(--text-muted)]">{t.addonsReceiptLabel}</span>
                      <span className="font-semibold text-right text-[var(--accent-hi)] max-w-[60%]">
                        {selectedAddonsSummary}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between py-1 border-b border-[var(--glass-edge-bottom)]">
                    <span className="text-[var(--text-muted)]">{t.masterReceiptLabel}</span>
                    <span className="font-semibold text-[var(--text)]">
                      {lastCreatedAppointment?.master_name || selectedMaster?.name || t.anyMaster}
                    </span>
                  </div>

                  <div className="flex justify-between py-1 border-b border-[var(--glass-edge-bottom)]">
                    <span className="text-[var(--text-muted)]">{t.dateTimeLabel}</span>
                    <span className="font-semibold text-[var(--text)]">
                      {lastCreatedAppointment?.appointment_date || selectedDate} • {lastCreatedAppointment?.start_time || selectedTimeSlot} ({formatMinutes(totalDurationMinutes, language)})
                    </span>
                  </div>

                  <div className="flex justify-between py-1 pt-2 text-sm font-bold">
                    <span className="text-[var(--text)]">{t.finalPriceLabel}</span>
                    <span className="text-[var(--accent-hi)]">
                      {formatPrice(
                        lastCreatedAppointment?.price !== undefined
                          ? lastCreatedAppointment.price
                          : pricePreview?.final_price !== undefined
                          ? pricePreview.final_price
                          : totalRawPrice
                      )} {t.currency}
                    </span>
                  </div>

                  {/* Section 6: Deposit Pending Alert on Receipt */}
                  {createdDepositStatus === 'PENDING' && (
                    <div className="pt-3 border-t border-[var(--glass-edge-bottom)] space-y-2">
                      <div className="p-3 rounded-2xl glass border border-rose-500/50 bg-rose-950/30 text-xs text-rose-300 flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">
                          {t.depositPendingReceiptNotice(
                            lastCreatedAppointment?.deposit_amount
                              ? `${formatPrice(lastCreatedAppointment.deposit_amount)} ${t.currency}`
                              : pricePreview?.deposit_amount
                              ? `${formatPrice(pricePreview.deposit_amount)} ${t.currency}`
                              : ''
                          )}
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          closeBookingModal();
                          resetBooking();
                          if (onNavigateTab) {
                            onNavigateTab('chat');
                          } else {
                            const link = formatTelegramLink(salonTelegram) || 'https://t.me/nailartistry_admin';
                            window.open(link, '_blank');
                          }
                        }}
                        className="w-full py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-md"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>{t.contactAdminBtn}</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto pt-2">
                  <button
                    onClick={() => {
                      closeBookingModal();
                      resetBooking();
                      onSuccessRedirect?.();
                    }}
                    className="flex-1 py-3 rounded-full neon text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-md"
                  >
                    {t.viewMyBookings}
                  </button>

                  <button
                    onClick={() => {
                      closeBookingModal();
                      resetBooking();
                    }}
                    className="flex-1 py-3 rounded-full glass text-[var(--text)] hover:text-white hover:neon text-xs font-semibold transition-all cursor-pointer"
                  >
                    {t.backToHome}
                  </button>
                </div>
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
};
