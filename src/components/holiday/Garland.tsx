import React from 'react';

const BULBS = 22;
const COLORS = ['var(--holiday-bulb-1)', 'var(--holiday-bulb-2)', 'var(--holiday-bulb-3)'];
const W = 1000;
const H = 36;
const SPANS = 3;
const SAG = 14;

/** Высота нити (провисающие пролёты) в точке x */
const wireY = (x: number) => {
  const spanW = W / SPANS;
  const t = (x % spanW) / spanW;
  return 4 + SAG * 4 * t * (1 - t);
};

/** Гирлянда под шапкой: провисающая нить и мерцающие огоньки. */
export const Garland: React.FC = () => {
  const spanW = W / SPANS;
  const path = Array.from({ length: SPANS }, (_, i) => {
    const x0 = i * spanW;
    return `${i === 0 ? 'M' : 'L'} ${x0} 4 Q ${x0 + spanW / 2} ${4 + SAG * 2} ${x0 + spanW} 4`;
  }).join(' ');

  return (
    <div className="pointer-events-none absolute left-2.5 right-2.5 md:left-6 md:right-6 -bottom-7 h-9" aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible">
        <path d={path} fill="none" stroke="var(--holiday-wire)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: BULBS }, (_, i) => {
        const x = ((i + 0.5) / BULBS) * W;
        const color = COLORS[i % COLORS.length];
        return (
          <span
            key={i}
            className="garland-bulb absolute w-2 h-3 -ml-1 rounded-full"
            style={{
              left: `${(x / W) * 100}%`,
              top: `${(wireY(x) / H) * 100}%`,
              background: color,
              color,
              animationDelay: `${(i % 7) * 0.35}s`,
            }}
          />
        );
      })}
    </div>
  );
};
