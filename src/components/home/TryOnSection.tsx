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

const SKINS = ['#F1D3C2', '#DDB08F', '#A9765A'];

/** Пальцы: центр, верх подушечки, ширина, наклон (вокруг основания) */
const FINGERS = [
  { x: 122, top: 128, w: 54, rot: -9 },
  { x: 188, top: 92, w: 57, rot: -2 },
  { x: 254, top: 108, w: 54, rot: 5 },
  { x: 314, top: 160, w: 46, rot: 12 },
];
const BASE_Y = 520;

const FREE_EDGE: Record<Length, number> = { short: 0.12, medium: 0.45, long: 0.9 };

/** Контур ногтя: начало координат — середина кутикулы, кончик вверху (y < 0) */
function nailPath(shape: Shape, nw: number, L: number): string {
  const h = nw / 2;
  const cut = `Q 0 ${nw * 0.26} ${-h} 0`;
  switch (shape) {
    case 'square': {
      const r = nw * 0.1;
      return `M ${-h} 0 L ${-h} ${-L + r} Q ${-h} ${-L} ${-h + r} ${-L} L ${h - r} ${-L} Q ${h} ${-L} ${h} ${-L + r} L ${h} 0 ${cut} Z`;
    }
    case 'squoval': {
      const r = nw * 0.32;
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
  idBase: string;
}

/** Ноготь с выбранным покрытием */
const Nail: React.FC<NailProps> = ({ shape, length, finish, color, w, idBase }) => {
  const nw = w * 0.74;
  const bed = w * 0.78;
  const L = bed + w * FREE_EDGE[length];
  const d = nailPath(shape, nw, L);
  const clip = `${idBase}-clip`;
  const grad = `${idBase}-grad`;
  const pathStyle: React.CSSProperties = { transition: 'd 0.45s cubic-bezier(0.22, 1, 0.36, 1), fill 0.35s ease' };
  const tipBand = Math.max(w * FREE_EDGE[length], w * 0.16) + w * 0.12;

  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={d} style={pathStyle} />
        </clipPath>
        <linearGradient id={grad} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor={shade(color, -0.35)} />
          <stop offset="0.35" stopColor={shade(color, 0.55)} />
          <stop offset="0.5" stopColor="#ffffff" />
          <stop offset="0.65" stopColor={shade(color, 0.35)} />
          <stop offset="1" stopColor={shade(color, -0.45)} />
        </linearGradient>
      </defs>

      {finish === 'french' ? (
        <>
          <path d={d} fill="#F4DCD5" fillOpacity={0.92} style={pathStyle} />
          <g clipPath={`url(#${clip})`}>
            <rect x={-nw} y={-L - 2} width={nw * 2} height={tipBand} fill={color} style={{ transition: 'fill 0.35s ease, height 0.45s ease' }} />
          </g>
        </>
      ) : (
        <path d={d} fill={finish === 'chrome' ? `url(#${grad})` : color} style={pathStyle} />
      )}

      {/* Блик: глянец, френч и хром блестят, мат — нет */}
      {finish !== 'matte' && (
        <g clipPath={`url(#${clip})`}>
          <ellipse cx={-nw * 0.2} cy={-L * 0.5} rx={nw * 0.09} ry={L * 0.32} fill="#ffffff" opacity={finish === 'chrome' ? 0.7 : 0.45} />
        </g>
      )}
      {finish === 'matte' && (
        <g clipPath={`url(#${clip})`}>
          <rect x={-nw} y={-L - 2} width={nw * 2} height={L + 10} fill="#ffffff" opacity={0.06} />
        </g>
      )}
      <path d={d} fill="none" stroke="rgba(44,42,41,0.18)" strokeWidth={1} style={pathStyle} />
    </g>
  );
};

/** Примерочная: рука с ногтями, оттенок, форма, длина, покрытие и тон кожи. */
export const TryOnSection: React.FC = () => {
  const { language } = useI18n();
  const c = getHomeCopy(language);
  const { openBookingModal, setBookingComment } = useBooking();
  const uid = useId().replace(/[:]/g, '');

  const [shadeId, setShadeId] = useState('rose');
  const [shape, setShape] = useState<Shape>('almond');
  const [length, setLength] = useState<Length>('medium');
  const [finish, setFinish] = useState<Finish>('gloss');
  const [skin, setSkin] = useState(0);

  const color = SHADES.find((s) => s.id === shadeId)?.hex ?? SHADES[0].hex;
  const skinHex = SKINS[skin];
  const skinShadow = shade(skinHex, -0.12);

  const summary = [c.tryShades[shadeId], c.tryShapes[shape], c.tryLengths[length], c.tryFinishes[finish]];

  const book = () => {
    openBookingModal();
    setBookingComment(c.tryComment(summary[0], summary[1], summary[2], summary[3]));
  };

  const chip = (active: boolean) =>
    `px-3.5 py-2 rounded-xl text-[13px] transition-colors cursor-pointer ${
      active ? 'bg-[var(--text)] text-[var(--bg)]' : 'bg-[var(--card-tint)] text-[var(--text-2)] hover:text-[var(--text)]'
    }`;

  const finger = (f: { x: number; top: number; w: number; rot: number }, i: number) => {
    const cuticleY = f.top + f.w * 0.9;
    return (
      <g key={i} transform={`rotate(${f.rot} ${f.x} ${BASE_Y})`}>
        <rect
          x={f.x - f.w / 2}
          y={f.top}
          width={f.w}
          height={BASE_Y - f.top + 40}
          rx={f.w / 2}
          fill={skinHex}
          stroke={skinShadow}
          strokeWidth={1.2}
          style={{ transition: 'fill 0.35s ease' }}
        />
        <path
          d={`M ${f.x - f.w * 0.22} ${cuticleY + f.w * 1.05} q ${f.w * 0.22} ${f.w * 0.08} ${f.w * 0.44} 0`}
          fill="none"
          stroke={skinShadow}
          strokeWidth={1.2}
          strokeLinecap="round"
          opacity={0.7}
        />
        <g transform={`translate(${f.x} ${cuticleY})`}>
          <Nail shape={shape} length={length} finish={finish} color={color} w={f.w} idBase={`${uid}-n${i}`} />
        </g>
      </g>
    );
  };

  return (
    <SectionCard id="tryon" tint>
      <Container>
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <div className="relative rounded-[28px] bg-[var(--card)] overflow-hidden aspect-[40/34]">
              <svg viewBox="20 28 400 340" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" role="img" aria-label={summary.join(', ')}>
                <defs>
                  <radialGradient id={`${uid}-glow`} cx="50%" cy="30%" r="70%">
                    <stop offset="0" stopColor={color} stopOpacity="0.18" />
                    <stop offset="1" stopColor={color} stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect width="400" height="400" fill={`url(#${uid}-glow)`} style={{ transition: 'fill 0.35s ease' }} />
                {/* Ладонь */}
                <rect x="58" y="330" width="300" height="160" rx="70" fill={skinHex} stroke={skinShadow} strokeWidth={1.2} style={{ transition: 'fill 0.35s ease' }} />
                {FINGERS.map(finger)}
              </svg>
              <p className="absolute left-4 bottom-4 max-w-[calc(100%-2rem)] px-3 py-1.5 rounded-xl bg-[var(--card)]/90 text-[11px] sm:text-xs text-[var(--text-2)]">{summary.join(' · ')}</p>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2">
            <SectionHeading counter={sectionCounter('tryon')} eyebrow={c.tryEyebrow} title={c.tryTitle} accent={c.tryAccent} />
            <p className="text-sm text-[var(--text-muted)] mt-5 max-w-md leading-relaxed">{c.trySub}</p>

            <div className="mt-8 space-y-6">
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
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)] mb-3">{c.tryFinish}</p>
                  <div className="flex flex-wrap gap-2">
                    {(['gloss', 'matte', 'french', 'chrome'] as Finish[]).map((f) => (
                      <button key={f} onClick={() => setFinish(f)} className={chip(finish === f)}>
                        {c.tryFinishes[f]}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)] mb-3">{c.trySkin}</p>
                  <div className="flex gap-2.5">
                    {SKINS.map((hex, i) => (
                      <button
                        key={hex}
                        onClick={() => setSkin(i)}
                        aria-label={`${c.trySkin} ${i + 1}`}
                        aria-pressed={skin === i}
                        className={`w-9 h-9 rounded-full cursor-pointer ring-offset-2 ring-offset-[var(--card-tint)] ${
                          skin === i ? 'ring-2 ring-[var(--text)]' : 'ring-1 ring-black/10'
                        }`}
                        style={{ background: hex }}
                      />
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
