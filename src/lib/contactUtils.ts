/**
 * Utilities for formatting contact communication links (WhatsApp, Telegram, Phone).
 */

export function formatWhatsAppLink(raw?: string | null): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 9) {
    return `https://wa.me/998${digits}`;
  }
  if (digits.startsWith('998')) {
    return `https://wa.me/${digits}`;
  }
  return `https://wa.me/${digits}`;
}

export function formatTelegramLink(raw?: string | null): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  if (trimmed.startsWith('t.me/')) {
    return `https://${trimmed}`;
  }
  // Check if it's a phone number (e.g., +998... or digits only)
  const digits = trimmed.replace(/\D/g, '');
  if (trimmed.startsWith('+') || (digits.length >= 9 && !/[a-zA-Z]/.test(trimmed))) {
    const fullNumber = digits.length === 9 ? `998${digits}` : digits;
    return `https://t.me/+${fullNumber}`;
  }
  const cleanUsername = trimmed.replace(/^@/, '');
  return `https://t.me/${cleanUsername}`;
}
