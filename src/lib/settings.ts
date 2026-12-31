import { SCALES } from '../data/scales';
import { DEFAULT_VOICE, VOICES } from '../data/voices';
import { MAX_BPM, MIN_BPM } from '../audio/metronome';
import type { Lang } from './i18n';

export type Theme = 'light' | 'dark';

export type Settings = {
  scaleId: string;
  voiceId: string;
  volume: number;
  metroVolume: number;
  transpose: number;
  fadeMs: number;
  bpm: number;
  lang: Lang;
  theme: Theme;
};

export const DEFAULT_SETTINGS: Settings = {
  scaleId: SCALES[0].id,
  voiceId: DEFAULT_VOICE.id,
  volume: 80,
  metroVolume: 70,
  transpose: 0,
  fadeMs: 180,
  bpm: 90,
  lang: 'el',
  theme: 'light',
};

export const MAX_TRANSPOSE = 6;
export const MIN_FADE = 20;
export const MAX_FADE = 600;
const STORAGE_KEY = 'isokratis.settings.v1';

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function readStoredSettings(): Settings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Record<keyof Settings, unknown>>;
    const numberInRange = (
      value: unknown,
      min: number,
      max: number,
      fallback: number,
      decimals = 0,
    ) => {
      if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
      const factor = 10 ** decimals;
      return clamp(Math.round(value * factor) / factor, min, max);
    };

    return {
      scaleId: SCALES.some((scale) => scale.id === parsed.scaleId)
        ? (parsed.scaleId as string)
        : DEFAULT_SETTINGS.scaleId,
      voiceId: VOICES.some((voice) => voice.id === parsed.voiceId)
        ? (parsed.voiceId as string)
        : DEFAULT_SETTINGS.voiceId,
      volume: numberInRange(parsed.volume, 0, 100, DEFAULT_SETTINGS.volume),
      metroVolume: numberInRange(
        parsed.metroVolume,
        0,
        100,
        DEFAULT_SETTINGS.metroVolume,
      ),
      transpose: numberInRange(
        parsed.transpose,
        -MAX_TRANSPOSE,
        MAX_TRANSPOSE,
        DEFAULT_SETTINGS.transpose,
        1,
      ),
      fadeMs: numberInRange(parsed.fadeMs, MIN_FADE, MAX_FADE, DEFAULT_SETTINGS.fadeMs),
      bpm: numberInRange(parsed.bpm, MIN_BPM, MAX_BPM, DEFAULT_SETTINGS.bpm),
      lang: parsed.lang === 'en' ? 'en' : 'el',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: Settings) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Το localStorage μπορεί να είναι απενεργοποιημένο· οι ρυθμίσεις μένουν μόνο στη μνήμη.
  }
}

export function formatHz(hz: number): string {
  const rounded = Math.round(hz * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function formatSemitones(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  if (rounded === 0) return '0';
  const abs = Math.abs(rounded);
  return `${rounded > 0 ? '+' : '−'}${Number.isInteger(abs) ? abs : abs.toFixed(1)}`;
}

export function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}
