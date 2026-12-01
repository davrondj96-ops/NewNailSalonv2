import React from 'react';

/** Логотип-надпись: Nail + курсивное Artistry в цвете розового дерева. */
export const Wordmark: React.FC<{ className?: string }> = ({ className = 'text-2xl md:text-[26px]' }) => (
  <span className={`font-serif tracking-wide text-[var(--text)] font-medium ${className}`}>
    Nail<span className="italic font-normal text-[var(--accent)]">Artistry</span>
  </span>
);
