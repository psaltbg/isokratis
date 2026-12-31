import type { Voice } from '../data/voices';

type SoundfontZone = {
  originalPitch?: number;
  keyRangeLow?: number;
  keyRangeHigh?: number;
  loopStart?: number;
  loopEnd?: number;
  coarseTune?: number;
  fineTune?: number;
  sampleRate?: number;
  delay?: number;
  file?: string;
};

type SoundfontPreset = { zones: SoundfontZone[] };

type ActiveVoice = {
  source: AudioBufferSourceNode;
  gain: GainNode;
  baseRate: number;
};

let audioContext: AudioContext | null = null;

export function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new AudioContext({ latencyHint: 'interactive' });
  }
  return audioContext;
}

const scriptPromises = new Map<string, Promise<void>>();
const presetPromises = new Map<string, Promise<SoundfontPreset>>();
const zoneBuffers = new Map<SoundfontZone, Promise<AudioBuffer>>();

function loadScript(voice: Voice): Promise<void> {
  const cached = scriptPromises.get(voice.id);
  if (cached) return cached;

  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `${import.meta.env.BASE_URL}soundfonts/${voice.file}`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error(`Δεν φορτώθηκε το ηχητικό αρχείο: ${voice.file}`));
    };
    document.head.appendChild(script);
  });

  scriptPromises.set(voice.id, promise);
  promise.catch(() => scriptPromises.delete(voice.id));
  return promise;
}

function loadPreset(voice: Voice): Promise<SoundfontPreset> {
  const cached = presetPromises.get(voice.id);
  if (cached) return cached;

  const promise = loadScript(voice).then(() => {
    const preset = (window as unknown as Record<string, unknown>)[voice.globalVar] as
      | SoundfontPreset
      | undefined;
    if (!preset || !Array.isArray(preset.zones) || preset.zones.length === 0) {
      throw new Error(`Άκυρο ηχητικό preset: ${voice.id}`);
    }
    return preset;
  });

  presetPromises.set(voice.id, promise);
  promise.catch(() => presetPromises.delete(voice.id));
  return promise;
}

export function preloadVoice(voice: Voice): Promise<void> {
  return loadPreset(voice).then(() => undefined);
}

function findZone(preset: SoundfontPreset, midi: number): SoundfontZone {
  for (let i = preset.zones.length - 1; i >= 0; i--) {
    const zone = preset.zones[i];
    const low = zone.keyRangeLow ?? 0;
    const high = zone.keyRangeHigh ?? 127;
    if (low <= midi && high + 1 >= midi) return zone;
  }
  throw new Error('Δεν βρέθηκε δείγμα για αυτή τη νότα.');
}

function decodeZone(zone: SoundfontZone): Promise<AudioBuffer> {
  const cached = zoneBuffers.get(zone);
  if (cached) return cached;
  if (!zone.file) return Promise.reject(new Error('Το δείγμα δεν έχει ηχητικά δεδομένα.'));

  const promise = (async () => {
    const binary = atob(zone.file as string);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return getAudioContext().decodeAudioData(bytes.buffer);
  })();

  zoneBuffers.set(zone, promise);
  promise.catch(() => zoneBuffers.delete(zone));
  return promise;
}

export class DronePlayer {
  private master: GainNode | null = null;
  private current: ActiveVoice | null = null;
  private token = 0;
  private volume = 0.8;
  private fadeMs = 180;
  private semitones = 0;

  onEnded: (() => void) | null = null;

  private ensureGraph(): GainNode {
    const ctx = getAudioContext();
    if (!this.master) {
      this.master = ctx.createGain();
      this.master.gain.value = this.volumeGain();
      this.master.connect(ctx.destination);
    }
    return this.master;
  }

  private volumeGain(): number {
    return Math.pow(Math.max(0, Math.min(1, this.volume)), 1.5) * 0.9;
  }

  setVolume(volume: number) {
    this.volume = volume;
    if (this.master && audioContext) {
      this.master.gain.setTargetAtTime(this.volumeGain(), audioContext.currentTime, 0.02);
    }
  }

  setFade(ms: number) {
    this.fadeMs = Math.max(0, Math.min(1000, ms));
  }

  setTranspose(semitones: number) {
    this.semitones = semitones;
    if (this.current && audioContext) {
      const rate = this.current.baseRate * Math.pow(2, semitones / 12);
      this.current.source.playbackRate.setTargetAtTime(rate, audioContext.currentTime, 0.02);
    }
  }

  private fadeOutCurrent() {
    const active = this.current;
    if (!active || !audioContext) return;
    this.current = null;

    const now = audioContext.currentTime;
    const fade = Math.max(this.fadeMs, 10) / 1000;
    const gain = active.gain.gain;
    try {
      gain.cancelAndHoldAtTime(now);
    } catch {
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(gain.value, now);
    }
    gain.linearRampToValueAtTime(0.0001, now + fade);
    try {
      active.source.stop(now + fade + 0.03);
    } catch {
      // Η πηγή έχει ήδη σταματήσει.
    }
  }

  async play(voice: Voice, midi: number): Promise<void> {
    const requestToken = ++this.token;
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const master = this.ensureGraph();
    this.fadeOutCurrent();

    const preset = await loadPreset(voice);
    const zone = findZone(preset, midi);
    const buffer = await decodeZone(zone);
    if (requestToken !== this.token) return;

    const now = ctx.currentTime;
    const fade = Math.max(this.fadeMs, 10) / 1000;
    const originalPitch = zone.originalPitch ?? 6000;
    const coarseTune = zone.coarseTune ?? 0;
    const fineTune = zone.fineTune ?? 0;
    const baseDetune = originalPitch - 100 * coarseTune - fineTune;
    const baseRate = Math.pow(2, (100 * midi - baseDetune) / 1200);
    const rate = baseRate * Math.pow(2, this.semitones / 12);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.setValueAtTime(rate, now);

    const zoneSampleRate = zone.sampleRate ?? 44100;
    const loopStart = (zone.loopStart ?? 0) / zoneSampleRate;
    const loopEnd = Math.min((zone.loopEnd ?? 0) / zoneSampleRate, buffer.duration);
    if (loopStart >= 1 / zoneSampleRate && loopEnd > loopStart && loopStart < buffer.duration) {
      source.loop = true;
      source.loopStart = loopStart;
      source.loopEnd = loopEnd;
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(voice.trim, now + fade);
    source.connect(gain);
    gain.connect(master);

    const active: ActiveVoice = { source, gain, baseRate };
    this.current = active;

    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      if (this.current === active) {
        this.current = null;
        this.onEnded?.();
      }
    };

    source.start(now, Math.min(Math.max(zone.delay ?? 0, 0), buffer.duration));
  }

  stop() {
    this.token++;
    this.fadeOutCurrent();
  }
}
