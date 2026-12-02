import { PublicSettings } from '../types/database';

/** Проценты действующих программ салона — из настроек (0 — программа выключена). */
export interface Offers {
  firstVisit: number;
  loyaltyEvery: number;
  loyaltyPercent: number;
  referralNew: number;
  referralInviter: number;
}

const num = (v: unknown, max = 100) => {
  const n = parseInt(String(v ?? '').trim(), 10);
  return Number.isFinite(n) ? Math.min(Math.max(n, 0), max) : 0;
};

export function readOffers(settings: PublicSettings | null): Offers {
  const s = (settings || {}) as Record<string, unknown>;
  return {
    // Скидка новичку из админки — она же скидка на первый визит для любого нового клиента
    firstVisit: num(s.referral_new_percent),
    loyaltyEvery: num(s.loyalty_every_n_visits, 1000),
    loyaltyPercent: num(s.loyalty_discount_percent),
    referralNew: num(s.referral_new_percent),
    referralInviter: num(s.referral_inviter_percent),
  };
}
