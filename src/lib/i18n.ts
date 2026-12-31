import type { Scale, ScaleNote } from '../data/scales';
import type { Voice } from '../data/voices';

export type Lang = 'el' | 'en';

const el = {
  pageTitle: 'Ισοκράτης — Ίσο & Μετρονόμος για Βυζαντινή Ψαλτική',
  tagline: 'Ίσο & μετρονόμος για βυζαντινή ψαλτική',
  about: 'Σχετικά',
  language: 'Γλώσσα',
  nightMode: 'Νυχτερινή λειτουργία',
  dayMode: 'Φωτεινή λειτουργία',

  scalesAria: 'Κλίμακες',
  scalesEyebrow: 'Κλίμακες',
  scalesTitle: 'Ήχοι & κλίμακες',
  scalesSub: 'Οι δέκα κλίμακες της Επιτροπής, έτοιμες για ίσο.',
  scaleGroupAria: 'Επιλογή κλίμακας',
  scaleSelectLabel: 'Κλίμακα',

  stageAria: 'Ίσο',
  activeScale: 'Ενεργή κλίμακα',
  baseLabel: 'Βάση',
  notesWord: 'νότες',
  octavesLabel: '2 οκτάβες',

  statusPlaying: 'Ακούγεται',
  statusLoading: 'Φόρτωση ήχου…',
  statusIdle: 'Σε αναμονή',
  readyTitle: 'Έτοιμο για ίσο',
  readyHint: 'Πάτησε μια νότα για να ξεκινήσει το ίσο.',
  higherOctave: 'μία οκτάβα πάνω',
  semitoneShort: 'ημ.',
  pause: 'Παύση',
  stageFoot:
    'Νότα με αλλοίωση. Το τονικό ύψος αλλάζει με τη «Μεταφορά»· οι συχνότητες δίνονται σε Hz.',
  audioError: 'Κάτι πήγε στραβά με τον ήχο. Δοκίμασε ξανά.',

  bankLowTitle: 'Βασικές νότες',
  bankLowHint: 'Πάτησε ξανά για παύση',
  bankLowAria: 'Βασικές νότες',
  bankBaseTitle: 'Μία οκτάβα πάνω',
  bankBaseHint: '+12 ημιτόνια',
  bankBaseAria: 'Νότες μία οκτάβα πάνω',

  soundAria: 'Ρυθμίσεις ήχου',
  soundEyebrow: 'Ήχος',
  soundTitle: 'Φωνή & τόνος',
  voice: 'Φωνή',
  volume: 'Ένταση',
  transpose: 'Μεταφορά',
  transposeDownOneAria: 'Μείωση κατά 1 ημιτόνιο',
  transposeDownAria: 'Μείωση κατά 0.1 ημιτόνιο',
  transposeResetAria: 'Επαναφορά μεταφοράς',
  transposeUpAria: 'Αύξηση κατά 0.1 ημιτόνιο',
  transposeUpOneAria: 'Αύξηση κατά 1 ημιτόνιο',
  fade: 'Ομαλή μετάβαση',

  metroAria: 'Μετρονόμος',
  metroEyebrow: 'Μετρονόμος',
  metroTitle: 'Ρυθμός',
  metroStartAria: 'Έναρξη μετρονόμου',
  metroStopAria: 'Διακοπή μετρονόμου',
  metroVolume: 'Ένταση μετρονόμου',
  tempoDownAria: 'Μείωση ρυθμού',
  tempoUpAria: 'Αύξηση ρυθμού',
  tempoRangeAria: 'Ρυθμός σε παλμούς ανά λεπτό',

  footerOriginal: 'Πρωτότυπο:',

  close: 'Κλείσιμο',
  aboutTitleA: 'Ένα απλό ίσο,',
  aboutTitleEm: 'φτιαγμένο για ψαλτική.',
  aboutLeadStart:
    'Ο Ισοκράτης κρατά το ίσο και τον ρυθμό, χωρίς περιττά κουμπιά. Διάλεξε κλίμακα, πάτησε μια νότα κι άφησέ την να ακουστεί· ξαναπάτησέ την ή πάτησε ',
  aboutLeadEnd: ' για να σταματήσει.',
  aboutTextStart:
    'Οι κλίμακες, οι συχνότητες και τα δείγματα ήχου προέρχονται από το πρωτότυπο εργαλείο ',
  aboutTextEnd:
    '. Οι κλίμακες ακολουθούν την Επιτροπή (2024) και τα ηχητικά βασίζονται στο WebAudioFont (GPL3).',
  backToDrone: 'Πίσω στο ίσο',
};

type Copy = { [K in keyof typeof el]: string };

const en: Copy = {
  pageTitle: 'Isokratis — Ison & Metronome for Byzantine Chant',
  tagline: 'Ison & metronome for Byzantine chant',
  about: 'About',
  language: 'Language',
  nightMode: 'Night mode',
  dayMode: 'Light mode',

  scalesAria: 'Scales',
  scalesEyebrow: 'Scales',
  scalesTitle: 'Modes & scales',
  scalesSub: 'The ten Committee scales, ready for an ison.',
  scaleGroupAria: 'Choose a scale',
  scaleSelectLabel: 'Scale',

  stageAria: 'Ison',
  activeScale: 'Active scale',
  baseLabel: 'Base',
  notesWord: 'notes',
  octavesLabel: '2 octaves',

  statusPlaying: 'Playing',
  statusLoading: 'Loading sound…',
  statusIdle: 'Idle',
  readyTitle: 'Ready for an ison',
  readyHint: 'Tap a note to start the ison.',
  higherOctave: 'one octave higher',
  semitoneShort: 'st',
  pause: 'Pause',
  stageFoot:
    'Note with alteration. Pitch changes with Transpose; frequencies are shown in Hz.',
  audioError: 'Something went wrong with the audio. Please try again.',

  bankLowTitle: 'Main notes',
  bankLowHint: 'Tap again to pause',
  bankLowAria: 'Main notes',
  bankBaseTitle: 'Higher octave',
  bankBaseHint: '+12 semitones',
  bankBaseAria: 'Notes one octave higher',

  soundAria: 'Sound settings',
  soundEyebrow: 'Sound',
  soundTitle: 'Voice & pitch',
  voice: 'Voice',
  volume: 'Volume',
  transpose: 'Transpose',
  transposeDownOneAria: 'Lower by 1 semitone',
  transposeDownAria: 'Lower by 0.1 semitone',
  transposeResetAria: 'Reset transpose',
  transposeUpAria: 'Raise by 0.1 semitone',
  transposeUpOneAria: 'Raise by 1 semitone',
  fade: 'Smooth fade',

  metroAria: 'Metronome',
  metroEyebrow: 'Metronome',
  metroTitle: 'Tempo',
  metroStartAria: 'Start metronome',
  metroStopAria: 'Stop metronome',
  metroVolume: 'Metronome volume',
  tempoDownAria: 'Decrease tempo',
  tempoUpAria: 'Increase tempo',
  tempoRangeAria: 'Tempo in beats per minute',

  footerOriginal: 'Original:',

  close: 'Close',
  aboutTitleA: 'A simple ison,',
  aboutTitleEm: 'made for chanting.',
  aboutLeadStart:
    'Isokratis holds the ison and the rhythm, with no unnecessary controls. Pick a scale, tap a note and let it sound; tap it again or press ',
  aboutLeadEnd: ' to stop.',
  aboutTextStart: 'The scales, frequencies and audio samples come from the original tool ',
  aboutTextEnd:
    '. The scales follow the 2024 Committee and the sounds are based on WebAudioFont (GPL3).',
  backToDrone: 'Back to the ison',
};

export const COPY: Record<Lang, Copy> = { el, en };

const SCALE_NAMES_EN: Record<string, { title: string; tag: string }> = {
  'a-committee': { title: 'First & Plagal First', tag: 'Committee' },
  'a-didymus': { title: 'First & Plagal First', tag: 'Didymus' },
  'a-trochos': { title: 'First & Plagal First', tag: 'Trochos' },
  'b-chromatic': { title: 'Second Chromatic', tag: 'Committee' },
  'g-enharmonic': { title: 'Third & Grave Enharmonic', tag: 'Committee' },
  'd-legetos': { title: 'Fourth & Legetos', tag: 'Committee' },
  'plb-hard': { title: 'Plagal Second Hard', tag: 'Committee' },
  'barys-diatonic': { title: 'Grave Diatonic', tag: 'Committee' },
  'pld-diatonic': { title: 'Plagal Fourth Diatonic', tag: 'Committee' },
  'pld-chromatic': { title: 'Plagal Fourth Chromatic', tag: 'Committee' },
};

const NOTE_NAMES: Record<string, string> = {
  Ζω: 'Zo',
  Νη: 'Ni',
  Πα: 'Pa',
  Βου: 'Vou',
  Γα: 'Ga',
  Δι: 'Di',
  Κε: 'Ke',
};

const VOICE_NAMES_EN: Record<string, string> = {
  'men-oh': "Melodos Men's 'oh'",
  'men-mm': "Melodos Men's 'mm'",
  'women-oh': "Melodos Women's 'oh'",
  'women-mm': "Melodos Women's 'mm'",
  karampasis: 'Karampasis Daniil',
  choir: 'Choir Aahs Ensemble',
  piano: 'Acoustic Grand Piano',
  violin: 'Strings Violin',
  'organ-1': 'Accordion Organ 1',
  'organ-2': 'Accordion Organ 2',
};

export function scaleTitle(scale: Scale, lang: Lang): string {
  return lang === 'en' ? SCALE_NAMES_EN[scale.id]?.title ?? scale.title : scale.title;
}

export function scaleTag(scale: Scale, lang: Lang): string {
  return lang === 'en' ? SCALE_NAMES_EN[scale.id]?.tag ?? scale.tag : scale.tag;
}

export function noteLabel(note: ScaleNote, lang: Lang): string {
  if (lang === 'el') return note.label;
  return note.label
    .replaceAll('΄', "'")
    .replace(/Ζω|Νη|Πα|Βου|Γα|Δι|Κε/g, (name) => NOTE_NAMES[name] ?? name);
}

export function voiceName(voice: Voice, lang: Lang): string {
  return lang === 'en' ? VOICE_NAMES_EN[voice.id] ?? voice.name : voice.name;
}

export function voiceLabel(voice: Voice, lang: Lang): string {
  return `${voice.label.slice(0, 4)}${voiceName(voice, lang)}`;
}
