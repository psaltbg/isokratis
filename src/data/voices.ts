export type Voice = {
  id: string;
  label: string;
  name: string;
  file: string;
  globalVar: string;
  trim: number;
};

// The ten voices shipped with the original melodos.com/isokratis player.
export const VOICES: Voice[] = [
  {
    id: 'men-oh',
    label: '01. Μελωδού Ανδρική οα',
    name: 'Μελωδού Ανδρική οα',
    file: '01-melodos_men_oh.js',
    globalVar: '_tone_melodos_men_oh',
    trim: 1,
  },
  {
    id: 'men-mm',
    label: '02. Μελωδού Ανδρική μμ',
    name: 'Μελωδού Ανδρική μμ',
    file: '02-melodos_men_mm.js',
    globalVar: '_tone_melodos_men_mm',
    trim: 1,
  },
  {
    id: 'women-oh',
    label: '03. Μελωδού Γυναικεία οα',
    name: 'Μελωδού Γυναικεία οα',
    file: '03-melodos_women_oh_w.js',
    globalVar: '_tone_melodos_women_oh_w',
    trim: 1.05,
  },
  {
    id: 'women-mm',
    label: '04. Μελωδού Γυναικεία μμ',
    name: 'Μελωδού Γυναικεία μμ',
    file: '04-melodos_women_mm_w.js',
    globalVar: '_tone_melodos_women_mm_w',
    trim: 1.05,
  },
  {
    id: 'karampasis',
    label: '10. Καραμπάσης Δανιήλ',
    name: 'Καραμπάσης Δανιήλ',
    file: '05-karampasis_sf_file.js',
    globalVar: '_tone_karampasis_sf_file',
    trim: 0.8,
  },
  {
    id: 'choir',
    label: '21. Σύνολα Choir Aahs',
    name: 'Σύνολα Choir Aahs',
    file: '06-0521_FluidR3_GM_sf2_file.js',
    globalVar: '_tone_0521_FluidR3_GM_sf2_file',
    trim: 0.9,
  },
  {
    id: 'piano',
    label: '30. Acoustic Grand Piano',
    name: 'Acoustic Grand Piano',
    file: '07-0000_Aspirin_sf2_file.js',
    globalVar: '_tone_0000_Aspirin_sf2_file',
    trim: 2.2,
  },
  {
    id: 'violin',
    label: '32. Strings Violin',
    name: 'Strings Violin',
    file: '08-0400_FluidR3_GM_sf2_file.js',
    globalVar: '_tone_0400_FluidR3_GM_sf2_file',
    trim: 0.75,
  },
  {
    id: 'organ-1',
    label: '70. Accordion Organ 1',
    name: 'Accordion Organ 1',
    file: '09-0211_FluidR3_GM_sf2_file.js',
    globalVar: '_tone_0211_FluidR3_GM_sf2_file',
    trim: 1,
  },
  {
    id: 'organ-2',
    label: '71. Accordion Organ 2',
    name: 'Accordion Organ 2',
    file: '10-0212_GeneralUserGS_sf2_file.js',
    globalVar: '_tone_0212_GeneralUserGS_sf2_file',
    trim: 1,
  },
];

export const DEFAULT_VOICE = VOICES[0];

export function getVoice(id: string): Voice {
  return VOICES.find((v) => v.id === id) ?? DEFAULT_VOICE;
}
