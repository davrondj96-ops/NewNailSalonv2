export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AppointmentStatus = 'new' | 'confirmed' | 'completed' | 'cancelled';

export interface Service {
  id: string;
  name: string;
  name_uz?: string | null;
  name_en?: string | null;
  description: string;
  description_uz?: string | null;
  description_en?: string | null;
  duration_minutes: number; // mapped from DB duration
  price: number;
  category: string;
  image_url: string;
  is_active: boolean;
  sort_order?: number;
  created_at?: string;
}

export interface Master {
  id: string;
  name: string;
  specialization: string; // mapped from DB title
  title_uz?: string | null;
  title_en?: string | null;
  experience_years: number;
  rating: number;
  reviews_count: number; // mapped from DB review_count
  photo_url: string;
  is_active: boolean;
  bio?: string;
  bio_uz?: string | null;
  bio_en?: string | null;
  sort_order?: number;
  created_at?: string;
}

export interface MasterService {
  master_id: string;
  service_id: string;
  is_active: boolean;
}

export interface Client {
  id: string;
  auth_user_id?: string | null;
  first_name: string;
  last_name?: string | null;
  phone: string;
  telegram_id?: string | null;
  birth_date?: string | null;
  photo_path?: string | null;
  created_at?: string;
  pref_shape?: string | null;
  pref_length?: string | null;
  pref_colors?: string | null;
  allergies?: string | null;
  pref_notes?: string | null;
  favorite_master_id?: string | null;
  referral_code?: string | null;
}

export interface ServiceAddon {
  id: string;
  name: string;
  name_uz?: string | null;
  name_en?: string | null;
  description?: string | null;
  description_uz?: string | null;
  description_en?: string | null;
  price: number;
  duration_minutes: number;
  per_unit: boolean;
  max_qty: number;
  unit_label?: string | null;
  unit_label_uz?: string | null;
  unit_label_en?: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface AddonChoice {
  addonId: string;
  qty: number;
}

export interface AppointmentAddonItem {
  name: string;
  quantity: number;
  unit_price?: number;
  duration_minutes?: number;
  total_price?: number;
}

export interface Appointment {
  id: string;
  client_id?: string;
  service_id: string;
  master_id?: string | null;
  service_name?: string;
  master_name?: string;
  client_name?: string;
  client_phone?: string;
  price: number;
  appointment_date: string; // YYYY-MM-DD
  start_time: string; // HH:MM:SS or HH:MM
  end_time?: string;
  status: AppointmentStatus;
  comment?: string;
  cancellation_reason?: string;
  created_at: string;
  service?: Service;
  master?: Master;
  addons_price?: number;
  addons_minutes?: number;
  appointment_addons?: AppointmentAddonItem[];
  deposit_amount?: number;
  deposit_status?: 'NONE' | 'PENDING' | 'PAID' | 'EXPIRED' | string;
  deposit_due_at?: string | null;
  deposit_reason?: string | null;
  gift_amount?: number;
  package_covered?: number;
  no_show?: boolean;
  cancelled_by?: string | null;
}

export type GiftCertificateStatus = 'PENDING_PAYMENT' | 'ACTIVE' | 'USED' | 'EXPIRED' | 'CANCELLED';

export interface GiftCertificate {
  id: string;
  code: string | null;
  buyer_client_id: string;
  amount: number;
  balance: number;
  recipient_name?: string | null;
  recipient_phone?: string | null;
  message?: string | null;
  status: GiftCertificateStatus;
  valid_until?: string | null;
  created_at: string;
}

export interface Package {
  id: string;
  name: string;
  name_uz?: string | null;
  name_en?: string | null;
  description?: string | null;
  description_uz?: string | null;
  description_en?: string | null;
  service_id: string;
  price: number;
  visits_count: number;
  valid_days: number;
  is_active: boolean;
  sort_order?: number;
  created_at?: string;
}

export type ClientPackageStatus = 'PENDING_PAYMENT' | 'ACTIVE' | 'EXPIRED' | 'USED' | 'CANCELLED';

export interface ClientPackage {
  id: string;
  client_id: string;
  package_id: string;
  package_name?: string | null;
  package_name_uz?: string | null;
  package_name_en?: string | null;
  service_id: string;
  visits_total: number;
  visits_left: number;
  price_paid?: number;
  status: ClientPackageStatus;
  valid_until?: string | null;
  created_at: string;
}

export interface ReferralData {
  enabled: boolean;
  code: string | null;
  new_percent: number;
  inviter_percent: number;
  referred_by_name?: string | null;
  can_apply_code: boolean;
  welcome_available: boolean;
  invited_count: number;
  invited_visited: number;
  rewards_available: number;
}

export interface LoyaltyData {
  enabled: boolean;
  every: number;
  percent: number;
  visits: number;
  visits_until_discount: number;
}

export interface WaitlistRequest {
  id: string;
  client_id: string;
  service_id: string;
  master_id?: string | null;
  desired_date: string;
  time_from?: string | null;
  time_to?: string | null;
  comment?: string | null;
  status: 'ACTIVE' | 'NOTIFIED' | 'BOOKED' | 'EXPIRED' | 'CANCELLED' | string;
  created_at: string;
  service_name?: string;
  master_name?: string;
}

export interface AppointmentPhoto {
  id: string;
  appointment_id: string;
  kind: 'BEFORE' | 'AFTER';
  image_path: string;
  created_at?: string;
  signed_url?: string;
}

export interface ReviewPhoto {
  id: string;
  review_id: string;
  image_path: string;
  sort_order?: number;
  public_url?: string;
}

export interface PricePreviewResult {
  base_price: number;
  service_price: number;
  addons_price: number;
  addons_minutes: number;
  discount_amount: number;
  discount_percent: number;
  discount_reason?: 'HOLIDAY' | 'PROMO' | 'LOYALTY' | 'REFERRAL' | string | null;
  referral_percent?: number;
  final_price: number;
  package_covered?: number;
  package_error?: string | null;
  gift_amount?: number;
  gift_balance?: number;
  gift_error?: string | null;
  to_pay?: number;
  deposit_amount?: number;
  deposit_reason?: 'STRIKES' | 'LONG' | 'SERVICE' | string | null;
  deposit_hold_hours?: number;
  error?: string;
}

export interface Conversation {
  id: string;
  client_id: string;
  status?: string;
  last_message?: string;
  last_message_at?: string;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_type: 'CLIENT' | 'ADMIN' | 'SYSTEM';
  sender_user_id?: string;
  sender_client_id?: string;
  message: string;
  attachment_url?: string;
  attachment_type?: string;
  is_read: boolean;
  created_at: string;
  deleted_at?: string | null;
  signed_attachment_url?: string; // runtime signed url for viewing
}

export interface InspirationItem {
  id: string;
  title: string;
  title_uz?: string | null;
  title_en?: string | null;
  description?: string;
  description_uz?: string | null;
  description_en?: string | null;
  category: string;
  tags?: string[];
  image_url: string;
  photos?: string[];
  is_active?: boolean;
  sort_order?: number;
  created_at?: string;
}

export interface Review {
  id: string;
  client_id?: string;
  master_id?: string;
  appointment_id?: string;
  author_name: string;
  rating: number; // 1-5
  comment: string;
  master_name?: string;
  service_name?: string;
  is_verified?: boolean;
  is_published?: boolean;
  admin_reply?: string;
  created_at: string;
  review_photos?: ReviewPhoto[];
}

export interface PublicSettings {
  salon_name?: string;
  salon_phone?: string;
  salon_address?: string;
  salon_whatsapp?: string;
  salon_telegram?: string;
  salon_map_url?: string;
  salon_working_hours?: string;
  booking_cancel_min_hours?: number | string;
  /** Скидка на первый визит любому новому клиенту, % (0 — выключена) */
  first_visit_percent?: string;
  loyalty_every_n_visits?: string;
  loyalty_discount_percent?: string;
  referral_new_percent?: string;
  referral_inviter_percent?: string;
  /** Ссылки «оставить отзыв» на картах — показываются после оценки 5★ */
  review_url_yandex?: string;
  review_url_google?: string;
}

export interface TimeSlot {
  time: string; // "10:00"
  available: boolean;
  formattedDisplay: string;
}

export interface HomeBanner {
  id: string;
  imageUrl: string;
  title?: string | null;
  title_uz?: string | null;
  title_en?: string | null;
  subtitle?: string | null;
  subtitle_uz?: string | null;
  subtitle_en?: string | null;
}

export interface NewsItem {
  id: string;
  title: string;
  title_uz?: string | null;
  title_en?: string | null;
  excerpt?: string | null;
  excerpt_uz?: string | null;
  excerpt_en?: string | null;
  content: string;
  content_uz?: string | null;
  content_en?: string | null;
  imageUrl?: string | null;
  category?: string | null;
  category_uz?: string | null;
  category_en?: string | null;
  publishedAt: string;
}

export type ArticleCategory = string;

export interface ArticleSection {
  title: string;
  title_uz?: string;
  title_en?: string;
  body: string;
  body_uz?: string;
  body_en?: string;
  stylist_tip?: string;
  stylist_tip_uz?: string;
  stylist_tip_en?: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  title_uz?: string;
  title_en?: string;
  summary: string;
  summary_uz?: string;
  summary_en?: string;
  excerpt?: string | null;
  excerpt_uz?: string | null;
  excerpt_en?: string | null;
  content?: string;
  content_uz?: string | null;
  content_en?: string | null;
  category: string;
  category_uz?: string | null;
  category_en?: string | null;
  category_label: string;
  category_label_uz?: string;
  category_label_en?: string;
  read_time_min: number;
  image_url: string;
  published_at: string;
  author_name: string;
  author_role: string;
  intro: string;
  intro_uz?: string;
  intro_en?: string;
  author_avatar?: string;
  recommended_service_name?: string;
  recommended_service_id?: string;
  sections: ArticleSection[];
  dos: string[];
  dos_uz?: string[];
  dos_en?: string[];
  donts: string[];
  donts_uz?: string[];
  donts_en?: string[];
}

export type HolidayDecor = 
  | 'none' 
  | 'balloons' 
  | 'tulips' 
  | 'sakura' 
  | 'crescent' 
  | 'snow' 
  | 'pumpkin' 
  | 'flag' 
  | 'flowers' 
  | 'confetti';

export interface HolidayTheme {
  key: string;
  kind: 'FIXED' | 'DATED' | 'CLIENT_BIRTHDAY' | string;
  is_personal: boolean;
  start_date: string;
  end_date: string;
  holiday_date: string;
  days_left: number;
  years: number | null;
  discount_percent: number;
  primary_color: string;
  secondary_color: string;
  background_color: string;
  decor: HolidayDecor | string;
  title: string | null;
  title_uz?: string | null;
  title_en?: string | null;
  subtitle: string | null;
  subtitle_uz?: string | null;
  subtitle_en?: string | null;
  ribbon_text: string | null;
  ribbon_text_uz?: string | null;
  ribbon_text_en?: string | null;
  button_text: string | null;
  button_text_uz?: string | null;
  button_text_en?: string | null;
  badge_text: string | null;
  badge_text_uz?: string | null;
  badge_text_en?: string | null;
  gift_text: string | null;
  gift_text_uz?: string | null;
  gift_text_en?: string | null;
  /** Кнопка «Подарить сертификат» на баннере. */
  promote_gifts?: boolean;
  /** Тег в «Идеях» — подборка дизайнов к празднику. */
  inspiration_tag?: string | null;
  /** Свободные часы мастеров с сегодня до самого праздника (null — не показывать). */
  free_windows?: number | null;
  /** На визиты в пиковые дни нужна предоплата. */
  deposit_on_peak?: boolean;
}
