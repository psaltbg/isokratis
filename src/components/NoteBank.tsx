import type { Scale, ScaleNote } from '../data/scales';
import { formatHz } from '../lib/settings';

export type PlaybackStatus = 'idle' | 'loading' | 'playing';
export type Bank = 'base' | 'low';

type NoteBankProps = {
  scale: Scale;
  bank: Bank;
  activeKey: string | null;
  status: PlaybackStatus;
  onPick: (note: ScaleNote, lower: boolean) => void;
};

export function NoteBank({ scale, bank, activeKey, status, onPick }: NoteBankProps) {
  const lower = bank === 'low';
  // Ο Τροχός κρατά τα δύο διαχωριστικά του σε πλέγμα 4 στηλών, όπως στο πρωτότυπο.
  const cells: (ScaleNote | null)[] =
    scale.id === 'a-trochos'
      ? scale.notes
      : scale.notes.filter((note): note is ScaleNote => note !== null);

  return (
    <section className={`bank bank-${bank}`} aria-label={lower ? 'Νότες μία οκτάβα κάτω' : 'Βασικές νότες'}>
      <div className="bank-head">
        <h3>{lower ? 'Μία οκτάβα κάτω' : 'Βασικές νότες'}</h3>
        <span className="bank-hint">{lower ? '−12 ημιτόνια' : 'Πάτησε ξανά για παύση'}</span>
      </div>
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
          const hz = lower ? note.hz / 2 : note.hz;

          return (
            <button
              key={note.index}
              type="button"
              className={`note-pad${note.altered ? ' is-altered' : ''}${isActive ? ' is-active' : ''}`}
              aria-pressed={isActive}
              aria-label={`${note.label}${lower ? ', μία οκτάβα κάτω' : ''}, ${formatHz(hz)} Hertz`}
              onClick={() => onPick(note, lower)}
            >
              {lower && (
                <span className="pad-octave" aria-hidden="true">
                  8vb
                </span>
              )}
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
              <span className="pad-label">{note.label}</span>
              <span className="pad-hz">{formatHz(hz)} Hz</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
