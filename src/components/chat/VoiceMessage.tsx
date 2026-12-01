import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { formatVoiceDuration } from '../../lib/voice';

/** Пауза у всех остальных голосовых, когда начинает играть новое. */
const PLAY_EVENT = 'voice-message-play';

/** Пузырь голосового: ▶/⏸, «волна» с прогрессом (клик — перемотка) и время. */
export const VoiceMessage: React.FC<{ src?: string; durationMs: number; onAccent: boolean; seed: string }> = ({
  src,
  durationMs,
  onAccent,
  seed,
}) => {
  const { t } = useI18n();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [total, setTotal] = useState(durationMs);

  // Псевдо-волна, стабильная для сообщения
  const bars = useMemo(() => {
    let h = 0;
    for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
    return Array.from({ length: 30 }, () => {
      h = (h * 1103515245 + 12345) >>> 0;
      return 0.25 + ((h >>> 8) % 1000) / 1333;
    });
  }, [seed]);

  useEffect(() => {
    const onOther = (e: Event) => {
      if ((e as CustomEvent).detail !== audioRef.current) audioRef.current?.pause();
    };
    window.addEventListener(PLAY_EVENT, onOther);
    return () => window.removeEventListener(PLAY_EVENT, onOther);
  }, []);

  const toggle = () => {
    const a = audioRef.current;
    if (!a || !src) return;
    if (a.paused) {
      window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: a }));
      a.play().catch(() => setPlaying(false));
    } else {
      a.pause();
    }
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const a = audioRef.current;
    if (!a || !total) return;
    const rect = e.currentTarget.getBoundingClientRect();
    a.currentTime = (((e.clientX - rect.left) / rect.width) * total) / 1000;
  };

  const progress = total > 0 ? Math.min(1, position / total) : 0;
  const fg = onAccent ? 'bg-white' : 'bg-[var(--accent)]';

  return (
    <div className="flex items-center gap-3 w-56 sm:w-64">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setPosition(0);
        }}
        onTimeUpdate={(e) => setPosition(e.currentTarget.currentTime * 1000)}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setTotal(d * 1000);
        }}
      />
      <button
        type="button"
        onClick={toggle}
        disabled={!src}
        title={playing ? t.voicePause : t.voicePlay}
        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-transform active:scale-95 disabled:opacity-40 ${
          onAccent ? 'bg-white/20 text-white' : 'neon text-white'
        }`}
      >
        {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-[2px] h-7 cursor-pointer" onClick={seek}>
          {bars.map((h, i) => (
            <span
              key={i}
              className={`flex-1 rounded-sm ${fg} ${(i + 0.5) / bars.length <= progress ? '' : 'opacity-35'}`}
              style={{ height: `${h * 100}%` }}
            />
          ))}
        </div>
        <span className={`text-[10px] ${onAccent ? 'text-white/80' : 'text-[var(--text-muted)]'}`}>
          {formatVoiceDuration(playing || position > 0 ? position : total)}
        </span>
      </div>
    </div>
  );
};
