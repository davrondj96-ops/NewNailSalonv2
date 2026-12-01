import React, { useId, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { sectionCounter } from '../../lib/homeSections';
import { useBooking } from '../../context/BookingContext';
import { Container, Reveal, SectionCard, SectionHeading } from '../ui/Editorial';

type Shape = 'square' | 'squoval' | 'oval' | 'almond';
type Length = 'short' | 'medium' | 'long';
type Finish = 'gloss' | 'matte' | 'french' | 'chrome';

const SHADES: { id: string; hex: string }[] = [
  { id: 'milk', hex: '#F2E6DC' },
  { id: 'nude', hex: '#E3C2AE' },
  { id: 'latte', hex: '#C89F84' },
  { id: 'blush', hex: '#E7B7B4' },
  { id: 'rose', hex: '#B58375' },
  { id: 'red', hex: '#B3242F' },
  { id: 'wine', hex: '#6E1F2B' },
  { id: 'black', hex: '#1E1B1B' },
  { id: 'lilac', hex: '#BBA8D6' },
  { id: 'sage', hex: '#9FB19A' },
  { id: 'sky', hex: '#A9C6DE' },
  { id: 'white', hex: '#F8F6F2' },
];

/** Фото руки (кадр 540×500) и ногти на нём: середина кутикулы, ширина, длина до края, наклон оси, ° */
const PHOTO = { w: 540, h: 500 };
const NAILS = [
  { x: 79, y: 281, w: 36, l: 44, rot: -6 }, // мизинец
  { x: 159, y: 162, w: 40, l: 53, rot: -4 }, // безымянный
  { x: 221, y: 106, w: 43, l: 56, rot: -3 }, // средний
  { x: 304, y: 132, w: 43, l: 56, rot: -3 }, // указательный
  { x: 468, y: 366, w: 23, l: 45, rot: 9 }, // большой (сбоку)
];

/** Длина покрытия относительно естественного ногтя */
const LENGTH_K: Record<Length, number> = { short: 0.97, medium: 1.3, long: 1.7 };

/** Контур ногтя: начало координат — середина кутикулы, кончик вверху (y < 0) */
function nailPath(shape: Shape, nw: number, L: number): string {
  const h = nw / 2;
  const cut = `Q 0 ${nw * 0.24} ${-h} 0`;
  switch (shape) {
    case 'square': {
      const r = nw * 0.12;
      return `M ${-h} 0 L ${-h} ${-L + r} Q ${-h} ${-L} ${-h + r} ${-L} L ${h - r} ${-L} Q ${h} ${-L} ${h} ${-L + r} L ${h} 0 ${cut} Z`;
    }
    case 'squoval': {
      const r = nw * 0.34;
      return `M ${-h} 0 L ${-h} ${-L + r} Q ${-h} ${-L} ${-h + r} ${-L} L ${h - r} ${-L} Q ${h} ${-L} ${h} ${-L + r} L ${h} 0 ${cut} Z`;
    }
    case 'oval':
      return `M ${-h} 0 L ${-h} ${-L + h} A ${h} ${h} 0 0 1 ${h} ${-L + h} L ${h} 0 ${cut} Z`;
    case 'almond':
    default:
      return `M ${-h} 0 L ${-h} ${-L * 0.55} C ${-h} ${-L * 0.86} ${-nw * 0.12} ${-L} 0 ${-L} C ${nw * 0.12} ${-L} ${h} ${-L * 0.86} ${h} ${-L * 0.55} L ${h} 0 ${cut} Z`;
  }
}

/** Осветлить/затемнить цвет: amount от -1 до 1 */
function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(amount >= 0 ? c + (255 - c) * amount : c * (1 + amount));
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

interface NailProps {
  shape: Shape;
  length: Length;
  finish: Finish;
  color: string;
  w: number;
  l: number;
  idBase: string;
}

/** Покрытие одного ногтя: цвет, объём (затемнение по краям), блик, френч или хром */
const Nail: React.FC<NailProps> = ({ shape, length, finish, color, w, l, idBase }) => {
  const nw = w * 0.94;
  const L = l * LENGTH_K[length];
  const d = nailPath(shape, nw, L);
  const clip = `${idBase}-clip`;
  const chrome = `${idBase}-chrome`;
  const volume = `${idBase}-vol`;
  const soft = `${idBase}-soft`;
  const anim: React.CSSProperties = { transition: 'd 0.45s cubic-bezier(0.22, 1, 0.36, 1), fill 0.35s ease' };
  const tipBand = l * 0.28 + (L - l * 0.97);

  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={d} style={anim} />
        </clipPath>
        <linearGradient id={chrome} x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stopColor={shade(color, -0.4)} />
          <stop offset="0.32" stopColor={shade(color, 0.55)} />
          <stop offset="0.48" stopColor="#ffffff" />
          <stop offset="0.62" stopColor={shade(color, 0.3)} />
          <stop offset="1" stopColor={shade(color, -0.5)} />
        </linearGradient>
        {/* Объём: края ногтя темнее, середина светлее */}
        <linearGradient id={volume} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.28" />
          <stop offset="0.22" stopColor="#000" stopOpacity="0" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.32" />
        </linearGradient>
        <filter id={soft} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
      </defs>

      {/* Лёгкая тень под покрытием */}
      <path d={d} fill="#000" opacity={0.18} transform="translate(0.8 1.4)" filter={`url(#${soft})`} style={anim} />

      {finish === 'french' ? (
        <>
          <path d={d} fill="#F4D4CC" fillOpacity={0.38} style={anim} />
          <g clipPath={`url(#${clip})`}>
            {/* Кончик с изогнутой «линией улыбки» */}
            <path
              d={(() => {
                const band = Math.max(tipBand, l * 0.24);
                const edge = -L + band;
                return `M ${-nw} ${-L - 2} H ${nw} V ${edge} Q 0 ${edge - band * 0.9} ${-nw} ${edge} Z`;
              })()}
              fill={color}
              style={{ transition: 'd 0.45s cubic-bezier(0.22, 1, 0.36, 1), fill 0.35s ease' }}
            />
          </g>
        </>
      ) : (
        <path d={d} fill={finish === 'chrome' ? `url(#${chrome})` : color} style={anim} />
      )}

      <g clipPath={`url(#${clip})`}>
        <rect x={-nw / 2} y={-L - 2} width={nw} height={L + nw} fill={`url(#${volume})`} />
        {/* Тень у кутикулы */}
        <ellipse cx={0} cy={nw * 0.08} rx={nw * 0.62} ry={nw * 0.2} fill="#000" opacity={0.16} filter={`url(#${soft})`} />
        {finish !== 'matte' ? (
          <ellipse
            cx={-nw * 0.18}
            cy={-L * 0.5}
            rx={nw * 0.08}
            ry={L * 0.3}
            fill="#ffffff"
            opacity={finish === 'chrome' ? 0.75 : 0.55}
            filter={`url(#${soft})`}
          />
        ) : (
          <rect x={-nw} y={-L - 2} width={nw * 2} height={L + nw} fill="#ffffff" opacity={0.07} />
        )}
      </g>
      <path d={d} fill="none" stroke="rgba(30,20,15,0.22)" strokeWidth={0.8} style={anim} />
    </g>
  );
};

/** Примерочная на фото настоящей руки: оттенок, форма, длина и покрытие ложатся на ногти. */
export const TryOnSection: React.FC = () => {
  const { language } = useI18n();
  const c = getHomeCopy(language);
  const { openBookingModal, setBookingComment } = useBooking();
  const uid = useId().replace(/[:]/g, '');

  const [shadeId, setShadeId] = useState('rose');
  const [shape, setShape] = useState<Shape>('almond');
  const [length, setLength] = useState<Length>('medium');
  const [finish, setFinish] = useState<Finish>('gloss');

  const color = SHADES.find((s) => s.id === shadeId)?.hex ?? SHADES[0].hex;
  const summary = [c.tryShades[shadeId], c.tryShapes[shape], c.tryLengths[length], c.tryFinishes[finish]];
  const base = import.meta.env.BASE_URL;

  const book = () => {
    openBookingModal();
    setBookingComment(c.tryComment(summary[0], summary[1], summary[2], summary[3]));
  };

  const chip = (active: boolean) =>
    `px-3.5 py-2 rounded-xl text-[13px] transition-colors cursor-pointer ${
      active ? 'bg-[var(--text)] text-[var(--bg)]' : 'bg-[var(--card-tint)] text-[var(--text-2)] hover:text-[var(--text)]'
    }`;

  return (
    <SectionCard id="tryon" tint>
      <Container>
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-8 lg:items-center">
          {/* Порядок: на телефоне заголовок → фото → настройки; на компьютере фото слева на две строки */}
          <div className="lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:self-end">
            <SectionHeading counter={sectionCounter('tryon')} eyebrow={c.tryEyebrow} title={c.tryTitle} accent={c.tryAccent} />
            <p className="text-sm text-[var(--text-muted)] mt-5 max-w-md leading-relaxed">{c.trySub}</p>
          </div>

          <div className="lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:row-span-2">
            <div className="relative rounded-[28px] overflow-hidden bg-[var(--almond)]" style={{ aspectRatio: `${PHOTO.w} / ${PHOTO.h}` }}>
              <picture>
                <source srcSet={`${base}tryon/hand.webp`} type="image/webp" />
                <img
                  src={`${base}tryon/hand.jpg`}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover select-none"
                  draggable={false}
                  loading="lazy"
                />
              </picture>
              <svg
                viewBox={`0 0 ${PHOTO.w} ${PHOTO.h}`}
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 w-full h-full"
                role="img"
                aria-label={summary.join(', ')}
              >
                {NAILS.map((n, i) => (
                  <g key={i} transform={`translate(${n.x} ${n.y}) rotate(${n.rot})`}>
                    <Nail shape={shape} length={length} finish={finish} color={color} w={n.w} l={n.l} idBase={`${uid}-n${i}`} />
                  </g>
                ))}
              </svg>
              <p className="absolute left-4 bottom-4 max-w-[calc(100%-2rem)] px-3 py-1.5 rounded-xl bg-[var(--card)]/90 text-[11px] sm:text-xs text-[var(--text-2)]">
                {summary.join(' · ')}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7 lg:row-start-2 lg:self-start">
            <div className="space-y-6">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)] mb-3">
                  {c.tryShade}: <span className="normal-case tracking-normal text-[var(--text)]">{c.tryShades[shadeId]}</span>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {SHADES.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setShadeId(s.id)}
                      title={c.tryShades[s.id]}
                      aria-label={c.tryShades[s.id]}
                      aria-pressed={s.id === shadeId}
                      className={`w-9 h-9 rounded-full cursor-pointer transition-transform hover:scale-110 ring-offset-2 ring-offset-[var(--card-tint)] ${
                        s.id === shadeId ? 'ring-2 ring-[var(--text)]' : 'ring-1 ring-black/10'
                      }`}
                      style={{ background: s.hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)] mb-3">{c.tryShape}</p>
                  <div className="flex flex-wrap gap-2">
                    {(['almond', 'oval', 'squoval', 'square'] as Shape[]).map((s) => (
                      <button key={s} onClick={() => setShape(s)} className={chip(shape === s)}>
                        {c.tryShapes[s]}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)] mb-3">{c.tryLength}</p>
                  <div className="flex flex-wrap gap-2">
                    {(['short', 'medium', 'long'] as Length[]).map((l) => (
                      <button key={l} onClick={() => setLength(l)} className={chip(length === l)}>
                        {c.tryLengths[l]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)] mb-3">{c.tryFinish}</p>
                  <div className="flex flex-wrap gap-2">
                    {(['gloss', 'matte', 'french', 'chrome'] as Finish[]).map((f) => (
                      <button key={f} onClick={() => setFinish(f)} className={chip(finish === f)}>
                        {c.tryFinishes[f]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                data-magnetic
                onClick={book}
                className="px-7 py-4 rounded-2xl neon text-sm font-medium cursor-pointer inline-flex items-center gap-3"
              >
                {c.tryBook}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </Reveal>
      </Container>
    </SectionCard>
  );
};
