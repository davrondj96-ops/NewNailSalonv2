/**
 * Голосовые сообщения: WAV 16 кГц, моно, 16 бит — тот же формат, что в Android-приложениях
 * и админке (Windows). Длительность хранится в имени файла: <uid>/voice_<мс>_<uuid>.wav.
 */
export const VOICE_SAMPLE_RATE = 16000;
export const VOICE_MIME = 'audio/wav';
/** 3 минуты ≈ 5,8 МБ при лимите бакета 10 МБ. */
export const VOICE_MAX_MS = 180_000;
export const VOICE_MIN_MS = 700;

export function voiceDurationFromPath(path?: string | null): number | null {
  const m = path ? /voice_(\d+)_/.exec(path) : null;
  return m ? Number(m[1]) : null;
}

export function formatVoiceDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** Текст сообщения (обязателен в базе) — виден в списке чатов админки и в push. */
export function voiceMessageText(ms: number): string {
  return `🎤 Голосовое сообщение (${formatVoiceDuration(ms)})`;
}

export function isVoiceAttachment(type?: string | null): boolean {
  return Boolean(type && type.startsWith('audio/'));
}

function encodeWav(samples: Float32Array): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // моно
  view.setUint32(24, VOICE_SAMPLE_RATE, true);
  view.setUint32(28, VOICE_SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  let o = 44;
  for (let i = 0; i < samples.length; i++, o += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([buffer], { type: VOICE_MIME });
}

/** Простое понижение частоты (усреднение) до 16 кГц. */
function downsample(input: Float32Array, fromRate: number): Float32Array {
  if (fromRate === VOICE_SAMPLE_RATE) return input;
  const ratio = fromRate / VOICE_SAMPLE_RATE;
  const out = new Float32Array(Math.floor(input.length / ratio));
  for (let i = 0; i < out.length; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(input.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    for (let j = start; j < end; j++) sum += input[j];
    out[i] = sum / Math.max(1, end - start);
  }
  return out;
}

/**
 * Запись с микрофона в WAV. onTick получает прошедшее время (мс) и уровень громкости (0..1).
 */
export class WavRecorder {
  private stream: MediaStream | null = null;
  private ctx: AudioContext | null = null;
  private node: ScriptProcessorNode | null = null;
  private chunks: Float32Array[] = [];
  private length = 0;

  constructor(private onTick: (elapsedMs: number, level: number) => void) {}

  get elapsedMs(): number {
    return this.ctx ? (this.length / this.ctx.sampleRate) * 1000 : 0;
  }

  /** Бросает ошибку NotAllowedError, если пользователь запретил микрофон. */
  async start(): Promise<void> {
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
    });
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new Ctx();
    const source = this.ctx.createMediaStreamSource(this.stream);
    this.node = this.ctx.createScriptProcessor(4096, 1, 1);
    this.node.onaudioprocess = (e) => {
      const data = e.inputBuffer.getChannelData(0);
      this.chunks.push(new Float32Array(data));
      this.length += data.length;
      let peak = 0;
      for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
      this.onTick(this.elapsedMs, Math.min(1, peak));
    };
    source.connect(this.node);
    this.node.connect(this.ctx.destination);
  }

  /** Останавливает запись и возвращает WAV (или null, если запись слишком короткая). */
  async stop(): Promise<{ blob: Blob; durationMs: number } | null> {
    const rate = this.ctx?.sampleRate ?? VOICE_SAMPLE_RATE;
    const durationMs = Math.round(this.elapsedMs);
    this.release();
    if (durationMs < VOICE_MIN_MS) return null;
    const merged = new Float32Array(this.length);
    let o = 0;
    for (const c of this.chunks) {
      merged.set(c, o);
      o += c.length;
    }
    this.chunks = [];
    this.length = 0;
    return { blob: encodeWav(downsample(merged, rate)), durationMs };
  }

  cancel(): void {
    this.release();
    this.chunks = [];
    this.length = 0;
  }

  private release(): void {
    if (this.node) {
      this.node.onaudioprocess = null;
      this.node.disconnect();
    }
    this.stream?.getTracks().forEach((tr) => tr.stop());
    this.ctx?.close().catch(() => {});
    this.node = null;
    this.stream = null;
    this.ctx = null;
  }
}
