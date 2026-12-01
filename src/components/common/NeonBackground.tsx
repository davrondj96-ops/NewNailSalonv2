import React from 'react';

/** Фон страницы, на котором лежат карточки разделов (без анимированных пятен). */
export const NeonBackground: React.FC = () => (
  <div
    className="fixed inset-0 -z-10 pointer-events-none select-none transition-colors duration-500"
    style={{ backgroundColor: 'var(--page)' }}
    aria-hidden="true"
  />
);
