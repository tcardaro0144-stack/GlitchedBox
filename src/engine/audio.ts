export interface AudioBands {
  bass: number;
  mid: number;
  high: number;
  energy: number;
  bins: Uint8Array;
}

const EMPTY_BINS = new Uint8Array(64);

export const SILENT_BANDS: AudioBands = {
  bass: 0,
  mid: 0,
  high: 0,
  energy: 0,
  bins: EMPTY_BINS,
};

export class AudioBus {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private element: HTMLAudioElement | null = null;
  private objectUrl: string | null = null;
  private bins = new Uint8Array(64);
  playing = false;

  async loadFile(file: File): Promise<void> {
    this.stop();
    const url = URL.createObjectURL(file);
    const element = new Audio();
    element.src = url;
    element.loop = true;
    element.crossOrigin = "anonymous";

    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.72;
    const source = ctx.createMediaElementSource(element);
    source.connect(analyser);
    analyser.connect(ctx.destination);

    this.ctx = ctx;
    this.analyser = analyser;
    this.element = element;
    this.objectUrl = url;
    this.bins = new Uint8Array(analyser.frequencyBinCount);
    this.playing = true;
    await ctx.resume();
    await element.play();
  }

  toggle(): void {
    if (!this.element) return;
    if (this.element.paused) {
      void this.element.play();
      this.playing = true;
    } else {
      this.element.pause();
      this.playing = false;
    }
  }

  stop(): void {
    if (this.element) {
      this.element.pause();
      this.element.src = "";
    }
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
    void this.ctx?.close();
    this.ctx = null;
    this.analyser = null;
    this.element = null;
    this.playing = false;
  }

  sample(): AudioBands {
    if (!this.analyser) return SILENT_BANDS;
    this.analyser.getByteFrequencyData(this.bins);
    const bass = averageRange(this.bins, 0, 8);
    const mid = averageRange(this.bins, 8, 24);
    const high = averageRange(this.bins, 24, this.bins.length);
    const energy = (bass * 0.5 + mid * 0.3 + high * 0.2);
    return { bass, mid, high, energy, bins: this.bins };
  }
}

function averageRange(bins: Uint8Array, start: number, end: number): number {
  const a = Math.max(0, start);
  const b = Math.min(bins.length, end);
  if (b <= a) return 0;
  let sum = 0;
  for (let i = a; i < b; i += 1) sum += bins[i]!;
  return sum / (b - a) / 255;
}

export function paintSpectrum(canvas: HTMLCanvasElement, bands: AudioBands): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width: w, height: h } = canvas;
  ctx.fillStyle = "rgba(5, 5, 8, 0.35)";
  ctx.fillRect(0, 0, w, h);

  const n = bands.bins.length || 32;
  const barW = w / n;
  for (let i = 0; i < n; i += 1) {
    const mag = (bands.bins[i] ?? 0) / 255;
    const bh = mag * h * 0.82;
    ctx.fillStyle = i % 3 === 0 ? "#00fff0" : i % 3 === 1 ? "#ff2bd6" : "#b8ff00";
    ctx.fillRect(i * barW, h - bh, Math.max(1, barW - 1), bh);
  }

  ctx.strokeStyle = "#ffb000";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, h * (1 - bands.energy));
  ctx.lineTo(w, h * (1 - bands.energy));
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = `700 ${Math.floor(h * 0.08)}px monospace`;
  ctx.textAlign = "center";
  ctx.fillText("AUDIO BUS LIVE", w / 2, h * 0.16);
}
