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

/**
 * Заголовок раздела: надпись-подзаголовок, крупный serif-заголовок с курсивным акцентом
 * и (у разделов главной) счётчик «03 / 07» слева от заголовка.
 */
export const SectionHeading: React.FC<{
  eyebrow: string;
  title: string;
  accent?: string;
  after?: string;
  align?: 'left' | 'center';
  eyebrowClassName?: string;
  className?: string;
  as?: 'h1' | 'h2';
  counter?: string;
}> = ({ eyebrow, title, accent, after, align = 'left', eyebrowClassName = '', className = '', as = 'h2', counter }) => {
  const Tag = as;
  const heading = (
    <Tag className="font-serif text-4xl md:text-6xl text-[var(--text)] font-normal leading-[1.05]">
      {title}
      {accent && <span className="italic">{accent}</span>}
      {after}
    </Tag>
  );
  return (
    <div className={`${align === 'center' ? 'text-center mx-auto' : ''} max-w-3xl ${className}`}>
      <p className={`eyebrow mb-4 ${eyebrowClassName}`}>
        {counter && <span className="md:hidden text-[var(--text-muted)] tracking-normal mr-3 tabular-nums">{counter}</span>}
        {eyebrow}
      </p>
      {counter ? (
        <div className={`md:flex md:items-baseline md:gap-6 ${align === 'center' ? 'md:justify-center' : ''}`}>
          <span className="hidden md:inline text-sm text-[var(--text-muted)] tabular-nums shrink-0">{counter}</span>
          {heading}
        </div>
      ) : (
        heading
      )}
    </div>
  );
};

/** Раздел главной — скруглённая карточка на фоне страницы. */
export const SectionCard: React.FC<
  React.HTMLAttributes<HTMLElement> & { tint?: boolean; innerClassName?: string }
> = ({ tint, className = '', innerClassName = 'py-14 md:py-20', children, ...rest }) => (
  <section className={`section-card ${tint ? 'section-card--tint' : ''} ${className}`} {...rest}>
    <div className={innerClassName}>{children}</div>
  </section>
);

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
