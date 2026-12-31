import { getAudioContext } from './soundfont';

export const MIN_BPM = 40;
export const MAX_BPM = 200;

export class Metronome {
  private bpm = 90;
  private volume = 0.7;
  private timer: number | null = null;
  private nextTickTime = 0;
  private pendingVisuals = new Set<number>();

  constructor(private readonly onTick: () => void) {}

  get isRunning(): boolean {
    return this.timer !== null;
  }

  setBpm(bpm: number) {
    this.bpm = Math.max(MIN_BPM, Math.min(MAX_BPM, bpm));
  }

  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  private peakGain(): number {
    return Math.max(0.0001, Math.pow(this.volume, 1.5) * 0.5);
  }

  start() {
    if (this.timer !== null) return;
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    this.nextTickTime = ctx.currentTime + 0.08;
    this.timer = window.setInterval(this.scheduler, 25);
    this.scheduler();
  }

  stop() {
    if (this.timer === null) return;
    window.clearInterval(this.timer);
    this.timer = null;
    for (const id of this.pendingVisuals) window.clearTimeout(id);
    this.pendingVisuals.clear();
  }

  private scheduler = () => {
    if (this.timer === null) return;
    const ctx = getAudioContext();
    while (this.nextTickTime < ctx.currentTime + 0.12) {
      this.scheduleClick(this.nextTickTime);
      this.queueVisual(this.nextTickTime);
      this.nextTickTime += 60 / this.bpm;
    }
  };

  private scheduleClick(time: number) {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1040, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(this.peakGain(), time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(time);
    osc.stop(time + 0.08);
  }

  private queueVisual(time: number) {
    const ctx = getAudioContext();
    const delay = Math.max(0, (time - ctx.currentTime) * 1000);
    const id = window.setTimeout(() => {
      this.pendingVisuals.delete(id);
      if (this.timer !== null) this.onTick();
    }, delay);
    this.pendingVisuals.add(id);
  }
}
