import { getAudioContext } from './soundfont';

export const METRONOME_BEATS = 4;
export const MIN_BPM = 40;
export const MAX_BPM = 200;

export class Metronome {
  private bpm = 90;
  private timer: number | null = null;
  private nextBeatTime = 0;
  private beat = 0;
  private pendingVisuals = new Set<number>();

  constructor(private readonly onBeat: (beat: number) => void) {}

  get isRunning(): boolean {
    return this.timer !== null;
  }

  setBpm(bpm: number) {
    this.bpm = Math.max(MIN_BPM, Math.min(MAX_BPM, bpm));
  }

  start() {
    if (this.timer !== null) return;
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    this.beat = 0;
    this.nextBeatTime = ctx.currentTime + 0.08;
    this.timer = window.setInterval(this.scheduler, 25);
    this.scheduler();
  }

  stop() {
    if (this.timer === null) return;
    window.clearInterval(this.timer);
    this.timer = null;
    for (const id of this.pendingVisuals) window.clearTimeout(id);
    this.pendingVisuals.clear();
    this.beat = 0;
    this.onBeat(-1);
  }

  private scheduler = () => {
    if (this.timer === null) return;
    const ctx = getAudioContext();
    while (this.nextBeatTime < ctx.currentTime + 0.12) {
      const accent = this.beat === 0;
      this.scheduleClick(this.nextBeatTime, accent);
      this.queueVisual(this.beat, this.nextBeatTime);
      this.nextBeatTime += 60 / this.bpm;
      this.beat = (this.beat + 1) % METRONOME_BEATS;
    }
  };

  private scheduleClick(time: number, accent: boolean) {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(accent ? 1600 : 1040, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(accent ? 0.5 : 0.3, time + 0.004);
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

  private queueVisual(beat: number, time: number) {
    const ctx = getAudioContext();
    const delay = Math.max(0, (time - ctx.currentTime) * 1000);
    const id = window.setTimeout(() => {
      this.pendingVisuals.delete(id);
      if (this.timer !== null) this.onBeat(beat);
    }, delay);
    this.pendingVisuals.add(id);
  }
}
