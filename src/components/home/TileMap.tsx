import React, { useState } from 'react';
import { MapPin, ArrowUpRight } from 'lucide-react';
import type { LatLng } from '../../lib/location';

const TILE = 256;
const RANGE = 2; // плитки вокруг центра: 5×5 закрывает экран до ~1280px

/**
 * Карта-картинка из плиток OpenStreetMap с отметкой салона по центру.
 * Без скриптов и встроенных окон — грузится и в приложении, и при ограниченном интернете.
 * Нажатие открывает карту (Яндекс Карты).
 */
export const TileMap: React.FC<{ coords: LatLng; href: string; title: string; zoom?: number }> = ({ coords, href, title, zoom = 16 }) => {
  const [failed, setFailed] = useState(false);
  const n = 2 ** zoom;
  const fx = ((coords.lon + 180) / 360) * n;
  const latRad = (coords.lat * Math.PI) / 180;
  const fy = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  const tx = Math.floor(fx);
  const ty = Math.floor(fy);

  const tiles: { x: number; y: number }[] = [];
  for (let dy = -RANGE; dy <= RANGE; dy++) for (let dx = -RANGE; dx <= RANGE; dx++) tiles.push({ x: tx + dx, y: ty + dy });

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="absolute inset-0 block overflow-hidden" aria-label={title}>
      {!failed && (
        <div className="osm-tiles absolute inset-0" aria-hidden="true">
          {tiles.map(({ x, y }) => (
            <img
              key={`${x}-${y}`}
              src={`https://tile.openstreetmap.org/${zoom}/${x}/${y}.png`}
              alt=""
              width={TILE}
              height={TILE}
              loading="lazy"
              draggable={false}
              onError={() => x === tx && y === ty && setFailed(true)}
              className="absolute max-w-none select-none"
              style={{ left: `calc(50% + ${(x - fx) * TILE}px)`, top: `calc(50% + ${(y - fy) * TILE}px)` }}
            />
          ))}
        </div>
      )}

      {/* Отметка салона */}
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full flex flex-col items-center pointer-events-none">
        <span className="w-11 h-11 rounded-full neon flex items-center justify-center shadow-[0_8px_24px_rgba(44,42,41,0.35)]">
          <MapPin className="w-5 h-5" strokeWidth={2} />
        </span>
        <span className="w-2 h-2 -mt-0.5 rotate-45 bg-[var(--btn)]" />
      </span>

      <span className="absolute left-3 top-3 px-3.5 py-2 rounded-xl bg-[var(--card)] text-xs text-[var(--text)] shadow-[0_6px_20px_rgba(44,42,41,0.15)] inline-flex items-center gap-1">
        {title}
        <ArrowUpRight className="w-3.5 h-3.5" />
      </span>
      <span className="absolute right-2 bottom-1.5 text-[9px] text-[#555] bg-white/75 px-1.5 rounded">© OpenStreetMap</span>
    </a>
  );
};
