import { ChevronDown } from 'lucide-react';
import type { Scale, ScaleNote } from '../data/scales';
import { COPY, noteLabel, type Lang } from '../lib/i18n';
import { formatHz } from '../lib/settings';

export type PlaybackStatus = 'idle' | 'loading' | 'playing';
export type Bank = 'base' | 'low';

type NoteBankProps = {
  scale: Scale;
  bank: Bank;
  lang: Lang;
  activeKey: string | null;
  status: PlaybackStatus;
  onPick: (note: ScaleNote, lower: boolean) => void;
};

export function NoteBank({ scale, bank, lang, activeKey, status, onPick }: NoteBankProps) {
  const isMain = bank === 'low';
  const t = COPY[lang];
  // Ο Τροχός κρατά τα δύο διαχωριστικά του σε πλέγμα 4 στηλών, όπως στο πρωτότυπο.
  const cells: (ScaleNote | null)[] =
    scale.id === 'a-trochos'
      ? scale.notes
      : scale.notes.filter((note): note is ScaleNote => note !== null);

  const title = isMain ? t.bankLowTitle : t.bankBaseTitle;
  const hint = isMain ? t.bankLowHint : t.bankBaseHint;

  const grid = (
    <div className={`note-grid cols-${scale.columns}`}>
      {cells.map((note, cellIndex) => {
        if (!note) {
          return (
            <span key={`sep-${cellIndex}`} className="pad-sep" aria-hidden="true">
              <i />
            </span>
          );
        }

        const key = `${bank}-${note.index}`;
        const isActive = activeKey === key;
        const hz = isMain ? note.hz / 2 : note.hz;
        const label = noteLabel(note, lang);
        const aria = [label, isMain ? '' : t.higherOctave, `${formatHz(hz)} Hertz`]
          .filter(Boolean)
          .join(', ');

        return (
          <button
            key={note.index}
            type="button"
            className={`note-pad${note.altered ? ' is-altered' : ''}${isActive ? ' is-active' : ''}`}
            aria-pressed={isActive}
            aria-label={aria}
            onClick={() => onPick(note, isMain)}
          >
            {isActive && (
              <span
                className={`pad-live${status === 'loading' ? ' is-loading' : ''}`}
                aria-hidden="true"
              >
                <i />
                <i />
                <i />
              </span>
            )}
            <span className="pad-glyph" aria-hidden="true">
              {note.glyph}
            </span>
            <span className="pad-ftora" aria-hidden="true">
              {note.ftora}
            </span>
            <span className="pad-hz">{formatHz(hz)} Hz</span>
          </button>
        );
      })}
    </div>
  );

  if (isMain) {
    return (
      <section className="bank bank-main" aria-label={t.bankLowAria}>
        <div className="bank-head">
          <h3>{title}</h3>
          <span className="bank-hint">{hint}</span>
        </div>
        {grid}
      </section>
    );
  }

  return (
    <details className="bank bank-base">
      <summary className="bank-head bank-toggle">
        <span className="bank-title">{title}</span>
        <span className="bank-toggle-meta">
          <span className="bank-hint">{hint}</span>
          <ChevronDown size={15} className="bank-chevron" aria-hidden="true" />
        </span>
      </summary>
      {grid}
    </details>
  );
}
