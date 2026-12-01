/**
 * Utilities for normalizing and formatting Uzbekistan phone numbers (+998 XX XXX XX XX).
 */

export function normalizePhoneNumber(raw: string): { normalized: string | null; error?: string } {
  if (!raw) {
    return { normalized: null, error: 'Введите номер в формате +998 XX XXX XX XX' };
  }
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 9) {
    return { normalized: `+998${digits}` };
  }
  if (digits.length === 12 && digits.startsWith('998')) {
    return { normalized: `+${digits}` };
  }
  return {
    normalized: null,
    error: 'Введите номер в формате +998 XX XXX XX XX',
  };
}

export function formatPhoneDisplay(phone?: string | null): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('998')) {
    const code = digits.slice(3, 5);
    const p1 = digits.slice(5, 8);
    const p2 = digits.slice(8, 10);
    const p3 = digits.slice(10, 12);
    return `+998 ${code} ${p1} ${p2} ${p3}`;
  }
  if (digits.length === 9) {
    const code = digits.slice(0, 2);
    const p1 = digits.slice(2, 5);
    const p2 = digits.slice(5, 7);
    const p3 = digits.slice(7, 9);
    return `+998 ${code} ${p1} ${p2} ${p3}`;
  }
  return phone;
}
