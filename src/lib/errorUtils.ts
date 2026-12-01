/**
 * Translates and normalizes Supabase / PostgreSQL / RPC errors into user-friendly messages.
 * Uses i18n dictionaries for Russian, Uzbek, and English.
 */

import { Language, getDefaultLanguage, getTranslations } from './i18n';

export function parseSupabaseError(error: any, languageOrFallback?: Language | string): string {
  const isLang = languageOrFallback === 'ru' || languageOrFallback === 'uz' || languageOrFallback === 'en';
  const lang: Language = isLang ? (languageOrFallback as Language) : getDefaultLanguage();
  const t = getTranslations(lang);

  if (!error) return t.genericError;

  let jsonString = '';
  try {
    if (error && typeof error === 'object') {
      jsonString = JSON.stringify(error);
    }
  } catch {
    jsonString = '';
  }

  const rawMessage = typeof error === 'string'
    ? error
    : `${error?.message || ''} ${error?.details || ''} ${error?.hint || ''} ${error?.error || ''} ${jsonString}`;
  const code = (error && typeof error === 'object' && error.code) || '';

  // Auth credentials & profile
  if (
    rawMessage.includes('Invalid login credentials') ||
    rawMessage.includes('invalid_grant') ||
    rawMessage.includes('invalid_credentials')
  ) {
    return t.invalidPhoneOrPassword;
  }
  if (rawMessage.includes('Client profile not found')) {
    return t.profileNotFoundReLogin;
  }
  if (rawMessage.includes('BIRTH_DATE_LOCKED')) {
    return t.birthDateLocked;
  }
  if (rawMessage.includes('BIRTH_DATE_INVALID') || rawMessage.includes('INVALID_BIRTH_DATE')) {
    return t.birthDateInvalid;
  }

  // 1. Time-window cancellation / rescheduling: CANCEL_TOO_LATE:N, RESCHEDULE_TOO_LATE:N (default 3 hours)
  const cancelMatch = rawMessage.match(/CANCEL_TOO_LATE:?(\d+)?/);
  if (cancelMatch) {
    const hours = cancelMatch[1] ? Number(cancelMatch[1]) : 3;
    return t.cancelTooLateError(hours);
  }

  const rescheduleMatch = rawMessage.match(/RESCHEDULE_TOO_LATE:?(\d+)?/);
  if (rescheduleMatch) {
    const hours = rescheduleMatch[1] ? Number(rescheduleMatch[1]) : 3;
    return t.rescheduleTooLateError(hours);
  }

  // 2. Promo codes
  if (rawMessage.includes('PROMO_NOT_FOUND')) {
    return t.promoNotFound;
  }
  if (rawMessage.includes('PROMO_EXPIRED')) {
    return t.promoExpired;
  }
  if (rawMessage.includes('PROMO_WRONG_SERVICE')) {
    return t.promoWrongService;
  }
  if (rawMessage.includes('PROMO_INACTIVE')) {
    return t.promoInactive;
  }
  if (rawMessage.includes('PROMO_LIMIT_REACHED') || rawMessage.includes('PROMO_USAGE_LIMIT')) {
    return t.promoLimitReached;
  }
  if (rawMessage.includes('PROMO_ALREADY_USED')) {
    return t.promoAlreadyUsed;
  }
  if (rawMessage.includes('PROMO_MIN_AMOUNT')) {
    return t.promoMinAmount;
  }
  if (rawMessage.includes('PROMO_')) {
    return t.promoGenericError;
  }

  // 2b. Add-ons errors
  if (rawMessage.includes('ADDON_NOT_AVAILABLE')) {
    return t.addonNotAvailable;
  }
  if (rawMessage.includes('ADDON_QTY_INVALID') || rawMessage.includes('ADDON_INVALID')) {
    return t.addonInvalid;
  }

  // 3. Time slot & availability
  if (
    rawMessage.includes('Selected time is not available') ||
    rawMessage.includes('SLOT_ALREADY_BOOKED') ||
    rawMessage.includes('занято')
  ) {
    return t.timeSlotTakenError;
  }
  if (rawMessage.includes('SLOT_IN_BREAK')) {
    return t.slotInBreak;
  }
  if (
    rawMessage.includes('Master not found or inactive') ||
    rawMessage.includes('INVALID_MASTER')
  ) {
    return t.masterUnavailableError;
  }
  if (
    rawMessage.includes('Master does not provide this service') ||
    rawMessage.includes('MASTER_DOES_NOT_PROVIDE_SERVICE')
  ) {
    return t.masterDoesNotProvideService;
  }
  if (rawMessage.includes('MASTER_TIME_OFF')) {
    return t.masterTimeOff;
  }
  if (rawMessage.includes('MASTER_NOT_WORKING')) {
    return t.masterNotWorking;
  }
  if (rawMessage.includes('OUTSIDE_WORKING_HOURS')) {
    return t.outsideWorkingHours;
  }
  if (
    rawMessage.includes('Service not found or inactive') ||
    rawMessage.includes('INVALID_SERVICE')
  ) {
    return t.invalidService;
  }
  if (rawMessage.includes('DATE_IN_PAST') || rawMessage.includes('CANNOT_BOOK_PAST')) {
    return t.dateInPast;
  }
  if (rawMessage.includes('INVALID_APPOINTMENT')) {
    return t.invalidAppointment;
  }
  if (rawMessage.includes('APPOINTMENT_NOT_ACTIVE')) {
    return t.appointmentNotActive;
  }

  // 4. Waitlist
  if (rawMessage.includes('WAITLIST_DATE_INVALID')) {
    return t.waitlistDateInvalid;
  }
  if (rawMessage.includes('WAITLIST_TIME_INVALID')) {
    return t.waitlistTimeInvalid;
  }
  if (rawMessage.includes('WAITLIST_LIMIT')) {
    return t.waitlistLimitReached;
  }

  // 5. Packages & Subscriptions
  if (rawMessage.includes('PACKAGE_NOT_AVAILABLE')) {
    return t.packageNotAvailable;
  }
  if (rawMessage.includes('PACKAGE_NOT_FOUND')) {
    return t.packageNotFound;
  }
  if (rawMessage.includes('PACKAGE_TOO_MANY_REQUESTS')) {
    return t.packageTooManyRequests;
  }

  // 5b. Gift Certificates
  if (rawMessage.includes('GIFT_TOO_MANY_REQUESTS')) {
    return t.giftTooManyRequests;
  }
  if (rawMessage.includes('GIFT_NOT_FOUND')) {
    return t.giftNotFound;
  }
  if (rawMessage.includes('GIFT_EXPIRED')) {
    return t.giftExpired;
  }
  if (rawMessage.includes('GIFT_EMPTY')) {
    return t.giftEmpty;
  }
  if (rawMessage.includes('GIFT_AMOUNT_INVALID')) {
    return t.giftAmountInvalid;
  }

  // 5c. Referral
  if (rawMessage.includes('REFERRAL_NOT_FOUND')) {
    return t.referralNotFound;
  }
  if (rawMessage.includes('REFERRAL_OWN_CODE')) {
    return t.referralOwnCode;
  }
  if (rawMessage.includes('REFERRAL_ALREADY_SET')) {
    return t.referralAlreadySet;
  }
  if (rawMessage.includes('REFERRAL_NOT_NEW')) {
    return t.referralNotNew;
  }
  if (rawMessage.includes('REFERRAL_DISABLED')) {
    return t.referralDisabled;
  }

  // 5d. Review Photos & Status
  if (rawMessage.includes('REVIEW_PHOTOS_LIMIT')) {
    return t.reviewPhotosLimit;
  }
  if (rawMessage.includes('REVIEW_PHOTO_INVALID')) {
    return t.reviewPhotoInvalid;
  }
  if (rawMessage.includes('NOT_PENDING')) {
    return t.notPending;
  }

  // 6. Photos & storage
  if (
    rawMessage.includes('PHOTO_INVALID_PATH') ||
    rawMessage.includes('PHOTO_NOT_UPLOADED')
  ) {
    return t.photoUploadFailed;
  }
  if (rawMessage.includes('Payload too large') || rawMessage.includes('413')) {
    return t.payloadTooLarge;
  }
  if (rawMessage.includes('mime') || rawMessage.includes('format')) {
    return t.unsupportedFileFormat;
  }

  // 6. User Auth & permissions
  if (
    rawMessage.includes('NOT_CLIENT') ||
    rawMessage.includes('UNAUTHORIZED') ||
    rawMessage.includes('JWT') ||
    code === '401' ||
    code === 'PGRST301'
  ) {
    return t.notClient;
  }
  if (rawMessage.includes('INVALID_RATING')) {
    return t.invalidRating;
  }
  if (rawMessage.includes('REVIEW_TOO_SHORT')) {
    return t.reviewTooShort;
  }
  if (rawMessage.includes('REVIEW_TOO_LONG')) {
    return t.reviewTooLong;
  }
  if (rawMessage.includes('TOO_MANY_REVIEWS')) {
    return t.tooManyReviews;
  }
  if (rawMessage.includes('REVIEW_ALREADY_EXISTS')) {
    return t.reviewAlreadyExists;
  }
  if (rawMessage.includes('APPOINTMENT_NOT_COMPLETED')) {
    return t.appointmentNotCompleted;
  }
  if (code === 'PGRST203' || rawMessage.includes('PGRST203')) {
    return t.pgrst203;
  }

  // 7. Network / Connectivity
  if (
    rawMessage.includes('Failed to fetch') ||
    rawMessage.includes('NetworkError') ||
    rawMessage.includes('timeout')
  ) {
    return t.networkError;
  }

  if (import.meta.env.DEV) {
    console.error('[Supabase Operation Error]:', error);
  }

  // Raw codes and English server messages must not be shown to user; fallback for unknown:
  return t.genericError;
}
