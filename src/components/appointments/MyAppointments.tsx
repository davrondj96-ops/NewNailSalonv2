import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  User, 
  RefreshCw, 
  XCircle, 
  Star, 
  CalendarPlus,
  Lock,
  AlertCircle,
  MessageCircle,
  Image as ImageIcon,
  CheckCircle2,
  X,
  RotateCcw
} from 'lucide-react';
import { Appointment, Service, Master, TimeSlot, AppointmentPhoto } from '../../types/database';
import { useI18n } from '../../lib/i18n';
import { useAuth } from '../../context/AuthContext';
import { useBooking } from '../../context/BookingContext';
import { 
  fetchMyAppointments,
  rescheduleMyAppointment, 
  cancelMyAppointment,
  getAvailableMasterSlots,
  submitMyReview,
  fetchAppointmentPhotos,
  fetchMyAppointmentPhotoIds,
  fetchPublicSettings
} from '../../lib/supabase';
import { PhoneAuthForm } from '../common/PhoneAuthForm';
import { parseSupabaseError } from '../../lib/errorUtils';
import { formatTelegramLink } from '../../lib/contactUtils';
import { useBackClose } from '../../lib/backStack';

interface MyAppointmentsProps {
  services: Service[];
  masters: Master[];
  onNavigateTab?: (tab: string) => void;
}

export const MyAppointments: React.FC<MyAppointmentsProps> = ({ services, masters, onNavigateTab }) => {
  const { t, language } = useI18n();
  const { isAuthenticated } = useAuth();
  const { openBookingModal } = useBooking();

  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [photoApptIds, setPhotoApptIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [salonTelegram, setSalonTelegram] = useState<string>('');

  // Reschedule state
  const [reschedulingAppt, setReschedulingAppt] = useState<Appointment | null>(null);
  const [newDate, setNewDate] = useState<string>('');
  const [newSlot, setNewSlot] = useState<string>('');
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [isRescheduling, setIsRescheduling] = useState(false);

  // Cancel state
  const [cancellingAppt, setCancellingAppt] = useState<Appointment | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  // Review modal state
  const [reviewAppt, setReviewAppt] = useState<Appointment | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [mapReviewLinks, setMapReviewLinks] = useState<{ label: string; url: string }[]>([]);

  // Visit Photos modal state
  const [photosModalApptId, setPhotosModalApptId] = useState<string | null>(null);
  const [photosModalPhotos, setPhotosModalPhotos] = useState<AppointmentPhoto[]>([]);
  const [loadingPhotos, setLoadingPhotos] = useState(false);
  const [activeTabKind, setActiveTabKind] = useState<'BEFORE' | 'AFTER'>('BEFORE');

  const [actionError, setActionError] = useState<string | null>(null);
  useBackClose(!!reschedulingAppt, () => setReschedulingAppt(null));
  useBackClose(!!cancellingAppt, () => setCancellingAppt(null));
  useBackClose(!!reviewAppt, () => setReviewAppt(null));
  useBackClose(!!photosModalApptId, () => setPhotosModalApptId(null));

  const loadAppointments = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    const [list, photoIds] = await Promise.all([
      fetchMyAppointments(),
      fetchMyAppointmentPhotoIds(),
    ]);
    setAppointments(list);
    setPhotoApptIds(photoIds);
    setLoading(false);
  };

  useEffect(() => {
    fetchPublicSettings().then((s) => {
      if (s?.salon_telegram) {
        setSalonTelegram(s.salon_telegram.replace(/^@/, ''));
      }
    });
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadAppointments();
    } else {
      setAppointments([]);
    }
  }, [isAuthenticated]);

  // Fetch slots for reschedule
  useEffect(() => {
    if (!reschedulingAppt || !newDate) return;
    setLoadingSlots(true);
    setActionError(null);
    getAvailableMasterSlots(
      reschedulingAppt.master_id || '',
      reschedulingAppt.service_id,
      newDate,
      reschedulingAppt.id,
      undefined,
      reschedulingAppt.addons_minutes || 0
    )
      .then((res) => {
        setAvailableSlots(res.slots || []);
        if (res.error && (!res.slots || res.slots.length === 0)) {
          setActionError(res.error);
        }
        setLoadingSlots(false);
      })
      .catch(() => {
        setAvailableSlots([]);
        setLoadingSlots(false);
      });
  }, [reschedulingAppt, newDate]);

  const handleOpenVisitPhotos = async (apptId: string) => {
    setPhotosModalApptId(apptId);
    setLoadingPhotos(true);
    const list = await fetchAppointmentPhotos(apptId);
    setPhotosModalPhotos(list);
    setLoadingPhotos(false);
  };

  const formatPrice = (p: number) => new Intl.NumberFormat('ru-RU').format(p);

  const getService = (id: string): Service | undefined => services.find((s) => s.id === id);
  const getMaster = (id?: string | null): Master | undefined => id ? masters.find((m) => m.id === id) : undefined;

  const handleOpenContactAdmin = () => {
    if (onNavigateTab) {
      onNavigateTab('chat');
    } else {
      const link = formatTelegramLink(salonTelegram) || 'https://t.me/nailartistry_admin';
      window.open(link, '_blank');
    }
  };

  const getStatusBadge = (status: string, noShow?: boolean) => {
    if (noShow) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass border border-rose-500/40 text-rose-400 text-[11px] font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
          <span>{t.noShowBadge}</span>
        </span>
      );
    }

    switch (status) {
      case 'new':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass border border-blue-500/30 text-blue-400 text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
            <span>{t.statusNew}</span>
          </span>
        );
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass border border-emerald-500/30 text-emerald-400 text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>{t.statusConfirmed}</span>
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass text-[var(--text-muted)] text-[11px] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)]" />
            <span>{t.statusCompleted}</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass border border-rose-500/30 text-rose-400 text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
            <span>{t.statusCancelled}</span>
          </span>
        );
      default:
        return <span className="px-3 py-1 rounded-full glass text-[var(--text-muted)] text-[11px]">{status}</span>;
    }
  };

  const filtered = appointments.filter((a) => {
    if (activeTab === 'upcoming') {
      return a.status === 'new' || a.status === 'confirmed';
    }
    if (activeTab === 'completed') {
      return a.status === 'completed';
    }
    if (activeTab === 'cancelled') {
      return a.status === 'cancelled';
    }
    return true;
  });

  const handleConfirmReschedule = async () => {
    if (!reschedulingAppt || !newDate || !newSlot) return;
    setIsRescheduling(true);
    setActionError(null);

    const srv = getService(reschedulingAppt.service_id);
    const duration = srv?.duration_minutes || 60;

    const result = await rescheduleMyAppointment({
      appointmentId: reschedulingAppt.id,
      appointmentDate: newDate,
      startTime: newSlot,
      durationMinutes: duration,
      addonsMinutes: reschedulingAppt.addons_minutes || 0,
    });
    setIsRescheduling(false);

    if (result.success) {
      setReschedulingAppt(null);
      loadAppointments();
    } else {
      setActionError(result.error || t.genericError);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancellingAppt) return;
    setIsCancelling(true);
    setActionError(null);
    const result = await cancelMyAppointment(cancellingAppt.id);
    setIsCancelling(false);

    if (result.success) {
      setCancellingAppt(null);
      loadAppointments();
    } else {
      setActionError(result.error || t.genericError);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAppt) return;
    if (reviewComment.trim().length < 3) {
      setActionError(t.reviewTooShort);
      return;
    }
    setIsSubmittingReview(true);
    setActionError(null);

    const res = await submitMyReview({
      rating: reviewRating,
      comment: reviewComment.trim(),
      masterId: reviewAppt.master_id,
      appointmentId: reviewAppt.id,
    });

    setIsSubmittingReview(false);
    if (res.success) {
      setReviewSuccess(true);
      // За 5★ — просим продублировать отзыв на картах (окно не закрываем само, если ссылки есть)
      const settings = reviewRating === 5 ? await fetchPublicSettings() : null;
      const links = [
        settings?.review_url_yandex ? { label: 'Яндекс Карты', url: settings.review_url_yandex } : null,
        settings?.review_url_google ? { label: 'Google Карты', url: settings.review_url_google } : null,
      ].filter(Boolean) as { label: string; url: string }[];
      setMapReviewLinks(links);
      if (links.length === 0) {
        setTimeout(() => {
          setReviewSuccess(false);
          setReviewAppt(null);
          setReviewComment('');
        }, 1500);
      }
    } else {
      setActionError(res.error || t.genericError);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="py-12 max-w-md mx-auto px-4">
        <div className="p-6 rounded-3xl glass text-center mb-6">
          <Lock className="w-8 h-8 text-[var(--accent)] mx-auto mb-2" />
          <h2 className="font-serif text-2xl font-medium text-[var(--text)] mb-1">
            Войдите, чтобы увидеть свои записи
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            История визитов привязана к вашему номеру телефона
          </p>
        </div>
        <PhoneAuthForm />
      </div>
    );
  }

  return (
    <div className="py-8 max-w-5xl 2xl:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[var(--text)]">
            {t.appointmentsTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-2)] font-normal mt-1">
            История бронирований, перенос визитов и управление записями
          </p>
        </div>

        <button
          onClick={() => openBookingModal()}
          className="px-5 py-2.5 rounded-full neon text-white text-xs font-semibold shadow-md flex items-center gap-2 cursor-pointer transition-all active:scale-95 max-w-fit"
        >
          <CalendarPlus className="w-4 h-4" />
          <span>{t.quickBookBtn}</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 p-1.5 glass rounded-full mb-8 max-w-md">
        <button
          onClick={() => setActiveTab('upcoming')}
          className={`flex-1 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'upcoming'
              ? 'neon text-white shadow-md'
              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          {t.tabUpcoming}
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={`flex-1 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'completed'
              ? 'neon text-white shadow-md'
              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          {t.tabCompleted}
        </button>
        <button
          onClick={() => setActiveTab('cancelled')}
          className={`flex-1 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'cancelled'
              ? 'neon text-white shadow-md'
              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          {t.tabCancelled}
        </button>
      </div>

      {/* Appointments List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-32 rounded-[24px] glass animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center glass rounded-[24px] p-8 max-w-md mx-auto">
          <Calendar className="w-10 h-10 text-[var(--text-muted)] opacity-50 mx-auto mb-3" />
          <h3 className="font-serif text-xl font-medium text-[var(--text)] mb-1">
            {t.noAppointments}
          </h3>
          <p className="text-xs text-[var(--text-2)] max-w-sm mx-auto mb-6">
            Запланируйте визит в салон NailArtistry и насладитесь премиальным уходом.
          </p>
          <button
            onClick={() => openBookingModal()}
            className="px-6 py-3 rounded-full neon text-white text-xs font-semibold shadow-md transition-all cursor-pointer"
          >
            {t.quickBookBtn}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((appt) => {
            const srv = getService(appt.service_id);
            const mst = getMaster(appt.master_id);
            const serviceTitle = appt.service_name || srv?.name || 'Маникюр';
            const masterTitle = appt.master_name || mst?.name || 'Мастер салона';
            const dateStr = appt.appointment_date;
            const timeStr = appt.start_time;

            const isPendingDeposit = appt.deposit_status === 'PENDING';
            const isPaidDeposit = appt.deposit_status === 'PAID';

            // Deposit due string formatting
            let depositDueFormatted = '';
            if (appt.deposit_due_at) {
              const dt = new Date(appt.deposit_due_at);
              const time = dt.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tashkent' });
              const date = dt.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', timeZone: 'Asia/Tashkent' });
              depositDueFormatted = t.depositDueBy(time, date);
            }

            return (
              <div
                key={appt.id}
                className="p-5 sm:p-6 rounded-[24px] glass-card flex flex-col space-y-4 border border-white/10"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  {/* Left block */}
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[var(--almond)] border border-[var(--glass-edge-top)] shrink-0">
                      <img
                        src={srv?.image_url || 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=400&q=80'}
                        alt={serviceTitle}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        {getStatusBadge(appt.status, appt.no_show)}
                        
                        {isPaidDeposit && (
                          <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            {t.depositStatusPaidBadge}
                          </span>
                        )}

                        <span className="text-[11px] text-[var(--text-muted)]">ID: {appt.id.slice(-6)}</span>
                      </div>

                      <h4 className="font-serif text-xl font-medium text-[var(--text)]">
                        {serviceTitle}
                      </h4>

                      {/* Package / Gift Notes */}
                      {appt.package_covered !== undefined && appt.package_covered > 0 && (
                        <p className="text-[11px] text-emerald-400 font-semibold">
                          {t.packagePaidBadge}
                        </p>
                      )}

                      {appt.gift_amount !== undefined && appt.gift_amount > 0 && (
                        <p className="text-[11px] text-[var(--accent-hi)] font-semibold">
                          {t.giftPaidBadge(`${formatPrice(appt.gift_amount)} ${t.currency}`)}
                        </p>
                      )}

                      {appt.appointment_addons && appt.appointment_addons.length > 0 && (
                        <div className="text-[11px] text-[var(--accent-hi)] font-medium pt-0.5">
                          + {appt.appointment_addons.map((a) => a.quantity > 1 ? `${a.name} × ${a.quantity}` : a.name).join(', ')}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-2)] pt-1">
                        <div className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-[var(--accent)]" />
                          <span>{masterTitle}</span>
                        </div>
                        <span>·</span>
                        <div className="flex items-center gap-1 text-[var(--text)]">
                          <Calendar className="w-3.5 h-3.5 text-[var(--accent)]" />
                          <span>{dateStr} в {timeStr}</span>
                        </div>
                      </div>

                      {/* Studio cancellation reason */}
                      {appt.cancellation_reason && (
                        <p className="text-[11px] text-rose-400 mt-2 glass px-3 py-1 rounded-full border border-rose-500/30 max-w-fit">
                          {t.cancellationReasonLabel} {appt.cancelled_by === 'SYSTEM' ? t.depositCancelledReason : appt.cancellation_reason}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right block: Pricing & Actions */}
                  <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end justify-between gap-4 pt-4 md:pt-0 border-t md:border-t-0 border-[var(--glass-edge-bottom)]">
                    <div className="text-left md:text-right">
                      <span className="text-[10px] text-[var(--text-muted)] uppercase block font-semibold">{t.priceCostLabel}</span>
                      <span className="text-base font-bold text-[var(--accent-hi)] tabular-nums">
                        {formatPrice(appt.price)} {t.currency}
                      </span>
                    </div>

                    {/* Actions for upcoming appointments */}
                    {(appt.status === 'new' || appt.status === 'confirmed') && (
                      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                        <button
                          onClick={() => {
                            setReschedulingAppt(appt);
                            setNewDate(dateStr);
                            setNewSlot('');
                          }}
                          className="flex-1 sm:flex-none px-4 py-2 rounded-full glass hover:border-[var(--glass-edge-top)] text-[var(--text)] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                          <span>{t.rescheduleBtn}</span>
                        </button>

                        <button
                          onClick={() => setCancellingAppt(appt)}
                          className="flex-1 sm:flex-none px-4 py-2 rounded-full glass hover:border-rose-500/50 text-rose-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{t.cancelBtn}</span>
                        </button>
                      </div>
                    )}

                    {/* Action for completed: Leave review & Book again */}
                    {appt.status === 'completed' && (
                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <button
                          onClick={() => openBookingModal(srv, mst)}
                          className="px-4 py-2 rounded-full glass hover:neon text-[var(--text)] hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-[var(--accent)]" />
                          <span>{t.bookAgainBtn}</span>
                        </button>

                        {photoApptIds.has(appt.id) && (
                          <button
                            onClick={() => handleOpenVisitPhotos(appt.id)}
                            className="px-3.5 py-2 rounded-full glass text-[var(--accent-hi)] hover:text-[var(--text)] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <ImageIcon className="w-3.5 h-3.5" />
                            <span>{t.visitPhotosBtn}</span>
                          </button>
                        )}

                        <button
                          onClick={() => {
                            setReviewAppt(appt);
                            setReviewRating(5);
                            setReviewComment('');
                            setActionError(null);
                          }}
                          className="px-3.5 py-2 rounded-full glass hover:neon text-amber-400 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>Отзыв</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Deposit Pending Alert Banner */}
                {isPendingDeposit && appt.deposit_amount && (
                  <div className="p-4 rounded-2xl glass border border-rose-500/50 bg-rose-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-rose-300 mt-2">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <p className="font-bold text-rose-200">
                          {t.depositPendingTitle(
                            `${formatPrice(appt.deposit_amount)} ${t.currency}`,
                            appt.deposit_due_at ? new Date(appt.deposit_due_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tashkent' }) : '',
                            appt.deposit_due_at ? new Date(appt.deposit_due_at).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', timeZone: 'Asia/Tashkent' }) : ''
                          )}
                        </p>
                        <p className="text-[11px] text-rose-300/90 leading-relaxed font-normal">
                          {t.depositPendingSubtitle}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={handleOpenContactAdmin}
                      className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-semibold text-xs shrink-0 flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{t.contactAdminBtn}</span>
                    </button>
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

      {/* Reschedule Modal */}
      {reschedulingAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--overlay)] backdrop-blur-sm">
          <div className="w-full max-w-md glass rounded-3xl p-6 relative border border-[var(--glass-edge-top)] space-y-4">
            <h3 className="font-serif text-2xl font-medium text-[var(--text)]">
              {t.rescheduleTitle}
            </h3>
            <p className="text-xs text-[var(--text-2)] font-normal">
              Выберите новую дату и время для переноса записи
            </p>

            {actionError && (
              <p className="text-xs text-rose-400 p-3 rounded-2xl glass border border-rose-500/50">
                {actionError}
              </p>
            )}

            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                Новая дата
              </label>
              <input
                type="date"
                value={newDate}
                onChange={(e) => {
                  setNewDate(e.target.value);
                  setNewSlot('');
                }}
                className="w-full glass rounded-2xl py-3 px-4 text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                Доступное время
              </label>
              {loadingSlots ? (
                <p className="text-xs text-[var(--accent)] animate-pulse">{t.loadingSlotsText}</p>
              ) : availableSlots.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] italic">{t.noSlotsForDate}</p>
              ) : (
                <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot.time}
                      disabled={!slot.available}
                      onClick={() => setNewSlot(slot.time)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        !slot.available
                          ? 'opacity-30 cursor-not-allowed border-transparent glass'
                          : newSlot === slot.time
                          ? 'neon text-white'
                          : 'glass border-[var(--glass-edge-top)] text-[var(--text)] hover:border-[var(--accent)]'
                      }`}
                    >
                      {slot.formattedDisplay}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setReschedulingAppt(null)}
                className="px-4 py-2 rounded-2xl glass text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
              >
                {t.confirmCancel}
              </button>
              <button
                disabled={!newSlot || isRescheduling}
                onClick={handleConfirmReschedule}
                className="px-6 py-2 rounded-2xl neon text-white text-xs font-semibold shadow-md cursor-pointer transition-transform active:scale-95 disabled:opacity-50"
              >
                {isRescheduling ? t.loading : t.rescheduleBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {cancellingAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--overlay)] backdrop-blur-sm">
          <div className="w-full max-w-sm glass rounded-3xl p-6 relative border border-[var(--glass-edge-top)] space-y-4 text-center">
            <XCircle className="w-10 h-10 text-rose-400 mx-auto" />
            <h3 className="font-serif text-xl font-medium text-[var(--text)]">
              {t.cancelTitle}
            </h3>
            <p className="text-xs text-[var(--text-2)] font-normal leading-relaxed">
              Вы уверены, что хотите отменить запись на {cancellingAppt.appointment_date} в {cancellingAppt.start_time}?
            </p>

            {actionError && (
              <p className="text-xs text-rose-400 p-2.5 rounded-xl glass border border-rose-500/50">
                {actionError}
              </p>
            )}

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setCancellingAppt(null)}
                className="flex-1 py-2.5 rounded-2xl glass text-xs font-semibold text-[var(--text)] hover:text-[var(--text)] cursor-pointer"
              >
                Нет, оставить
              </button>
              <button
                disabled={isCancelling}
                onClick={handleConfirmCancel}
                className="flex-1 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold cursor-pointer transition-colors shadow-md disabled:opacity-50"
              >
                {isCancelling ? t.loading : t.cancelBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Leave Review Modal */}
      {reviewAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--overlay)] backdrop-blur-sm">
          <div className="w-full max-w-md glass rounded-3xl p-6 relative border border-[var(--glass-edge-top)] space-y-4">
            <h3 className="font-serif text-2xl font-medium text-[var(--text)]">
              Ваш отзыв о визите
            </h3>

            {actionError && (
              <p className="text-xs text-rose-400 p-3 rounded-2xl glass border border-rose-500/50">
                {actionError}
              </p>
            )}

            {reviewSuccess ? (
              <div className="space-y-3">
                <p className="text-xs text-emerald-300 p-4 rounded-2xl glass border border-emerald-500/50 font-medium text-center">
                  Спасибо за ваш отзыв!
                </p>
                {mapReviewLinks.length > 0 && (
                  <>
                    <p className="text-xs text-[var(--text-muted)] text-center">
                      Нам очень поможет, если вы оставите такой же отзыв на картах — так нас легче найти 💜
                    </p>
                    <div className="flex flex-col gap-2">
                      {mapReviewLinks.map((l) => (
                        <a
                          key={l.url}
                          href={l.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2.5 rounded-2xl neon text-white text-xs font-semibold text-center"
                        >
                          Отзыв на {l.label}
                        </a>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setReviewSuccess(false);
                          setReviewAppt(null);
                          setReviewComment('');
                          setMapReviewLinks([]);
                        }}
                        className="w-full py-2 rounded-2xl glass text-xs text-[var(--text-muted)] cursor-pointer"
                      >
                        Закрыть
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                    Оценка
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        type="button"
                        key={s}
                        onClick={() => setReviewRating(s)}
                        className="p-1 cursor-pointer focus:outline-none"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            s <= reviewRating
                              ? 'fill-amber-400 text-amber-400 scale-110 drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]'
                              : 'text-[var(--text-muted)]/30'
                          } transition-all`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                    Комментарий
                  </label>
                  <textarea
                    rows={3}
                    required
                    minLength={3}
                    maxLength={1000}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Напишите впечатление от качества и атмосферы..."
                    className="w-full glass rounded-2xl p-3 text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setReviewAppt(null)}
                    className="px-4 py-2 rounded-2xl glass text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                  >
                    {t.confirmCancel}
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingReview || reviewComment.trim().length < 3}
                    className="px-6 py-2 rounded-2xl neon text-white text-xs font-semibold shadow-md cursor-pointer transition-transform active:scale-95 disabled:opacity-50"
                  >
                    {isSubmittingReview ? t.loading : 'Отправить'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Visit Photos Modal ("Фото до / после") */}
      {photosModalApptId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--overlay)] backdrop-blur-sm">
          <div className="w-full max-w-lg glass rounded-3xl p-6 relative border border-[var(--glass-edge-top)] space-y-4">
            <button
              onClick={() => setPhotosModalApptId(null)}
              className="absolute top-4 right-4 p-2 rounded-full glass hover:bg-[var(--almond)] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <ImageIcon className="w-5 h-5 text-[var(--accent)]" />
              <h3 className="font-serif text-xl sm:text-2xl font-medium text-[var(--text)]">
                {t.visitPhotosModalTitle}
              </h3>
            </div>

            {/* Tabs for Before / After */}
            <div className="flex items-center gap-2 p-1 glass rounded-full max-w-xs">
              <button
                onClick={() => setActiveTabKind('BEFORE')}
                className={`flex-1 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeTabKind === 'BEFORE'
                    ? 'neon text-white shadow-md'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {t.beforePhotosLabel}
              </button>

              <button
                onClick={() => setActiveTabKind('AFTER')}
                className={`flex-1 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeTabKind === 'AFTER'
                    ? 'neon text-white shadow-md'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {t.afterPhotosLabel}
              </button>
            </div>

            {loadingPhotos ? (
              <div className="h-48 rounded-2xl glass animate-pulse flex items-center justify-center text-xs text-[var(--accent)]">
                Загрузка фотографий...
              </div>
            ) : (
              (() => {
                const photosByKind = photosModalPhotos.filter((p) => p.kind === activeTabKind);
                if (photosByKind.length === 0) {
                  return (
                    <div className="py-12 text-center text-xs text-[var(--text-muted)] italic">
                      {t.noPhotosLabel}
                    </div>
                  );
                }
                return (
                  <div className="grid grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                    {photosByKind.map((photo) => (
                      <div key={photo.id} className="aspect-square rounded-2xl overflow-hidden glass border border-white/10">
                        <img
                          src={photo.signed_url || photo.image_path}
                          alt="Visit photo"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                );
              })()
            )}
          </div>
        </div>
      )}

    </div>
  );
};
