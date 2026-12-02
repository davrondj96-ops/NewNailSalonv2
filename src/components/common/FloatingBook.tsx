import React, { useEffect, useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { useBooking } from '../../context/BookingContext';

/**
 * Плавающая круглая кнопка «Онлайн-запись» с пульсирующим кольцом (компьютер).
 * Появляется после первого экрана; на телефоне её роль играет кнопка в нижнем меню.
 */
export const FloatingBook: React.FC<{ label: string }> = ({ label }) => {
  const { openBookingModal, isBookingModalOpen } = useBooking();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * 0.75);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const visible = shown && !isBookingModalOpen;

  return (
    <button
      data-magnetic
      onClick={() => openBookingModal()}
      aria-label={label}
      tabIndex={visible ? 0 : -1}
      className={`pulse-ring hidden md:flex fixed right-6 bottom-6 z-40 w-24 h-24 rounded-full neon flex-col items-center justify-center gap-1 text-[11px] leading-tight text-center shadow-[0_14px_36px_rgba(44,42,41,0.25)] cursor-pointer transition-all duration-500 ${
        visible ? 'opacity-100 scale-100' : 'opacity-0 scale-75 pointer-events-none'
      }`}
    >
      <CalendarPlus className="w-5 h-5" />
      <span className="px-2">{label}</span>
    </button>
  );
};
