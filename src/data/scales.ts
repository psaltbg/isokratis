// Derived from melodos.com/isokratis/klimakes_melodou (klimakes_202401).
export type ScaleNote = {
  index: number;
  glyph: string;
  ftora: string;
  label: string;
  hz: number;
  midi: number;
  altered: boolean;
};

export type Scale = {
  id: string;
  title: string;
  tag: string;
  icon: string;
  baseHz: number;
  columns: number;
  notes: (ScaleNote | null)[];
};

const BASE_SCALES: Scale[] = [
  {
    id: "a-committee",
    title: "Α & πλΑ",
    tag: "Επιτροπής",
    icon: "큸",
    baseHz: 237,
    columns: 5,
    notes: [
      { index: 0, glyph: "큢", ftora: "큔", label: "Ζω", hz: 237.0, midi: 58.2886, altered: false },
      { index: 1, glyph: "큣", ftora: "큕", label: "Νη", hz: 255.96, midi: 59.621, altered: false },
      { index: 2, glyph: "큤", ftora: "큖", label: "Πα", hz: 287.95, midi: 61.6601, altered: false },
      { index: 3, glyph: "큥", ftora: "큗", label: "Βου", hz: 316.0, midi: 63.2692, altered: false },
      { index: 4, glyph: "큦", ftora: "큘", label: "Γα", hz: 341.28, midi: 64.6015, altered: false },
      { index: 5, glyph: "큧", ftora: "큙", label: "Δι", hz: 383.94, midi: 66.6406, altered: false },
      { index: 6, glyph: "큨", ftora: "큚", label: "Κε", hz: 431.93, midi: 68.6797, altered: false },
      { index: 7, glyph: "큢'타", ftora: "큘", label: "Ζω΄*", hz: 455.04, midi: 69.582, altered: true },
      { index: 8, glyph: "큢'", ftora: "큗", label: "Ζω΄", hz: 474.02, midi: 70.2893, altered: false },
      { index: 9, glyph: "큣'", ftora: "큕", label: "Νη΄", hz: 511.94, midi: 71.6217, altered: false },
    ],
  },
  {
    id: "a-didymus",
    title: "Α & πλΑ",
    tag: "Διδύμου",
    icon: "큸διδ",
    baseHz: 240,
    columns: 5,
    notes: [
      { index: 0, glyph: "큢", ftora: "큔", label: "Ζω", hz: 240.0, midi: 58.5064, altered: false },
      { index: 1, glyph: "큣", ftora: "큕", label: "Νη", hz: 256.01, midi: 59.6242, altered: false },
      { index: 2, glyph: "큤", ftora: "큖", label: "Πα", hz: 288.01, midi: 61.6633, altered: false },
      { index: 3, glyph: "큥", ftora: "큗", label: "Βου", hz: 320.01, midi: 63.4872, altered: false },
      { index: 4, glyph: "큦", ftora: "큘", label: "Γα", hz: 341.35, midi: 64.605, altered: false },
      { index: 5, glyph: "큧", ftora: "큙", label: "Δι", hz: 384.02, midi: 66.6441, altered: false },
      { index: 6, glyph: "큨", ftora: "큚", label: "Κε", hz: 432.02, midi: 68.6832, altered: false },
      { index: 7, glyph: "큢'타", ftora: "큘", label: "Ζω΄*", hz: 461.36, midi: 69.8206, altered: true },
      { index: 8, glyph: "큢'", ftora: "큗", label: "Ζω΄", hz: 480.04, midi: 70.5079, altered: false },
      { index: 9, glyph: "큣'", ftora: "큕", label: "Νη΄", hz: 512.06, midi: 71.6257, altered: false },
    ],
  },
  {
    id: "a-trochos",
    title: "Α & πλΑ",
    tag: "Τροχός",
    icon: "큸Τρο",
    baseHz: 192,
    columns: 4,
    notes: [
      { index: 0, glyph: "큖", ftora: "큧", label: "Δι", hz: 192.0, midi: 54.6432, altered: true },
      { index: 1, glyph: "큗", ftora: "큨", label: "Κε", hz: 210.7, midi: 56.2523, altered: false },
      null,
      { index: 2, glyph: "큢", ftora: "큘", label: "Ζω", hz: 227.56, midi: 57.5847, altered: false },
      { index: 3, glyph: "큣", ftora: "큕", label: "Νη", hz: 256.0, midi: 59.6238, altered: false },
      { index: 4, glyph: "큤", ftora: "큖", label: "Πα", hz: 288.0, midi: 61.6629, altered: true },
      { index: 5, glyph: "큥", ftora: "큗", label: "Βου", hz: 316.05, midi: 63.272, altered: false },
      { index: 6, glyph: "큦", ftora: "큘", label: "Γα", hz: 341.34, midi: 64.6043, altered: false },
      { index: 7, glyph: "큧", ftora: "큙", label: "Δι", hz: 384.0, midi: 66.6434, altered: false },
      { index: 8, glyph: "큨", ftora: "큚", label: "Κε", hz: 432.0, midi: 68.6825, altered: true },
      null,
      { index: 9, glyph: "큢'", ftora: "큗", label: "Ζω΄", hz: 474.08, midi: 70.2916, altered: false },
      { index: 10, glyph: "큣'", ftora: "큘", label: "Νη΄", hz: 512.01, midi: 71.624, altered: false },
      { index: 11, glyph: "큤'", ftora: "큙", label: "Πα΄", hz: 576.01, midi: 73.6631, altered: false },
      { index: 12, glyph: "큥'", ftora: "큚", label: "Βου΄", hz: 648.01, midi: 75.7022, altered: true },
    ],
  },
  {
    id: "b-chromatic",
    title: "Β Χρωματικός",
    tag: "Επιτροπής",
    icon: "큹",
    baseHz: 256,
    columns: 5,
    notes: [
      { index: 0, glyph: "큣", ftora: "큜", label: "Νη", hz: 256.0, midi: 59.6237, altered: false },
      { index: 1, glyph: "큤", ftora: "큝", label: "Πα", hz: 276.48, midi: 60.9561, altered: false },
      { index: 2, glyph: "큥", ftora: "큜", label: "Βου", hz: 316.04, midi: 63.2715, altered: false },
      { index: 3, glyph: "큦", ftora: "큝", label: "Γα", hz: 341.33, midi: 64.6039, altered: false },
      { index: 4, glyph: "큧", ftora: "큜", label: "Δι", hz: 383.99, midi: 66.643, altered: false },
      { index: 5, glyph: "큨", ftora: "큝", label: "Κε", hz: 414.71, midi: 67.9753, altered: false },
      null,
      { index: 6, glyph: "큢'", ftora: "큜", label: "Ζω΄", hz: 474.06, midi: 70.2907, altered: false },
    ],
  },
  {
    id: "g-enharmonic",
    title: "Γ & Βαρύ Εναρμόνιο",
    tag: "Επιτροπής",
    icon: "킆킓",
    baseHz: 256,
    columns: 5,
    notes: [
      { index: 0, glyph: "큣", ftora: "큘", label: "Νη", hz: 256.0, midi: 59.6237, altered: false },
      { index: 1, glyph: "큤", ftora: "큖", label: "Πα", hz: 288.0, midi: 61.6628, altered: false },
      { index: 2, glyph: "큥", ftora: "큗", label: "Βου", hz: 324.0, midi: 63.7019, altered: false },
      { index: 3, glyph: "큦", ftora: "큘", label: "Γα", hz: 341.33, midi: 64.6042, altered: false },
      { index: 4, glyph: "큧", ftora: "큙", label: "Δι", hz: 384.0, midi: 66.6433, altered: false },
      { index: 5, glyph: "큨", ftora: "큚", label: "Κε", hz: 432.0, midi: 68.6824, altered: false },
      null,
      { index: 6, glyph: "큢'", ftora: "큘", label: "Ζω΄", hz: 455.11, midi: 69.5847, altered: false },
    ],
  },
  {
    id: "d-legetos",
    title: "Δ & Λέγετος",
    tag: "Επιτροπής",
    icon: "큼",
    baseHz: 237,
    columns: 5,
    notes: [
      { index: 0, glyph: "큢", ftora: "큔", label: "Ζω", hz: 237.0, midi: 58.2886, altered: false },
      { index: 1, glyph: "큣", ftora: "큕", label: "Νη", hz: 255.96, midi: 59.621, altered: false },
      { index: 2, glyph: "큤", ftora: "큖", label: "Πα", hz: 287.95, midi: 61.6601, altered: false },
      { index: 3, glyph: "큥", ftora: "큗", label: "Βου", hz: 316.0, midi: 63.2692, altered: false },
      { index: 4, glyph: "큦", ftora: "큘", label: "Γα", hz: 341.28, midi: 64.6015, altered: false },
      { index: 5, glyph: "큧", ftora: "큙", label: "Δι", hz: 383.94, midi: 66.6406, altered: false },
      { index: 6, glyph: "큨", ftora: "큚", label: "Κε", hz: 438.88, midi: 68.956, altered: false },
      { index: 7, glyph: "큢'타", ftora: "큘", label: "Ζω΄*", hz: 457.19, midi: 69.6633, altered: true },
      { index: 8, glyph: "큢'", ftora: "큗", label: "Ζω΄", hz: 474.01, midi: 70.289, altered: false },
      { index: 9, glyph: "큣'", ftora: "큘", label: "Νη΄", hz: 511.93, midi: 71.6214, altered: false },
    ],
  },
  {
    id: "plb-hard",
    title: "πλΒ Σκληρός",
    tag: "Επιτροπής",
    icon: "킂",
    baseHz: 256,
    columns: 5,
    notes: [
      { index: 0, glyph: "큣", ftora: "큟", label: "Νη", hz: 256.0, midi: 59.6237, altered: false },
      { index: 1, glyph: "큤", ftora: "큞", label: "Πα", hz: 288.0, midi: 61.6628, altered: false },
      { index: 2, glyph: "큥", ftora: "큟", label: "Βου", hz: 303.41, midi: 62.5651, altered: false },
      { index: 3, glyph: "큦", ftora: "큞", label: "Γα", hz: 368.64, midi: 65.9365, altered: false },
      { index: 4, glyph: "큧", ftora: "큟", label: "Δι", hz: 384.01, midi: 66.6438, altered: false },
      { index: 5, glyph: "큨", ftora: "큞", label: "Κε", hz: 432.01, midi: 68.6829, altered: false },
      { index: 6, glyph: "큢'", ftora: "큟", label: "Ζω΄", hz: 455.13, midi: 69.5852, altered: false },
      { index: 7, glyph: "큣'", ftora: "큞", label: "Νη΄", hz: 552.98, midi: 72.9567, altered: false },
    ],
  },
  {
    id: "barys-diatonic",
    title: "Βαρύς Διατονικός",
    tag: "Επιτροπής",
    icon: "킅",
    baseHz: 237,
    columns: 5,
    notes: [
      { index: 0, glyph: "큢", ftora: "큔", label: "Ζω", hz: 237.0, midi: 58.2886, altered: false },
      { index: 1, glyph: "큣", ftora: "큕", label: "Νη", hz: 255.96, midi: 59.621, altered: false },
      { index: 2, glyph: "큤", ftora: "큖", label: "Πα", hz: 287.95, midi: 61.6601, altered: false },
      { index: 3, glyph: "큥", ftora: "큗", label: "Βου", hz: 316.0, midi: 63.2692, altered: false },
      { index: 4, glyph: "큦", ftora: "큘", label: "Γα", hz: 355.5, midi: 65.3083, altered: false },
      { index: 5, glyph: "큧", ftora: "큙", label: "Δι", hz: 383.94, midi: 66.6406, altered: false },
      { index: 6, glyph: "큨", ftora: "큚", label: "Κε", hz: 449.94, midi: 69.3868, altered: false },
      { index: 7, glyph: "큢", ftora: "큗", label: "Ζω", hz: 473.97, midi: 70.2875, altered: false },
    ],
  },
  {
    id: "pld-diatonic",
    title: "πλΔ Διατονικός",
    tag: "Επιτροπής",
    icon: "킇",
    baseHz: 256,
    columns: 5,
    notes: [
      { index: 0, glyph: "큣", ftora: "큕", label: "Νη", hz: 256.0, midi: 59.6237, altered: false },
      { index: 1, glyph: "큤", ftora: "큖", label: "Πα", hz: 292.63, midi: 61.9391, altered: false },
      { index: 2, glyph: "큥", ftora: "큗", label: "Βου", hz: 321.14, midi: 63.5482, altered: false },
      { index: 3, glyph: "큦", ftora: "큘", label: "Γα", hz: 342.56, midi: 64.666, altered: false },
      { index: 4, glyph: "큧", ftora: "큙", label: "Δι", hz: 385.38, midi: 66.7051, altered: false },
      { index: 5, glyph: "큨", ftora: "큚", label: "Κε", hz: 433.55, midi: 68.7442, altered: false },
      { index: 6, glyph: "큢'타", ftora: "큘", label: "Ζω΄*", hz: 456.74, midi: 69.6465, altered: true },
      { index: 7, glyph: "큢'", ftora: "큗", label: "Ζω΄", hz: 475.79, midi: 70.3538, altered: false },
    ],
  },
  {
    id: "pld-chromatic",
    title: "πλΔ Χρωματικός",
    tag: "Επιτροπής",
    icon: "킇퀻",
    baseHz: 256,
    columns: 5,
    notes: [
      { index: 0, glyph: "큣", ftora: "큞", label: "Νη", hz: 256.0, midi: 59.6237, altered: false },
      { index: 1, glyph: "큤", ftora: "큟", label: "Πα", hz: 269.7, midi: 60.526, altered: false },
      { index: 2, glyph: "큥", ftora: "큞", label: "Βου", hz: 327.68, midi: 63.8974, altered: false },
      { index: 3, glyph: "큦", ftora: "큟", label: "Γα", hz: 341.34, midi: 64.6047, altered: false },
      { index: 4, glyph: "큧", ftora: "큞", label: "Δι", hz: 384.01, midi: 66.6438, altered: false },
      { index: 5, glyph: "큨", ftora: "큟", label: "Κε", hz: 404.56, midi: 67.5461, altered: false },
      { index: 6, glyph: "큢'", ftora: "큞", label: "Ζω΄", hz: 491.54, midi: 70.9176, altered: false },
      { index: 7, glyph: "큣'", ftora: "큟", label: "Νη΄", hz: 512.03, midi: 71.6249, altered: false },
    ],
  },
];

function withLowNotes(scale: Scale): Scale {
  const lowest = (label: string) =>
    scale.notes
      .filter((note): note is ScaleNote => note !== null && note.label === label)
      .reduce((a, b) => (a.hz <= b.hz ? a : b));

  const low = (note: ScaleNote, index: number): ScaleNote => ({
    ...note,
    index,
    hz: note.hz / 2,
    midi: note.midi - 12,
  });

  return {
    ...scale,
    notes: [low(lowest('Δι'), -2), low(lowest('Κε'), -1), ...scale.notes],
  };
}

export const SCALES: Scale[] = BASE_SCALES.map(withLowNotes);
