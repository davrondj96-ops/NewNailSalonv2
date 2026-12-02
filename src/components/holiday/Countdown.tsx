import React, { useEffect, useState } from 'react';

interface CountdownProps {
  /** Дата праздника YYYY-MM-DD — отсчёт до 00:00 по Ташкенту (UTC+5) */
  date: string;
  labels: [string, string, string, string];
}

const target = (date: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return Date.UTC(y, m - 1, d, 0, 0, 0) - 5 * 3600_000;
};

/** Живой обратный отсчёт: дни · часы · минуты · секунды. */
export const Countdown: React.FC<CountdownProps> = ({ date, labels }) => {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = Math.max(0, target(date) - now);
  if (left <= 0) return null;
  const s = Math.floor(left / 1000);
  const parts = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
  return (
    <div className="flex gap-1.5 sm:gap-3" role="timer" aria-live="off">
      {parts.map((v, i) => (
        <div key={i} className="flex-1 sm:flex-none sm:min-w-[74px] rounded-xl sm:rounded-2xl bg-white/[0.07] border border-white/10 px-1.5 py-2 sm:px-2 sm:py-3 text-center">
          <span className="block font-serif text-2xl sm:text-4xl leading-none tabular-nums">{String(v).padStart(2, '0')}</span>
          <span className="block text-[9px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.16em] opacity-60 mt-1 sm:mt-1.5">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
};
