import { useEffect, useRef } from 'react';

/**
 * Стек открытых окон для системной кнопки «Назад» (Android-приложение).
 * Каждое модальное окно регистрирует себя, пока открыто; «Назад» закрывает верхнее.
 */
const stack: Array<() => void> = [];

export function useBackClose(open: boolean, onClose: () => void) {
  const ref = useRef(onClose);
  ref.current = onClose;
  useEffect(() => {
    if (!open) return;
    const fn = () => ref.current();
    stack.push(fn);
    return () => {
      const i = stack.lastIndexOf(fn);
      if (i >= 0) stack.splice(i, 1);
    };
  }, [open]);
}

/** Закрыть верхнее окно. false — открытых окон нет. */
export function closeTopOverlay(): boolean {
  const fn = stack[stack.length - 1];
  if (!fn) return false;
  fn();
  return true;
}
