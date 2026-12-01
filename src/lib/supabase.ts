import { createClient } from '@supabase/supabase-js';
import {
  Service,
  Master,
  MasterService,
  Client,
  Appointment,
  Conversation,
  ChatMessage,
  InspirationItem,
  Review,
  PublicSettings,
  TimeSlot,
  HomeBanner,
  NewsItem,
  Article,
  HolidayTheme,
  ServiceAddon,
  AddonChoice,
  ReferralData,
  GiftCertificate,
  Package,
  ClientPackage,
  AppointmentPhoto,
  ReviewPhoto,
  PricePreviewResult,
  LoyaltyData,
  WaitlistRequest,
} from '../types/database';
import { parseSupabaseError } from './errorUtils';
import { VOICE_MIME, voiceMessageText } from './voice';
import { tashkentNow, tashkentDateAt } from './tashkentTime';
import { Language } from './i18n';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://ueilwjmurinwivsoorju.supabase.co';
// Публичный (anon) ключ проекта предназначен для браузера: доступ к данным ограничен правилами RLS.
// Его можно переопределить через VITE_SUPABASE_ANON_KEY в .env.
const PUBLIC_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVlaWx3am11cmlud2l2c29vcmp1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTA0NzcyMTQsImV4cCI6MjEwNjA1MzIxNH0.Mmcac_-l3kiyX5bcuZxtNIFuwjVW1ZfFgQHYSHsMi24';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || PUBLIC_ANON_KEY;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/**
 * Откуда пришёл клиент: ?src=instagram в ссылке запоминается на 30 дней и уходит с каждым запросом
 * (заголовок x-booking-source) — сервер пишет его в новую запись и нового клиента (отчёт «Источники»).
 * Без метки — 'site'; внутри Telegram (Mini App) — 'telegram'.
 */
function bookingSource(): string {
  const KEY = 'nailartistry_src';
  const clean = (v: string | null) => (v || '').trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 32);
  try {
    const fromUrl = clean(new URLSearchParams(window.location.search).get('src'));
    if (fromUrl) {
      localStorage.setItem(KEY, JSON.stringify({ v: fromUrl, until: Date.now() + 30 * 86_400_000 }));
      return fromUrl;
    }
    // Открыто из бота салона — это Telegram, даже если раньше клиент приходил по другой метке
    if ((window as any).Telegram?.WebApp?.initData) return 'telegram';
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && saved.until > Date.now() && clean(saved.v)) return clean(saved.v);
  } catch {
    /* приватный режим и т.п. */
  }
  return 'site';
}

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY || 'dummy_anon_key_for_unconfigured_banner',
  {
    global: {
      headers: { 'x-booking-source': bookingSource() },
    },
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
  }
);

/**
 * Helper to unwrap RPC responses that may return either an object or a single-item array.
 */
function extractRpcRow<T>(data: any): T | null {
  if (!data) return null;
  if (Array.isArray(data)) {
    return data.length > 0 ? (data[0] as T) : null;
  }
  return data as T;
}

// ==============================================================================
// 1. PUBLIC SETTINGS
// ==============================================================================

export async function fetchPublicSettings(): Promise<PublicSettings | null> {
  if (!isSupabaseConfigured) return null;
  try {
    const { data, error } = await supabase
      .from('public_settings')
      .select('key, value');

    if (error || !data) {
      return null;
    }

    const settings: PublicSettings = {};
    for (const item of data) {
      if (item.key && item.value) {
        (settings as any)[item.key] = item.value;
      }
    }
    return settings;
  } catch {
    return null;
  }
}

// ==============================================================================
// 2. SERVICES & MASTERS
// ==============================================================================

export async function fetchActiveServices(): Promise<Service[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true });

    if (error || !data) {
      return [];
    }

    return data.map((row: any) => ({
      id: row.id,
      name: row.name,
      name_uz: row.name_uz || null,
      name_en: row.name_en || null,
      description: row.description || '',
      description_uz: row.description_uz || null,
      description_en: row.description_en || null,
      duration_minutes: row.duration || 60,
      price: Number(row.price) || 0,
      category: row.category || 'manicure',
      image_url: row.image_url || '',
      is_active: row.is_active,
      sort_order: row.sort_order,
      created_at: row.created_at,
    }));
  } catch {
    return [];
  }
}

/**
 * Converts AddonChoice[] to RPC p_addons param [{ addon_id, qty }] only for qty > 0.
 */
export function toAddonsParam(list?: AddonChoice[] | null): Array<{ addon_id: string; qty: number }> | undefined {
  if (!list || list.length === 0) return undefined;
  const filtered = list
    .filter((item) => item && item.addonId && item.qty > 0)
    .map((item) => ({ addon_id: item.addonId, qty: item.qty }));
  return filtered.length > 0 ? filtered : undefined;
}

/**
 * Returns localized name, description, and unit_label with fallback to Russian.
 */
export function getAddonLocalized(addon: ServiceAddon, lang: Language) {
  const name = (lang === 'uz' && addon.name_uz?.trim())
    ? addon.name_uz
    : (lang === 'en' && addon.name_en?.trim())
    ? addon.name_en
    : addon.name;

  const description = (lang === 'uz' && addon.description_uz?.trim())
    ? addon.description_uz
    : (lang === 'en' && addon.description_en?.trim())
    ? addon.description_en
    : (addon.description || '');

  const unit_label = (lang === 'uz' && addon.unit_label_uz?.trim())
    ? addon.unit_label_uz
    : (lang === 'en' && addon.unit_label_en?.trim())
    ? addon.unit_label_en
    : (addon.unit_label || '');

  return { name, description, unit_label };
}

/**
 * Fetches all active addons and their relations to services,
 * grouped by service_id, ordered by sort_order, then name.
 * Returns {} on error or older backend.
 */
export async function fetchAddonsByService(): Promise<Record<string, ServiceAddon[]>> {
  if (!isSupabaseConfigured) return {};
  try {
    const [addonsRes, linksRes] = await Promise.all([
      supabase
        .from('service_addons')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true }),
      supabase
        .from('service_addon_links')
        .select('service_id, addon_id'),
    ]);

    if (addonsRes.error || !addonsRes.data || linksRes.error || !linksRes.data) {
      return {};
    }

    const addonMap = new Map<string, ServiceAddon>();
    for (const row of addonsRes.data) {
      addonMap.set(row.id, {
        id: row.id,
        name: row.name,
        name_uz: row.name_uz || null,
        name_en: row.name_en || null,
        description: row.description || null,
        description_uz: row.description_uz || null,
        description_en: row.description_en || null,
        price: Number(row.price) || 0,
        duration_minutes: Number(row.duration_minutes) || 0,
        per_unit: Boolean(row.per_unit),
        max_qty: Number(row.max_qty) || 1,
        unit_label: row.unit_label || null,
        unit_label_uz: row.unit_label_uz || null,
        unit_label_en: row.unit_label_en || null,
        is_active: Boolean(row.is_active),
        sort_order: Number(row.sort_order) || 0,
      });
    }

    const result: Record<string, ServiceAddon[]> = {};
    for (const link of linksRes.data) {
      const addon = addonMap.get(link.addon_id);
      if (addon && addon.is_active) {
        if (!result[link.service_id]) {
          result[link.service_id] = [];
        }
        result[link.service_id].push(addon);
      }
    }

    for (const serviceId of Object.keys(result)) {
      result[serviceId].sort((a, b) => {
        if (a.sort_order !== b.sort_order) {
          return a.sort_order - b.sort_order;
        }
        return a.name.localeCompare(b.name);
      });
    }

    return result;
  } catch {
    return {};
  }
}

export async function fetchActiveMasters(): Promise<Master[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const { data, error } = await supabase
      .from('masters')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error || !data) {
      return [];
    }

    return data.map((row: any) => ({
      id: row.id,
      name: row.name,
      specialization: row.title || 'Мастер ногтевого сервиса',
      title_uz: row.title_uz || null,
      title_en: row.title_en || null,
      experience_years: Number(row.experience_years) || 1,
      rating: Number(row.rating) || 5.0,
      reviews_count: Number(row.review_count) || 0,
      photo_url: row.photo_url || '',
      is_active: row.is_active,
      bio: row.bio || '',
      bio_uz: row.bio_uz || null,
      bio_en: row.bio_en || null,
      sort_order: row.sort_order,
      created_at: row.created_at,
    }));
  } catch {
    return [];
  }
}

export async function fetchMasterServices(): Promise<MasterService[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const { data, error } = await supabase
      .from('master_services')
      .select('master_id, service_id, is_active')
      .eq('is_active', true);

    if (error || !data) return [];
    return data as MasterService[];
  } catch {
    return [];
  }
}

/**
 * Filter masters who can perform the specified service:
 * - A master with NO links in master_services performs ALL services.
 * - Otherwise, they must have a link with service_id and is_active = true.
 */
export function filterMastersForService(
  masters: Master[],
  masterServices: MasterService[],
  serviceId: string
): Master[] {
  if (!serviceId) return masters;

  const masterHasAnyLinks = new Set<string>();
  const masterQualifiedLinks = new Set<string>();

  for (const ms of masterServices) {
    masterHasAnyLinks.add(ms.master_id);
    if (ms.service_id === serviceId && ms.is_active) {
      masterQualifiedLinks.add(ms.master_id);
    }
  }

  return masters.filter((m) => {
    // If master has no links at all, they perform all services
    if (!masterHasAnyLinks.has(m.id)) {
      return true;
    }
    // If master has links, they must be linked to this service
    return masterQualifiedLinks.has(m.id);
  });
}

// ==============================================================================
// 3. CLIENT PROFILE & AUTH
// ==============================================================================

export async function fetchMyClientProfile(): Promise<Client | null> {
  if (!isSupabaseConfigured) return null;
  try {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user?.id) return null;

    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('auth_user_id', userData.user.id)
      .maybeSingle();

    if (error || !data) return null;
    return data as Client;
  } catch {
    return null;
  }
}

/**
 * Вход через Telegram (Mini App): сервер проверяет подпись Telegram и выдаёт одноразовый токен сессии.
 * need_contact — Telegram-аккаунт ещё не связан, нужен номер (WebApp.requestContact).
 */
export async function telegramLogin(initData: string, contact?: string): Promise<{
  ok?: boolean;
  needContact?: boolean;
  error?: string;
}> {
  try {
    const { data, error } = await supabase.functions.invoke('telegram-login', {
      body: { init_data: initData, contact: contact ?? undefined },
    });
    if (error) return { error: 'TELEGRAM_LOGIN_FAILED' };
    if (data?.need_contact) return { needContact: true };
    if (!data?.token_hash) return { error: data?.error || 'TELEGRAM_LOGIN_FAILED' };
    const { error: otpErr } = await supabase.auth.verifyOtp({ token_hash: data.token_hash, type: 'magiclink' });
    if (otpErr) return { error: otpErr.message };
    return { ok: true };
  } catch {
    return { error: 'TELEGRAM_LOGIN_FAILED' };
  }
}

export async function registerOrLinkClient(params: {
  phone: string;
  firstName: string;
  lastName?: string | null;
}): Promise<{ success: boolean; client?: Client; error?: string }> {
  if (!isSupabaseConfigured) {
    return { success: false, error: 'Сайт не подключён к серверу' };
  }
  try {
    const { data, error } = await supabase.rpc('register_or_link_client', {
      p_phone: params.phone,
      p_first_name: params.firstName.trim(),
      p_last_name: params.lastName ? params.lastName.trim() : null,
    });

    if (error) {
      return { success: false, error: parseSupabaseError(error) };
    }

    const client = extractRpcRow<Client>(data);
    return { success: true, client: client || undefined };
  } catch (err: any) {
    return { success: false, error: parseSupabaseError(err) };
  }
}

export async function updateMyClientProfile(params: {
  firstName: string;
  lastName?: string | null;
  birthDate?: string | null;
  telegramId?: string | null;
}): Promise<{ success: boolean; client?: Client; error?: string }> {
  if (!isSupabaseConfigured) {
    return { success: false, error: 'Сайт не подключён к серверу' };
  }
  try {
    const { data, error } = await supabase.rpc('update_my_client_profile', {
      p_first_name: params.firstName.trim(),
      p_last_name: params.lastName ? params.lastName.trim() : null,
      p_birth_date: params.birthDate || null,
      p_telegram_id: params.telegramId ? params.telegramId.trim().replace(/^@/, '') : null,
    });

    if (error) {
      return { success: false, error: parseSupabaseError(error) };
    }

    const client = extractRpcRow<Client>(data);
    return { success: true, client: client || undefined };
  } catch (err: any) {
    return { success: false, error: parseSupabaseError(err) };
  }
}

// ==============================================================================
// 4. FREE SLOTS & APPOINTMENTS
// ==============================================================================

/**
 * Loads available slots for a master and service on a date.
 * Server RPC get_available_master_slots returns ONLY available start times.
 * Past slots for today are filtered out.
 */
export async function getAvailableMasterSlots(
  masterId: string,
  serviceId: string,
  appointmentDate: string,
  excludeAppointmentId?: string,
  addons?: AddonChoice[],
  extraMinutes?: number
): Promise<{ slots: TimeSlot[]; error?: string }> {
  if (!isSupabaseConfigured) {
    return { slots: [], error: 'Сайт не подключён к серверу' };
  }
  try {
    const rpcParams: Record<string, any> = {
      p_master_id: masterId,
      p_service_id: serviceId,
      p_appointment_date: appointmentDate,
      p_step_minutes: 30,
      p_exclude_appointment_id: excludeAppointmentId || null,
    };

    const addonsParam = toAddonsParam(addons);
    if (addonsParam && addonsParam.length > 0) {
      rpcParams.p_addons = addonsParam;
    }

    if (extraMinutes && extraMinutes > 0) {
      rpcParams.p_extra_minutes = extraMinutes;
    }

    const { data, error } = await supabase.rpc('get_available_master_slots', rpcParams);

    if (error) {
      return { slots: [], error: parseSupabaseError(error) };
    }

    if (!Array.isArray(data)) {
      return { slots: [] };
    }

    // Filter out past time if date is today (Asia/Tashkent time)
    const { date: todayStr, time: currentHHMM } = tashkentNow();
    const isToday = appointmentDate === todayStr;

    const slots: TimeSlot[] = [];
    for (const item of data) {
      const rawStart = item.slot_start || item.start_time;
      if (!rawStart) continue;
      const timeHHMM = rawStart.slice(0, 5); // "HH:MM:SS" -> "HH:MM"

      if (isToday && timeHHMM <= currentHHMM) {
        continue; // Hide past slots
      }

      slots.push({
        time: timeHHMM,
        available: true,
        formattedDisplay: timeHHMM,
      });
    }

    return { slots };
  } catch (err: any) {
    return { slots: [], error: parseSupabaseError(err) };
  }
}

/**
 * Loads available slots for "Any Master":
 * Calls get_available_master_slots for all qualified masters,
 * merges unique times, and sorts ascending.
 */
export async function getAvailableSlotsForAnyMaster(
  qualifiedMasters: Master[],
  serviceId: string,
  appointmentDate: string,
  addons?: AddonChoice[],
  extraMinutes?: number
): Promise<{ slots: TimeSlot[]; masterAvailabilityMap: Map<string, Set<string>>; error?: string }> {
  const masterAvailabilityMap = new Map<string, Set<string>>();
  if (qualifiedMasters.length === 0) {
    return { slots: [], masterAvailabilityMap, error: 'Нет доступных мастеров для этой услуги' };
  }

  const allTimes = new Set<string>();

  for (const master of qualifiedMasters) {
    const res = await getAvailableMasterSlots(master.id, serviceId, appointmentDate, undefined, addons, extraMinutes);
    if (!res.error && res.slots.length > 0) {
      const availableSet = new Set<string>();
      for (const slot of res.slots) {
        allTimes.add(slot.time);
        availableSet.add(slot.time);
      }
      masterAvailabilityMap.set(master.id, availableSet);
    }
  }

  const sortedTimes = Array.from(allTimes).sort();
  const slots: TimeSlot[] = sortedTimes.map((time) => ({
    time,
    available: true,
    formattedDisplay: time,
  }));

  return { slots, masterAvailabilityMap };
}

/**
 * Creates an appointment with a master.
 */
export async function createMyAppointment(params: {
  serviceId: string;
  masterId: string;
  appointmentDate: string; // YYYY-MM-DD
  startTime: string; // HH:MM or HH:MM:SS
  comment?: string;
  referenceLinks?: Array<{ title: string; url: string }>;
  promoCode?: string | null;
  addons?: AddonChoice[];
  packageId?: string | null;
  giftCode?: string | null;
}): Promise<{ success: boolean; appointment?: Appointment; error?: string; errorCode?: string; deposit_status?: string }> {
  if (!isSupabaseConfigured) {
    return { success: false, error: 'Сайт не подключён к серверу' };
  }
  try {
    let finalComment = (params.comment || '').trim();
    if (params.referenceLinks && params.referenceLinks.length > 0) {
      const refStr = params.referenceLinks.map((r) => `${r.title} ${r.url}`).join('; ');
      finalComment = finalComment ? `${finalComment}\nРеференсы: ${refStr}` : `Референсы: ${refStr}`;
    }

    const timeWithSeconds = params.startTime.length === 5 ? `${params.startTime}:00` : params.startTime;
    const formattedPromo = params.promoCode?.trim() ? params.promoCode.trim().toUpperCase() : null;

    const rpcParams: Record<string, any> = {
      p_service_id: params.serviceId,
      p_master_id: params.masterId,
      p_appointment_date: params.appointmentDate,
      p_start_time: timeWithSeconds,
      p_comment: finalComment || null,
      p_promo_code: formattedPromo,
    };

    if (params.packageId) {
      rpcParams.p_package_id = params.packageId;
    }
    if (params.giftCode?.trim()) {
      rpcParams.p_gift_code = params.giftCode.trim().toUpperCase();
    }

    const addonsParam = toAddonsParam(params.addons);
    if (addonsParam && addonsParam.length > 0) {
      rpcParams.p_addons = addonsParam;
    }

    const { data, error } = await supabase.rpc('create_my_appointment_with_master', rpcParams);

    if (error) {
      const rawMsg = typeof error === 'string' ? error : `${error.message || ''} ${error.details || ''} ${error.hint || ''}`;
      return { success: false, error: parseSupabaseError(error), errorCode: rawMsg };
    }

    const appt = extractRpcRow<any>(data);
    if (!appt) {
      return { success: true };
    }

    return {
      success: true,
      deposit_status: appt.deposit_status || undefined,
      appointment: {
        id: appt.id,
        client_id: appt.client_id,
        service_id: appt.service_id,
        master_id: appt.master_id,
        service_name: appt.service_name,
        master_name: appt.master_name,
        client_name: appt.client_name,
        client_phone: appt.client_phone,
        price: Number(appt.price) || 0,
        appointment_date: appt.appointment_date,
        start_time: (appt.start_time || '').slice(0, 5),
        end_time: appt.end_time ? appt.end_time.slice(0, 5) : undefined,
        status: (appt.status || 'NEW').toLowerCase() as any,
        comment: appt.comment,
        cancellation_reason: appt.cancellation_reason,
        created_at: appt.created_at,
        addons_price: appt.addons_price !== undefined ? Number(appt.addons_price) : undefined,
        addons_minutes: appt.addons_minutes !== undefined ? Number(appt.addons_minutes) : undefined,
        deposit_amount: appt.deposit_amount !== undefined ? Number(appt.deposit_amount) : undefined,
        deposit_status: appt.deposit_status || undefined,
        deposit_due_at: appt.deposit_due_at || null,
        gift_amount: appt.gift_amount !== undefined ? Number(appt.gift_amount) : undefined,
        package_covered: appt.package_covered !== undefined ? Number(appt.package_covered) : undefined,
      },
    };
  } catch (err: any) {
    const rawMsg = typeof err === 'string' ? err : `${err?.message || ''}`;
    return { success: false, error: parseSupabaseError(err), errorCode: rawMsg };
  }
}

/**
 * Fetches appointments for current client (RLS enforces client ownership).
 * Reads appointment_addons(name, quantity) with fallback to select('*').
 */
export async function fetchMyAppointments(): Promise<Appointment[]> {
  if (!isSupabaseConfigured) return [];
  try {
    let rawData: any[] = [];
    const { data, error } = await supabase
      .from('appointments')
      .select('*, appointment_addons(name, quantity)')
      .order('appointment_date', { ascending: false })
      .order('start_time', { ascending: false });

    if (error) {
      // Fallback for older database
      const fallback = await supabase
        .from('appointments')
        .select('*')
        .order('appointment_date', { ascending: false })
        .order('start_time', { ascending: false });
      if (fallback.error || !fallback.data) {
        return [];
      }
      rawData = fallback.data;
    } else if (data) {
      rawData = data;
    }

    return rawData.map((row: any) => ({
      id: row.id,
      client_id: row.client_id,
      service_id: row.service_id,
      master_id: row.master_id,
      service_name: row.service_name,
      master_name: row.master_name,
      client_name: row.client_name,
      client_phone: row.client_phone,
      price: Number(row.price) || 0,
      appointment_date: row.appointment_date,
      start_time: (row.start_time || '').slice(0, 5),
      end_time: row.end_time ? row.end_time.slice(0, 5) : undefined,
      status: (row.status || 'NEW').toLowerCase() as any,
      comment: row.comment,
      cancellation_reason: row.cancellation_reason,
      created_at: row.created_at,
      addons_price: row.addons_price !== undefined ? Number(row.addons_price) : undefined,
      addons_minutes: row.addons_minutes !== undefined ? Number(row.addons_minutes) : undefined,
      deposit_amount: row.deposit_amount !== undefined ? Number(row.deposit_amount) : undefined,
      deposit_status: row.deposit_status || undefined,
      deposit_due_at: row.deposit_due_at || null,
      deposit_reason: row.deposit_reason || null,
      gift_amount: row.gift_amount !== undefined ? Number(row.gift_amount) : undefined,
      package_covered: row.package_covered !== undefined ? Number(row.package_covered) : undefined,
      no_show: Boolean(row.no_show),
      cancelled_by: row.cancelled_by || null,
      appointment_addons: Array.isArray(row.appointment_addons)
        ? row.appointment_addons.map((a: any) => ({
            name: a.name || '',
            quantity: Number(a.quantity) || 1,
          }))
        : undefined,
    }));
  } catch {
    return [];
  }
}

/**
 * Reschedules an appointment.
 * p_end_time = start_time + durationMinutes + (addonsMinutes || 0)
 */
export async function rescheduleMyAppointment(params: {
  appointmentId: string;
  appointmentDate: string;
  startTime: string; // HH:MM
  durationMinutes: number;
  addonsMinutes?: number;
}): Promise<{ success: boolean; appointment?: Appointment; error?: string }> {
  if (!isSupabaseConfigured) {
    return { success: false, error: 'Сайт не подключён к серверу' };
  }
  try {
    const [hh, mm] = params.startTime.split(':').map(Number);
    const startMinutes = hh * 60 + mm;
    const totalMinutes = params.durationMinutes + (params.addonsMinutes || 0);
    const endMinutes = startMinutes + totalMinutes;
    const endH = Math.floor(endMinutes / 60) % 24;
    const endM = endMinutes % 60;
    const endTimeStr = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}:00`;
    const startTimeStr = `${params.startTime.slice(0, 5)}:00`;

    const { data, error } = await supabase.rpc('reschedule_my_appointment', {
      p_appointment_id: params.appointmentId,
      p_appointment_date: params.appointmentDate,
      p_start_time: startTimeStr,
      p_end_time: endTimeStr,
    });

    if (error) {
      return { success: false, error: parseSupabaseError(error) };
    }

    const appt = extractRpcRow<any>(data);
    return { success: true, appointment: appt || undefined };
  } catch (err: any) {
    return { success: false, error: parseSupabaseError(err) };
  }
}

/**
 * Cancels an appointment. Server does NOT accept reason parameter.
 */
export async function cancelMyAppointment(
  appointmentId: string
): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured) {
    return { success: false, error: 'Сайт не подключён к серверу' };
  }
  try {
    const { error } = await supabase.rpc('cancel_my_appointment', {
      p_appointment_id: appointmentId,
    });

    if (error) {
      return { success: false, error: parseSupabaseError(error) };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: parseSupabaseError(err) };
  }
}

// ==============================================================================
// 5. REVIEWS
// ==============================================================================

export async function fetchReviews(): Promise<Review[]> {
  if (!isSupabaseConfigured) return [];
  try {
    let rawData: any[] = [];
    const { data, error } = await supabase
      .from('reviews')
      .select('*, review_photos(id, image_path, sort_order)')
      .eq('is_published', true)
      .order('created_at', { ascending: false });

    if (error) {
      const fallback = await supabase
        .from('reviews')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });
      if (fallback.error || !fallback.data) return [];
      rawData = fallback.data;
    } else if (data) {
      rawData = data;
    }

    return rawData.map((row: any) => {
      let photos: ReviewPhoto[] = [];
      if (Array.isArray(row.review_photos)) {
        const sorted = [...row.review_photos].sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0));
        photos = sorted.map((p: any) => ({
          id: p.id,
          review_id: p.review_id || row.id,
          image_path: p.image_path,
          sort_order: p.sort_order || 0,
          public_url: supabase.storage.from('review-photos').getPublicUrl(p.image_path).data.publicUrl,
        }));
      }
      const { photos: rawPhotos, ...cleanRow } = row;
      return {
        ...cleanRow,
        review_photos: photos,
      };
    });
  } catch {
    return [];
  }
}

export async function uploadReviewPhoto(userId: string, blob: Blob): Promise<{ path?: string; error?: any }> {
  if (!isSupabaseConfigured) return { error: 'Not configured' };
  try {
    const filename = `${userId}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.jpg`;
    const { data, error } = await supabase.storage.from('review-photos').upload(filename, blob, {
      contentType: 'image/jpeg',
      upsert: false,
    });
    if (error) return { error };
    return { path: data.path };
  } catch (err: any) {
    return { error: err };
  }
}

export async function deleteReviewPhotos(paths: string[]): Promise<void> {
  if (!isSupabaseConfigured || paths.length === 0) return;
  try {
    await supabase.storage.from('review-photos').remove(paths);
  } catch {
    // ignore
  }
}

export async function submitMyReview(params: {
  rating: number;
  comment: string;
  masterId?: string | null;
  appointmentId?: string | null;
  photoPaths?: string[];
}): Promise<{ success: boolean; review?: Review; error?: string }> {
  if (!isSupabaseConfigured) {
    return { success: false, error: 'Сайт не подключён к серверу' };
  }
  const trimmed = params.comment.trim();
  if (trimmed.length < 3) {
    return { success: false, error: 'Отзыв слишком короткий (минимум 3 символа)' };
  }
  if (trimmed.length > 1000) {
    return { success: false, error: 'Отзыв слишком длинный (до 1000 символов)' };
  }

  try {
    const { data, error } = await supabase.rpc('submit_my_review', {
      p_rating: params.rating,
      p_comment: trimmed,
      p_master_id: params.masterId || null,
      p_appointment_id: params.appointmentId || null,
      p_photo_paths: params.photoPaths && params.photoPaths.length > 0 ? params.photoPaths : null,
    });

    if (error) {
      return { success: false, error: parseSupabaseError(error) };
    }

    const review = extractRpcRow<Review>(data);
    return { success: true, review: review || undefined };
  } catch (err: any) {
    return { success: false, error: parseSupabaseError(err) };
  }
}

// ==============================================================================
// 6. INSPIRATION ITEMS
// ==============================================================================

export async function fetchInspirationItems(): Promise<InspirationItem[]> {
  if (!isSupabaseConfigured) return [];
  try {
    let rawData: any[] | null = null;
    const { data, error } = await supabase
      .from('inspiration_items')
      .select('*, inspiration_photos(image_url, sort_order)')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error) {
      // Fallback for older server schemas without inspiration_photos relation
      const fallback = await supabase
        .from('inspiration_items')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });
      if (fallback.error || !fallback.data) return [];
      rawData = fallback.data;
    } else {
      rawData = data;
    }

    if (!rawData) return [];

    return rawData.map((item: any) => {
      let photos: string[] = [];
      if (Array.isArray(item.inspiration_photos)) {
        photos = [...item.inspiration_photos]
          .sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
          .map((p: any) => p?.image_url)
          .filter((url: any) => typeof url === 'string' && url.trim().length > 0);
      }
      if (photos.length === 0 && item.image_url) {
        photos = [item.image_url];
      }

      const { inspiration_photos, ...rest } = item;
      return {
        ...rest,
        photos,
      } as InspirationItem;
    });
  } catch {
    return [];
  }
}

// ==============================================================================
// 7. CHAT & CONVERSATIONS
// ==============================================================================

export async function getOrCreateMyConversation(): Promise<{
  conversation: Conversation | null;
  error?: string;
}> {
  if (!isSupabaseConfigured) {
    return { conversation: null, error: 'Сайт не подключён к серверу' };
  }
  try {
    const { data, error } = await supabase.rpc('get_or_create_my_conversation');
    if (error) {
      return { conversation: null, error: parseSupabaseError(error) };
    }

    const conv = extractRpcRow<Conversation>(data);
    return { conversation: conv };
  } catch (err: any) {
    return { conversation: null, error: parseSupabaseError(err) };
  }
}

export async function fetchChatMessages(conversationId: string): Promise<ChatMessage[]> {
  if (!isSupabaseConfigured || !conversationId) return [];
  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .is('deleted_at', null)
      .order('created_at', { ascending: true });

    if (error || !data) return [];

    // Resolve signed URLs for attachments in private chat-attachments bucket
    const messages = data as ChatMessage[];
    const attachmentPaths = messages
      .filter((m) => Boolean(m.attachment_url))
      .map((m) => m.attachment_url as string);

    if (attachmentPaths.length > 0) {
      const { data: signedData } = await supabase.storage
        .from('chat-attachments')
        .createSignedUrls(attachmentPaths, 3600);

      if (signedData) {
        const urlMap = new Map<string, string>();
        for (const item of signedData) {
          if (item.path && item.signedUrl) {
            urlMap.set(item.path, item.signedUrl);
          }
        }
        for (const m of messages) {
          if (m.attachment_url && urlMap.has(m.attachment_url)) {
            m.signed_attachment_url = urlMap.get(m.attachment_url);
          }
        }
      }
    }

    return messages;
  } catch {
    return [];
  }
}

export async function sendChatMessage(params: {
  conversationId: string;
  clientId: string;
  message?: string;
  file?: File;
}): Promise<{ success: boolean; message?: ChatMessage; error?: string }> {
  if (!isSupabaseConfigured) {
    return { success: false, error: 'Сайт не подключён к серверу' };
  }
  try {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user?.id) {
      return { success: false, error: 'Необходимо войти в аккаунт' };
    }

    let attachmentUrl: string | undefined = undefined;
    let attachmentType: string | undefined = undefined;

    // Upload attachment if present
    if (params.file) {
      const file = params.file;
      const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        return { success: false, error: 'Поддерживаются только изображения JPEG, PNG, WebP' };
      }
      if (file.size > 10 * 1024 * 1024) {
        return { success: false, error: 'Максимальный размер фото — 10 МБ' };
      }

      const cleanFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const storagePath = `${userData.user.id}/${crypto.randomUUID()}_${cleanFileName}`;

      const { error: uploadError } = await supabase.storage
        .from('chat-attachments')
        .upload(storagePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        return { success: false, error: parseSupabaseError(uploadError, 'Ошибка загрузки фото') };
      }

      attachmentUrl = storagePath;
      attachmentType = file.type;
    }

    const text = (params.message || '').trim();
    const finalMessage = text || (attachmentUrl ? '📷 Фото' : '');

    if (!finalMessage) {
      return { success: false, error: 'Сообщение не может быть пустым' };
    }

    const { data, error } = await supabase
      .from('chat_messages')
      .insert({
        conversation_id: params.conversationId,
        sender_type: 'CLIENT',
        sender_user_id: userData.user.id,
        sender_client_id: params.clientId,
        message: finalMessage,
        attachment_url: attachmentUrl || null,
        attachment_type: attachmentType || null,
      })
      .select()
      .single();

    if (error) {
      return { success: false, error: parseSupabaseError(error) };
    }

    return { success: true, message: data as ChatMessage };
  } catch (err: any) {
    return { success: false, error: parseSupabaseError(err) };
  }
}

/** Сколько ответов салона клиент ещё не прочитал (для значка «Чат» в меню). */
export async function fetchMyUnreadAdminCount(): Promise<number> {
  if (!isSupabaseConfigured) return 0;
  try {
    const { count, error } = await supabase
      .from('chat_messages')
      .select('id', { count: 'exact', head: true })
      .eq('sender_type', 'ADMIN')
      .eq('is_read', false)
      .is('deleted_at', null);
    return error ? 0 : count ?? 0;
  } catch {
    return 0;
  }
}

/** Голосовое: WAV в chat-attachments/<uid>/voice_<мс>_<uuid>.wav (своя папка — так требует политика бакета). */
export async function sendVoiceMessage(params: {
  conversationId: string;
  clientId: string;
  blob: Blob;
  durationMs: number;
}): Promise<{ success: boolean; message?: ChatMessage; error?: string }> {
  if (!isSupabaseConfigured) {
    return { success: false, error: 'Сайт не подключён к серверу' };
  }
  try {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user?.id) {
      return { success: false, error: 'Необходимо войти в аккаунт' };
    }
    const storagePath = `${userData.user.id}/voice_${params.durationMs}_${crypto.randomUUID()}.wav`;
    const { error: uploadError } = await supabase.storage
      .from('chat-attachments')
      .upload(storagePath, params.blob, { contentType: VOICE_MIME, upsert: false });
    if (uploadError) {
      return { success: false, error: parseSupabaseError(uploadError) };
    }

    const { data, error } = await supabase
      .from('chat_messages')
      .insert({
        conversation_id: params.conversationId,
        sender_type: 'CLIENT',
        sender_user_id: userData.user.id,
        sender_client_id: params.clientId,
        message: voiceMessageText(params.durationMs),
        attachment_url: storagePath,
        attachment_type: VOICE_MIME,
      })
      .select()
      .single();

    if (error) {
      await supabase.storage.from('chat-attachments').remove([storagePath]);
      return { success: false, error: parseSupabaseError(error) };
    }
    return { success: true, message: data as ChatMessage };
  } catch (err: any) {
    return { success: false, error: parseSupabaseError(err) };
  }
}

export async function markMyAdminMessagesRead(conversationId: string): Promise<void> {
  if (!isSupabaseConfigured || !conversationId) return;
  try {
    await supabase.rpc('mark_my_admin_messages_read', {
      p_conversation_id: conversationId,
    });
  } catch {
    // Non-blocking
  }
}

// ==============================================================================
// 8. HOME BANNERS & POSTS (JOURNAL & NEWS)
// ==============================================================================

export async function fetchHomeBanners(): Promise<HomeBanner[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const { data, error } = await supabase
      .from('home_banners')
      .select('*')
      .eq('is_active', true)
      .order('sort_order')
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return data.map((row: any) => ({
      id: row.id,
      imageUrl: row.image_url || '',
      title: row.title || null,
      title_uz: row.title_uz || null,
      title_en: row.title_en || null,
      subtitle: row.subtitle || null,
      subtitle_uz: row.subtitle_uz || null,
      subtitle_en: row.subtitle_en || null,
    }));
  } catch {
    return [];
  }
}

export async function fetchJournalArticles(): Promise<Article[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('kind', 'ARTICLE')
      .eq('is_published', true)
      .order('published_at', { ascending: false })
      .limit(30);

    if (error || !data) return [];

    return data.map((row: any) => {
      const content = row.content || '';
      const excerpt = (row.excerpt || '').trim();
      const summary = excerpt || (content.length > 160 ? content.slice(0, 160) + '…' : content);

      const content_uz = row.content_uz || null;
      const excerpt_uz = (row.excerpt_uz || '').trim() || null;
      const summary_uz = excerpt_uz || (content_uz && content_uz.length > 160 ? content_uz.slice(0, 160) + '…' : content_uz) || undefined;

      const content_en = row.content_en || null;
      const excerpt_en = (row.excerpt_en || '').trim() || null;
      const summary_en = excerpt_en || (content_en && content_en.length > 160 ? content_en.slice(0, 160) + '…' : content_en) || undefined;

      return {
        id: row.id,
        slug: row.id,
        title: row.title || '',
        title_uz: row.title_uz || undefined,
        title_en: row.title_en || undefined,
        summary,
        summary_uz,
        summary_en,
        excerpt: excerpt || null,
        excerpt_uz,
        excerpt_en,
        intro: excerpt,
        intro_uz: excerpt_uz || undefined,
        intro_en: excerpt_en || undefined,
        content,
        content_uz,
        content_en,
        image_url: row.image_url || '',
        category: row.category || 'all',
        category_uz: row.category_uz || null,
        category_en: row.category_en || null,
        category_label: row.category || 'Журнал',
        category_label_uz: row.category_uz || undefined,
        category_label_en: row.category_en || undefined,
        read_time_min: Number(row.read_time_minutes) || 3,
        published_at: row.published_at || row.created_at || new Date().toISOString(),
        author_name: 'NailArtistry',
        author_role: 'Студия',
        sections: [],
        dos: [],
        donts: [],
      };
    });
  } catch {
    return [];
  }
}

export async function fetchNews(): Promise<NewsItem[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('kind', 'NEWS')
      .eq('is_published', true)
      .order('published_at', { ascending: false })
      .limit(30);

    if (error || !data) return [];

    return data.map((row: any) => ({
      id: row.id,
      title: row.title || '',
      title_uz: row.title_uz || null,
      title_en: row.title_en || null,
      excerpt: row.excerpt || null,
      excerpt_uz: row.excerpt_uz || null,
      excerpt_en: row.excerpt_en || null,
      content: row.content || '',
      content_uz: row.content_uz || null,
      content_en: row.content_en || null,
      imageUrl: row.image_url || null,
      category: row.category || null,
      category_uz: row.category_uz || null,
      category_en: row.category_en || null,
      publishedAt: row.published_at || row.created_at || new Date().toISOString(),
    }));
  } catch {
    return [];
  }
}

/**
 * Fetches current active holiday theme (or null if none) via RPC.
 * If user is authenticated, the backend automatically takes their birthday into account.
 * For testing: if url has `?holiday_preview=YYYY-MM-DD`, calls rpc('get_active_holiday_theme', { p_date: '<date>' }).
 * Without this parameter, p_date is omitted.
 */
export async function fetchActiveHolidayTheme(): Promise<HolidayTheme | null> {
  if (!isSupabaseConfigured) return null;
  try {
    let previewDate: string | null = null;
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      previewDate = searchParams.get('holiday_preview');
    }

    const { data, error } = previewDate
      ? await supabase.rpc('get_active_holiday_theme', { p_date: previewDate })
      : await supabase.rpc('get_active_holiday_theme');

    if (error) {
      console.warn('get_active_holiday_theme RPC error:', error);
      return null;
    }
    if (!data) return null;
    
    // In case Supabase returned jsonb as parsed object or string
    const themeObj = typeof data === 'string' ? JSON.parse(data) : data;
    if (!themeObj || !themeObj.key) return null;
    return themeObj as HolidayTheme;
  } catch (err) {
    console.warn('Error fetching active holiday theme:', err);
    return null;
  }
}

/**
 * Calculates service price with holiday discount:
 * price - Math.round(price * discount_percent / 100)
 */
export function calculateHolidayPrice(price: number, discountPercent?: number | null): number {
  if (!discountPercent || discountPercent <= 0) return price;
  return price - Math.round((price * discountPercent) / 100);
}

// ==============================================================================
// 12. PRICE PREVIEW WITH SERVER DISCOUNTS
// ==============================================================================

export interface PricePreview {
  base_price: number;
  service_price?: number;
  addons_price?: number;
  addons_minutes?: number;
  discount_amount: number;
  final_price: number;
  discount_reason?: 'PROMO' | 'LOYALTY' | 'HOLIDAY' | 'REFERRAL' | string | null;
  promo_code?: string | null;
  promo_error?: string | null;
  visit_number?: number;
  loyalty_every?: number;
  loyalty_percent?: number;
  holiday_key?: string | null;
  holiday_percent?: number;
  holiday_discount?: number;
  referral_percent?: number;
  package_covered?: number;
  package_error?: string | null;
  gift_amount?: number;
  gift_balance?: number;
  gift_error?: string | null;
  to_pay?: number;
  deposit_amount?: number;
  deposit_reason?: 'STRIKES' | 'LONG' | 'SERVICE' | string | null;
  deposit_hold_hours?: number;
}

/**
 * Previews booking price from server:
 * Server sums holiday discount with promo, referral or loyalty visit discount,
 * handles package coverage, gift certificate deduction, deposit calculation,
 * and returns exact breakdown.
 */
export async function previewMyBookingPrice(
  serviceId: string,
  promoCode?: string | null,
  addons?: AddonChoice[],
  packageId?: string | null,
  giftCode?: string | null
): Promise<{ preview: PricePreview | null; error?: string }> {
  if (!isSupabaseConfigured) {
    return { preview: null, error: 'Сайт не подключён к серверу' };
  }
  try {
    const formattedCode = promoCode?.trim() ? promoCode.trim().toUpperCase() : null;
    const rpcParams: Record<string, any> = {
      p_service_id: serviceId,
      p_promo_code: formattedCode,
    };

    if (packageId) {
      rpcParams.p_package_id = packageId;
    }
    if (giftCode?.trim()) {
      rpcParams.p_gift_code = giftCode.trim().toUpperCase();
    }

    const addonsParam = toAddonsParam(addons);
    if (addonsParam && addonsParam.length > 0) {
      rpcParams.p_addons = addonsParam;
    }

    const { data, error } = await supabase.rpc('preview_my_booking_price', rpcParams);

    if (error) {
      return { preview: null, error: parseSupabaseError(error) };
    }

    if (!data) {
      return { preview: null };
    }

    const raw = typeof data === 'string' ? JSON.parse(data) : data;
    const preview: PricePreview = {
      base_price: Number(raw.base_price || 0),
      service_price: raw.service_price !== undefined ? Number(raw.service_price) : undefined,
      addons_price: raw.addons_price !== undefined ? Number(raw.addons_price) : undefined,
      addons_minutes: raw.addons_minutes !== undefined ? Number(raw.addons_minutes) : undefined,
      discount_amount: Number(raw.discount_amount || 0),
      final_price: Number(raw.final_price || 0),
      discount_reason: raw.discount_reason || null,
      promo_code: raw.promo_code || null,
      promo_error: raw.promo_error || null,
      visit_number: Number(raw.visit_number || 0),
      loyalty_every: Number(raw.loyalty_every || 0),
      loyalty_percent: Number(raw.loyalty_percent || 0),
      holiday_key: raw.holiday_key || null,
      holiday_percent: Number(raw.holiday_percent || 0),
      holiday_discount: Number(raw.holiday_discount || 0),
      referral_percent: raw.referral_percent !== undefined ? Number(raw.referral_percent) : undefined,
      package_covered: raw.package_covered !== undefined ? Number(raw.package_covered) : undefined,
      package_error: raw.package_error || null,
      gift_amount: raw.gift_amount !== undefined ? Number(raw.gift_amount) : undefined,
      gift_balance: raw.gift_balance !== undefined ? Number(raw.gift_balance) : undefined,
      gift_error: raw.gift_error || null,
      to_pay: raw.to_pay !== undefined ? Number(raw.to_pay) : undefined,
      deposit_amount: raw.deposit_amount !== undefined ? Number(raw.deposit_amount) : undefined,
      deposit_reason: raw.deposit_reason || null,
      deposit_hold_hours: raw.deposit_hold_hours !== undefined ? Number(raw.deposit_hold_hours) : undefined,
    };

    return { preview };
  } catch (err: any) {
    return { preview: null, error: parseSupabaseError(err) };
  }
}

// ==============================================================================
// 13. CLIENT PREFERENCES
// ==============================================================================

export async function setMyPreferences(params: {
  shape?: string | null;
  length?: string | null;
  colors?: string | null;
  allergies?: string | null;
  notes?: string | null;
}): Promise<{ success: boolean; client?: Client; error?: string }> {
  if (!isSupabaseConfigured) return { success: false, error: 'Сайт не подключён к серверу' };
  try {
    const { data, error } = await supabase.rpc('set_my_preferences', {
      p_shape: params.shape || null,
      p_length: params.length || null,
      p_colors: params.colors ? params.colors.trim() : null,
      p_allergies: params.allergies ? params.allergies.trim() : null,
      p_notes: params.notes ? params.notes.trim() : null,
    });

    if (error) return { success: false, error: parseSupabaseError(error) };
    const client = extractRpcRow<Client>(data);
    return { success: true, client: client || undefined };
  } catch (err: any) {
    return { success: false, error: parseSupabaseError(err) };
  }
}

// ==============================================================================
// 14. FAVORITE MASTER
// ==============================================================================

export async function setMyFavoriteMaster(masterId: string | null): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured) return { success: false, error: 'Сайт не подключён к серверу' };
  try {
    const { error } = await supabase.rpc('set_my_favorite_master', {
      p_master_id: masterId || null,
    });
    if (error) return { success: false, error: parseSupabaseError(error) };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: parseSupabaseError(err) };
  }
}

// ==============================================================================
// 15. REFERRAL PROGRAM
// ==============================================================================

export async function getMyReferral(): Promise<{ referral: ReferralData | null; error?: string }> {
  if (!isSupabaseConfigured) return { referral: null };
  try {
    const { data, error } = await supabase.rpc('get_my_referral');
    if (error) return { referral: null, error: parseSupabaseError(error) };
    const raw = extractRpcRow<ReferralData>(data) || (typeof data === 'object' ? data : null);
    if (!raw) return { referral: null };
    return {
      referral: {
        enabled: Boolean(raw.enabled),
        code: raw.code || null,
        new_percent: Number(raw.new_percent || 0),
        inviter_percent: Number(raw.inviter_percent || 0),
        referred_by_name: raw.referred_by_name || null,
        can_apply_code: Boolean(raw.can_apply_code),
        welcome_available: Boolean(raw.welcome_available),
        invited_count: Number(raw.invited_count || 0),
        invited_visited: Number(raw.invited_visited || 0),
        rewards_available: Number(raw.rewards_available || 0),
      },
    };
  } catch (err: any) {
    return { referral: null, error: parseSupabaseError(err) };
  }
}

export async function applyReferralCode(code: string): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured) return { success: false, error: 'Сайт не подключён к серверу' };
  try {
    const { error } = await supabase.rpc('apply_referral_code', {
      p_code: code.trim().toUpperCase(),
    });
    if (error) return { success: false, error: parseSupabaseError(error) };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: parseSupabaseError(err) };
  }
}

// ==============================================================================
// 16. GIFT CERTIFICATES
// ==============================================================================

export async function fetchMyGiftCertificates(myClientId: string): Promise<GiftCertificate[]> {
  if (!isSupabaseConfigured || !myClientId) return [];
  try {
    const { data, error } = await supabase
      .from('gift_certificates')
      .select('*')
      .eq('buyer_client_id', myClientId)
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    return data as GiftCertificate[];
  } catch {
    return [];
  }
}

export async function requestGiftCertificate(params: {
  amount: number;
  recipientName?: string | null;
  recipientPhone?: string | null;
  message?: string | null;
}): Promise<{ success: boolean; gift?: GiftCertificate; error?: string }> {
  if (!isSupabaseConfigured) return { success: false, error: 'Сайт не подключён к серверу' };
  try {
    const { data, error } = await supabase.rpc('request_gift_certificate', {
      p_amount: params.amount,
      p_recipient_name: params.recipientName ? params.recipientName.trim() : null,
      p_recipient_phone: params.recipientPhone ? params.recipientPhone.trim() : null,
      p_message: params.message ? params.message.trim() : null,
    });
    if (error) return { success: false, error: parseSupabaseError(error) };
    const gift = extractRpcRow<GiftCertificate>(data);
    return { success: true, gift: gift || undefined };
  } catch (err: any) {
    return { success: false, error: parseSupabaseError(err) };
  }
}

export async function cancelMyGiftRequest(id: string): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured) return { success: false, error: 'Сайт не подключён к серверу' };
  try {
    const { error } = await supabase.rpc('cancel_my_gift_request', { p_id: id });
    if (error) return { success: false, error: parseSupabaseError(error) };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: parseSupabaseError(err) };
  }
}

export async function checkGiftCertificate(code: string): Promise<{ balance: number; valid_until?: string | null; error?: string }> {
  if (!isSupabaseConfigured) return { balance: 0, error: 'Сайт не подключён к серверу' };
  try {
    const { data, error } = await supabase.rpc('check_gift_certificate', {
      p_code: code.trim().toUpperCase(),
    });
    if (error) return { balance: 0, error: parseSupabaseError(error) };
    const raw = extractRpcRow<any>(data) || (typeof data === 'object' ? data : null);
    if (!raw) return { balance: 0, error: 'Сертификат не найден' };
    return {
      balance: Number(raw.balance !== undefined ? raw.balance : raw.amount || 0),
      valid_until: raw.valid_until || null,
      error: raw.error || undefined,
    };
  } catch (err: any) {
    return { balance: 0, error: parseSupabaseError(err) };
  }
}

// ==============================================================================
// 17. PACKAGES & SUBSCRIPTIONS
// ==============================================================================

export async function fetchAvailablePackages(): Promise<Package[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const { data, error } = await supabase
      .from('packages')
      .select('*')
      .eq('is_active', true)
      .order('sort_order');
    if (error || !data) return [];
    return data as Package[];
  } catch {
    return [];
  }
}

export async function fetchMyPackages(myClientId: string): Promise<ClientPackage[]> {
  if (!isSupabaseConfigured || !myClientId) return [];
  try {
    const { data, error } = await supabase
      .from('client_packages')
      .select('*')
      .eq('client_id', myClientId)
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    return data as ClientPackage[];
  } catch {
    return [];
  }
}

export async function requestPackage(packageId: string): Promise<{ success: boolean; clientPackage?: ClientPackage; error?: string }> {
  if (!isSupabaseConfigured) return { success: false, error: 'Сайт не подключён к серверу' };
  try {
    const { data, error } = await supabase.rpc('request_package', { p_package_id: packageId });
    if (error) return { success: false, error: parseSupabaseError(error) };
    const cp = extractRpcRow<ClientPackage>(data);
    return { success: true, clientPackage: cp || undefined };
  } catch (err: any) {
    return { success: false, error: parseSupabaseError(err) };
  }
}

export async function cancelMyPackageRequest(id: string): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured) return { success: false, error: 'Сайт не подключён к серверу' };
  try {
    const { error } = await supabase.rpc('cancel_my_package_request', { p_id: id });
    if (error) return { success: false, error: parseSupabaseError(error) };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: parseSupabaseError(err) };
  }
}

// ==============================================================================
// 18. APPOINTMENT PHOTOS
// ==============================================================================

export async function fetchAppointmentPhotos(appointmentId: string): Promise<AppointmentPhoto[]> {
  if (!isSupabaseConfigured || !appointmentId) return [];
  try {
    const { data, error } = await supabase
      .from('appointment_photos')
      .select('*')
      .eq('appointment_id', appointmentId);
    if (error || !data) return [];

    const photosWithUrls = await Promise.all(
      (data as AppointmentPhoto[]).map(async (photo) => {
        try {
          const { data: signedData } = await supabase.storage
            .from('visit-photos')
            .createSignedUrl(photo.image_path, 3600);
          return {
            ...photo,
            signed_url: signedData?.signedUrl || photo.image_path,
          };
        } catch {
          return photo;
        }
      })
    );
    return photosWithUrls;
  } catch {
    return [];
  }
}

export async function fetchMyAppointmentPhotoIds(): Promise<Set<string>> {
  if (!isSupabaseConfigured) return new Set();
  try {
    const { data, error } = await supabase
      .from('appointment_photos')
      .select('appointment_id');
    if (error || !data) return new Set();
    const set = new Set<string>();
    data.forEach((row: any) => {
      if (row.appointment_id) set.add(row.appointment_id);
    });
    return set;
  } catch {
    return new Set();
  }
}

// ==============================================================================
// 19. REALTIME LOYALTY SUBSCRIPTION
// ==============================================================================

export function subscribeToLoyaltyChanges(onUpdate: () => void) {
  if (!isSupabaseConfigured) return () => {};
  const channel = supabase
    .channel('loyalty_realtime_channel')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'gift_certificates' }, onUpdate)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'client_packages' }, onUpdate)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'packages' }, onUpdate)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'referral_rewards' }, onUpdate)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'appointment_photos' }, onUpdate)
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

// ==============================================================================
// 20. LOYALTY PROGRAM
// ==============================================================================

export async function getMyLoyalty(): Promise<{ loyalty: LoyaltyData | null; error?: string }> {
  if (!isSupabaseConfigured) return { loyalty: null, error: 'Сайт не подключён к серверу' };
  try {
    const { data, error } = await supabase.rpc('get_my_loyalty');
    if (error) return { loyalty: null, error: parseSupabaseError(error) };
    const row = extractRpcRow<LoyaltyData>(data);
    return { loyalty: row || null };
  } catch (err: any) {
    return { loyalty: null, error: parseSupabaseError(err) };
  }
}

// ==============================================================================
// 21. WAITLIST
// ==============================================================================

export async function joinWaitlist(params: {
  serviceId: string;
  masterId?: string | null;
  desiredDate: string;
  timeFrom?: string | null;
  timeTo?: string | null;
  comment?: string | null;
}): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured) return { success: false, error: 'Сайт не подключён к серверу' };
  try {
    const { error } = await supabase.rpc('join_waitlist', {
      p_service_id: params.serviceId,
      p_master_id: params.masterId || null,
      p_desired_date: params.desiredDate,
      p_time_from: params.timeFrom || null,
      p_time_to: params.timeTo || null,
      p_comment: params.comment ? params.comment.trim() : null,
    });
    if (error) return { success: false, error: parseSupabaseError(error) };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: parseSupabaseError(err) };
  }
}

export async function fetchMyWaitlistRequests(language?: Language): Promise<WaitlistRequest[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const today = tashkentDateAt(0);
    const { data, error } = await supabase
      .from('waitlist_requests')
      .select('*, services(name, name_uz, name_en), masters(name)')
      .in('status', ['ACTIVE', 'NOTIFIED'])
      .gte('desired_date', today)
      .order('desired_date');

    if (error || !data) {
      // Fallback simple query
      const fallback = await supabase
        .from('waitlist_requests')
        .select('*')
        .in('status', ['ACTIVE', 'NOTIFIED'])
        .gte('desired_date', today)
        .order('desired_date');
      if (fallback.error || !fallback.data) return [];
      return fallback.data as WaitlistRequest[];
    }

    return data.map((row: any) => {
      let serviceName: string | undefined = undefined;
      if (row.services) {
        if (language === 'uz' && row.services.name_uz) {
          serviceName = row.services.name_uz;
        } else if (language === 'en' && row.services.name_en) {
          serviceName = row.services.name_en;
        } else {
          serviceName = row.services.name || undefined;
        }
      }

      return {
        ...row,
        service_name: serviceName,
        master_name: row.masters?.name || undefined,
      };
    });
  } catch {
    return [];
  }
}

export async function cancelMyWaitlist(id: string): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured) return { success: false, error: 'Сайт не подключён к серверу' };
  try {
    const { error } = await supabase.rpc('cancel_my_waitlist', { p_id: id });
    if (error) return { success: false, error: parseSupabaseError(error) };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: parseSupabaseError(err) };
  }
}

// ==============================================================================
// 22. CLIENT AVATAR
// ==============================================================================

export async function setMyClientPhoto(path: string | null): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured) return { success: false, error: 'Сайт не подключён к серверу' };
  try {
    const { error } = await supabase.rpc('set_my_client_photo', { p_path: path });
    if (error) return { success: false, error: parseSupabaseError(error) };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: parseSupabaseError(err) };
  }
}

export async function getClientAvatarSignedUrl(path?: string | null): Promise<string | null> {
  if (!isSupabaseConfigured || !path) return null;
  try {
    const { data, error } = await supabase.storage
      .from('client-avatars')
      .createSignedUrl(path, 3600);
    if (error || !data?.signedUrl) return null;
    return data.signedUrl;
  } catch {
    return null;
  }
}



