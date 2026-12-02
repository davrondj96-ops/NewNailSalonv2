import React from 'react';

/**
 * Лента цветов флага Узбекистана под шапкой (национальные праздники): голубой, белый, зелёный
 * с тонкими красными полосками; лента мягко «колышется».
 */
export const FlagRibbon: React.FC = () => (
  <div
    className="pointer-events-none absolute left-2.5 right-2.5 md:left-6 md:right-6 -bottom-4 h-[18px] rounded-full overflow-hidden flag-ribbon ring-1 ring-black/5"
    aria-hidden="true"
  >
    <div className="h-[5px] bg-[#2C8FB0]" />
    <div className="h-[1.5px] bg-[#C0392B]" />
    <div className="h-[5px] bg-white" />
    <div className="h-[1.5px] bg-[#C0392B]" />
    <div className="h-[5px] bg-[#3E9B57]" />
  </div>
);
