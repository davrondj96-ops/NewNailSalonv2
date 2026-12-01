/**
 * Tashkent studio time utilities (Asia/Tashkent, UTC+5, without DST).
 */

const tashkentDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tashkent',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
});

const tashkentTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tashkent',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});

/**
 * Returns current date, time, and ms in Asia/Tashkent timezone.
 */
export function tashkentNow(): { date: string; time: string; ms: number } {
  const now = new Date();
  return {
    date: tashkentDateFormatter.format(now),
    time: tashkentTimeFormatter.format(now),
    ms: now.getTime()
  };
}

/**
 * Returns date 'today + dayOffset days' in Asia/Tashkent timezone as 'YYYY-MM-DD'.
 */
export function tashkentDateAt(dayOffset: number): string {
  const targetMs = Date.now() + dayOffset * 24 * 60 * 60 * 1000;
  return tashkentDateFormatter.format(new Date(targetMs));
}

/**
 * Minutes remaining until the appointment date and time in Tashkent (UTC+5).
 * Can be negative if the visit has already passed.
 */
export function minutesUntil(date: string, time: string): number {
  const visitDate = new Date(`${date}T${time}:00+05:00`);
  const diffMs = visitDate.getTime() - Date.now();
  return Math.floor(diffMs / (60 * 1000));
}
