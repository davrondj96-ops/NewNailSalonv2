import React, { useId } from 'react';

interface RingButtonProps {
  /** Текст, бегущий по кругу (повторяется, чтобы замкнуть кольцо) */
  text: string;
  label: string;
  onClick: () => void;
  className?: string;
}

/** Круглая кнопка записи с вращающейся надписью по кругу. При «уменьшении движения» надпись стоит. */
export const RingButton: React.FC<RingButtonProps> = ({ text, label, onClick, className = '' }) => {
  const id = useId().replace(/:/g, '');
  return (
    <button
      data-magnetic
      onClick={onClick}
      aria-label={label}
      className={`group relative w-36 h-36 sm:w-44 sm:h-44 rounded-full cursor-pointer ${className}`}
    >
      <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full ring-spin" aria-hidden="true">
        <defs>
          <path id={`${id}-c`} d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" />
        </defs>
        <circle cx="100" cy="100" r="98" fill="var(--card)" />
        <text fontSize="13" letterSpacing="1.5" fill="var(--text-2)" style={{ textTransform: 'uppercase' }}>
          {/* Длина окружности r=82 ≈ 515 — текст растягивается ровно на кольцо, без нахлёста */}
          <textPath href={`#${id}-c`} startOffset="0" textLength="510" lengthAdjust="spacingAndGlyphs">
            {text}
          </textPath>
        </text>
      </svg>
      <span className="absolute inset-[22%] rounded-full neon flex items-center justify-center px-1 text-[10px] sm:text-sm font-medium transition-transform duration-500 group-hover:scale-105">
        {label}
      </span>
    </button>
  );
};
