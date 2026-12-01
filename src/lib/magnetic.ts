import { useEffect } from 'react';

/** Насколько кнопка тянется за курсором (доля расстояния от центра) и максимальный сдвиг, px */
const STRENGTH = 0.25;
const MAX_SHIFT = 8;

/**
 * «Магнитные» кнопки: элементы с атрибутом data-magnetic слегка тянутся за курсором
 * и плавно возвращаются на место. Только мышь/тачпад; при «уменьшении движения» выключено.
 * Сдвиг задаётся свойством translate, чтобы не мешать transform (эффект нажатия и т. п.).
 */
export function useMagneticButtons(): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let current: HTMLElement | null = null;

    const release = (el: HTMLElement) => {
      el.style.transition = 'translate 0.45s cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.translate = '0px 0px';
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const el = (e.target as Element | null)?.closest<HTMLElement>('[data-magnetic]') ?? null;
      if (current && current !== el) release(current);
      current = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, (e.clientX - (r.left + r.width / 2)) * STRENGTH));
      const dy = Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, (e.clientY - (r.top + r.height / 2)) * STRENGTH));
      el.style.transition = 'translate 0.15s ease-out';
      el.style.translate = `${dx}px ${dy}px`;
    };

    const onLeaveWindow = () => {
      if (current) release(current);
      current = null;
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeaveWindow);
    window.addEventListener('blur', onLeaveWindow);
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeaveWindow);
      window.removeEventListener('blur', onLeaveWindow);
    };
  }, []);
}
