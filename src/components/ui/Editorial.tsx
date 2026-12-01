import React, { useEffect, useRef } from 'react';

/** Плавное появление блока при прокрутке (класс .reveal → .visible). */
export const Reveal: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className = '', children, ...rest }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('visible');
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px -8% 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} {...rest}>
      {children}
    </div>
  );
};

/** Заголовок раздела: надпись-подзаголовок и serif-заголовок с курсивным акцентом. */
export const SectionHeading: React.FC<{
  eyebrow: string;
  title: string;
  accent?: string;
  after?: string;
  align?: 'left' | 'center';
  eyebrowClassName?: string;
  className?: string;
  as?: 'h1' | 'h2';
}> = ({ eyebrow, title, accent, after, align = 'left', eyebrowClassName = '', className = '', as = 'h2' }) => {
  const Tag = as;
  return (
    <div className={`${align === 'center' ? 'text-center mx-auto' : ''} max-w-2xl ${className}`}>
      <p className={`eyebrow mb-3 ${eyebrowClassName}`}>{eyebrow}</p>
      <Tag className="font-serif text-3xl md:text-5xl text-[var(--text)] font-normal leading-tight">
        {title}
        {accent && <span className="italic">{accent}</span>}
        {after}
      </Tag>
    </div>
  );
};

/** Контейнер страницы — одна ширина для всех разделов. */
export const Container: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className = '', children, ...rest }) => (
  <div className={`max-w-6xl mx-auto px-5 sm:px-6 md:px-10 ${className}`} {...rest}>
    {children}
  </div>
);

/** Формат суммы: 180 000 сум */
export function formatSum(value: number, currency: string): string {
  return `${new Intl.NumberFormat('ru-RU').format(Math.round(value)).replace(/ /g, ' ')} ${currency}`;
}
