import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  ArrowUpDown,
  AudioLines,
  ChevronDown,
  Info,
  Minus,
  Music2,
  Play,
  Plus,
  Square,
  Volume2,
  Waves,
} from 'lucide-react';
import { SCALES, type ScaleNote } from './data/scales';
import { VOICES, getVoice } from './data/voices';
import { DronePlayer, preloadVoice } from './audio/soundfont';
import { MAX_BPM, METRONOME_BEATS, Metronome, MIN_BPM } from './audio/metronome';
import { NoteBank, type PlaybackStatus } from './components/NoteBank';
import { AboutDialog } from './components/AboutDialog';
import {
  MAX_FADE,
  MAX_TRANSPOSE,
  MIN_FADE,
  clamp,
  errorMessage,
  formatHz,
  formatSemitones,
  readStoredSettings,
  saveSettings,
  type Settings,
} from './lib/settings';

type ActiveNote = {
  key: string;
  note: ScaleNote;
  lower: boolean;
  midi: number;
};

type CssVars = CSSProperties & { '--pct'?: string };

type RangeFieldProps = {
  id: string;
  label: string;
  icon: ReactNode;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
};

function RangeField({ id, label, icon, value, min, max, step, display, onChange }: RangeFieldProps) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="field">
      <div className="field-row">
        <label className="field-label" htmlFor={id}>
          {icon}
          {label}
        </label>
        <output className="field-value" htmlFor={id}>
          {display}
        </output>
      </div>
      <input
        id={id}
        className="range"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ '--pct': `${pct}%` } as CssVars}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

export default function App() {
  const [settings, setSettings] = useState<Settings>(readStoredSettings);
  const [active, setActive] = useState<ActiveNote | null>(null);
  const [status, setStatus] = useState<PlaybackStatus>('idle');
  const [audioError, setAudioError] = useState<string | null>(null);
  const [beat, setBeat] = useState(-1);
  const [metroOn, setMetroOn] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  const [player] = useState(() => new DronePlayer());
  const [metronome] = useState(() => new Metronome(setBeat));
  const requestRef = useRef(0);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const scale = SCALES.find((item) => item.id === settings.scaleId) ?? SCALES[0];
  const voice = getVoice(settings.voiceId);
  const playableNotes = scale.notes.filter((note): note is ScaleNote => note !== null);
  const activeHz = active
    ? (active.note.hz / (active.lower ? 2 : 1)) * Math.pow(2, settings.transpose / 12)
    : null;
  const statusText =
    status === 'playing' ? 'Ακούγεται' : status === 'loading' ? 'Φόρτωση ήχου…' : 'Σε αναμονή';
  const metroPct = ((settings.bpm - MIN_BPM) / (MAX_BPM - MIN_BPM)) * 100;

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    player.setVolume(settings.volume / 100);
    player.setFade(settings.fadeMs);
    player.setTranspose(settings.transpose);
  }, [player, settings.volume, settings.fadeMs, settings.transpose]);

  useEffect(() => {
    void preloadVoice(voice).catch(() => undefined);
  }, [voice]);

  useEffect(() => {
    player.onEnded = () => {
      requestRef.current++;
      setActive(null);
      setStatus('idle');
    };
    return () => {
      player.onEnded = null;
    };
  }, [player]);

  useEffect(() => {
    metronome.setBpm(settings.bpm);
  }, [metronome, settings.bpm]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (aboutOpen && !dialog.open) dialog.showModal();
    else if (!aboutOpen && dialog.open) dialog.close();
  }, [aboutOpen]);

  const failPlayback = (request: number, error: unknown) => {
    if (requestRef.current !== request) return;
    setActive(null);
    setStatus('idle');
    setAudioError(errorMessage(error));
  };

  async function handleNote(note: ScaleNote, lower: boolean) {
    const key = `${lower ? 'low' : 'base'}-${note.index}`;
    if (active?.key === key) {
      pauseAll();
      return;
    }

    const request = ++requestRef.current;
    setActive({ key, note, lower, midi: note.midi - (lower ? 12 : 0) });
    setStatus('loading');
    setAudioError(null);

    try {
      await player.play(voice, note.midi - (lower ? 12 : 0));
      if (requestRef.current === request) setStatus('playing');
    } catch (error) {
      failPlayback(request, error);
    }
  }

  function pauseAll() {
    requestRef.current++;
    player.stop();
    setActive(null);
    setStatus('idle');
    setAudioError(null);
  }

  function handleScaleSelect(scaleId: string) {
    if (scaleId === settings.scaleId) return;
    requestRef.current++;
    player.stop();
    setActive(null);
    setStatus('idle');
    setAudioError(null);
    setSettings((previous) => ({ ...previous, scaleId }));
  }

  async function handleVoiceChange(voiceId: string) {
    setSettings((previous) => ({ ...previous, voiceId }));
    if (!active) return;

    const request = ++requestRef.current;
    setStatus('loading');
    setAudioError(null);
    try {
      await player.play(getVoice(voiceId), active.midi);
      if (requestRef.current === request) setStatus('playing');
    } catch (error) {
      failPlayback(request, error);
    }
  }

  function handleTranspose(value: number) {
    const next = clamp(value, -MAX_TRANSPOSE, MAX_TRANSPOSE);
    player.setTranspose(next);
    setSettings((previous) => ({ ...previous, transpose: next }));
  }

  function handleBpm(value: number) {
    const next = clamp(value, MIN_BPM, MAX_BPM);
    metronome.setBpm(next);
    setSettings((previous) => ({ ...previous, bpm: next }));
  }

  function toggleMetronome() {
    if (metronome.isRunning) {
      metronome.stop();
      setMetroOn(false);
      return;
    }
    try {
      metronome.setBpm(settings.bpm);
      metronome.start();
      setMetroOn(true);
    } catch (error) {
      setAudioError(errorMessage(error));
    }
  }

  const pickNote = (note: ScaleNote, lower: boolean) => {
    void handleNote(note, lower);
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <span className="byz">{'\uD062'}</span>
            <i />
          </div>
          <div className="brand-copy">
            <h1>ΙΣΟΚΡΑΤΗΣ</h1>
            <p>Ίσο &amp; μετρονόμος για βυζαντινή ψαλτική</p>
          </div>
        </div>
        <button type="button" className="ghost-btn" onClick={() => setAboutOpen(true)}>
          <Info size={17} />
          Σχετικά
        </button>
      </header>

      <main className="layout">
        <aside className="panel scales" aria-label="Κλίμακες">
          <div className="panel-head">
            <p className="eyebrow">Κλίμακες</p>
            <h2>Ήχοι &amp; κλίμακες</h2>
            <p className="panel-sub">Οι δέκα κλίμακες της Επιτροπής, έτοιμες για ίσο.</p>
          </div>
          <div className="scale-list" role="group" aria-label="Επιλογή κλίμακας">
            {SCALES.map((item, index) => {
              const selected = item.id === scale.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="scale-item"
                  aria-pressed={selected}
                  onClick={() => handleScaleSelect(item.id)}
                >
                  <span className="scale-item-icon" aria-hidden="true">
                    <span className="byz">{item.icon[0]}</span>
                    {item.icon.length > 1 && (
                      <span className="scale-item-suffix">{item.icon.slice(1)}</span>
                    )}
                  </span>
                  <span className="scale-item-text">
                    <span className="scale-item-title">{item.title}</span>
                    <span className="scale-item-tag">{item.tag}</span>
                  </span>
                  <span className="scale-item-num" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="panel stage" aria-label="Ίσο">
          <div className="stage-head">
            <div>
              <p className="eyebrow">Ενεργή κλίμακα</p>
              <h2 className="stage-title">
                {scale.title} <em>{scale.tag}</em>
              </h2>
              <p className="stage-sub">
                Βάση <strong>{scale.baseHz} Hz</strong> · {playableNotes.length} νότες · 2 οκτάβες
              </p>
            </div>
            <div className="scale-seal" aria-hidden="true">
              <span className="byz">{scale.icon[0]}</span>
              {scale.icon.length > 1 && <span>{scale.icon.slice(1)}</span>}
            </div>
          </div>

          <div
            className={`now-card${active ? ' is-active' : ''}${
              status === 'loading' ? ' is-loading' : ''
            }`}
          >
            <div className="now-orb" aria-hidden="true">
              {active ? <span className="byz">{active.note.glyph}</span> : <AudioLines size={34} strokeWidth={1.7} />}
            </div>
            <div className="now-copy" aria-live="polite">
              <span className={`status status-${status}`}>
                <i />
                {statusText}
              </span>
              <div className="now-title">{active ? active.note.label : 'Έτοιμο για ίσο'}</div>
              <p className="now-meta">
                {active ? (
                  <>
                    <strong>{formatHz(activeHz ?? 0)} Hz</strong> · {voice.name}
                    {active.lower ? ' · μία οκτάβα κάτω' : ''}
                    {settings.transpose !== 0
                      ? ` · ${formatSemitones(settings.transpose)} ημ.`
                      : ''}
                  </>
                ) : (
                  'Πάτησε μια νότα για να ξεκινήσει το ίσο.'
                )}
              </p>
            </div>
            <button type="button" className="pause-btn" onClick={pauseAll} disabled={!active}>
              <Square size={12} fill="currentColor" />
              Παύση
            </button>
          </div>

          {audioError && (
            <p className="audio-error" role="alert">
              {audioError}
            </p>
          )}

          <div className="banks">
            <NoteBank
              scale={scale}
              bank="base"
              activeKey={active?.key ?? null}
              status={status}
              onPick={pickNote}
            />
            <NoteBank
              scale={scale}
              bank="low"
              activeKey={active?.key ?? null}
              status={status}
              onPick={pickNote}
            />
          </div>

          <p className="stage-foot">
            <span aria-hidden="true">*</span> Νότα με αλλοίωση. Το τονικό ύψος αλλάζει με τη
            «Μεταφορά»· οι συχνότητες δίνονται σε Hz.
          </p>
        </section>

        <div className="side">
          <section className="panel sound" aria-label="Ρυθμίσεις ήχου">
            <div className="panel-head">
              <p className="eyebrow">Ήχος</p>
              <h2>Φωνή &amp; τόνος</h2>
            </div>

            <div className="fields">
              <div className="field">
                <label className="field-label" htmlFor="voice">
                  <Music2 size={15} />
                  Φωνή
                </label>
                <div className="select-shell">
                  <select
                    id="voice"
                    value={settings.voiceId}
                    onChange={(event) => {
                      void handleVoiceChange(event.target.value);
                    }}
                  >
                    {VOICES.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={16} aria-hidden="true" />
                </div>
              </div>

              <RangeField
                id="volume"
                label="Ένταση"
                icon={<Volume2 size={15} />}
                value={settings.volume}
                min={0}
                max={100}
                step={1}
                display={`${settings.volume}%`}
                onChange={(value) => setSettings((previous) => ({ ...previous, volume: value }))}
              />

              <div className="field">
                <div className="field-row">
                  <span className="field-label">
                    <ArrowUpDown size={15} />
                    Μεταφορά
                  </span>
                  <span className="field-hint">−6 έως +6 ημιτόνια</span>
                </div>
                <div className="transpose-stepper">
                  <button
                    type="button"
                    className="step-btn"
                    aria-label="Μείωση κατά ένα ημιτόνιο"
                    disabled={settings.transpose <= -MAX_TRANSPOSE}
                    onClick={() => handleTranspose(settings.transpose - 1)}
                  >
                    <Minus size={17} />
                  </button>
                  <output className="transpose-value" aria-live="polite">
                    {formatSemitones(settings.transpose)} <small>ημ.</small>
                  </output>
                  <button
                    type="button"
                    className="step-btn"
                    aria-label="Αύξηση κατά ένα ημιτόνιο"
                    disabled={settings.transpose >= MAX_TRANSPOSE}
                    onClick={() => handleTranspose(settings.transpose + 1)}
                  >
                    <Plus size={17} />
                  </button>
                </div>
              </div>

              <RangeField
                id="fade"
                label="Ομαλή μετάβαση"
                icon={<Waves size={15} />}
                value={settings.fadeMs}
                min={MIN_FADE}
                max={MAX_FADE}
                step={10}
                display={`${settings.fadeMs} ms`}
                onChange={(value) => setSettings((previous) => ({ ...previous, fadeMs: value }))}
              />
            </div>
          </section>

          <section className={`panel metro${metroOn ? ' is-on' : ''}`} aria-label="Μετρονόμος">
            <div className="metro-head">
              <div className="panel-head">
                <p className="eyebrow">Μετρονόμος</p>
                <h2>Ρυθμός</h2>
              </div>
              <button
                type="button"
                className={`metro-toggle${metroOn ? ' is-on' : ''}`}
                aria-label={metroOn ? 'Διακοπή μετρονόμου' : 'Έναρξη μετρονόμου'}
                aria-pressed={metroOn}
                onClick={toggleMetronome}
              >
                {metroOn ? <Square size={19} fill="currentColor" /> : <Play size={21} fill="currentColor" />}
              </button>
            </div>

            <div className="metro-main">
              <div className="bpm">
                <span className="bpm-number">{settings.bpm}</span>
                <span className="bpm-unit">BPM</span>
              </div>
              <div
                className="beats"
                role="img"
                aria-label={`${METRONOME_BEATS} παλμοί${
                  metroOn && beat >= 0 ? `, στον παλμό ${beat + 1}` : ''
                }`}
              >
                {Array.from({ length: METRONOME_BEATS }, (_, index) => (
                  <span
                    key={index}
                    className={`beat${index === 0 ? ' is-accent' : ''}${
                      metroOn && beat === index ? ' is-current' : ''
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="tempo-row">
              <button
                type="button"
                className="tempo-btn"
                aria-label="Μείωση ρυθμού"
                disabled={settings.bpm <= MIN_BPM}
                onClick={() => handleBpm(settings.bpm - 1)}
              >
                <Minus size={15} />
              </button>
              <input
                className="range"
                type="range"
                min={MIN_BPM}
                max={MAX_BPM}
                step={1}
                value={settings.bpm}
                aria-label="Ρυθμός σε παλμούς ανά λεπτό"
                style={{ '--pct': `${metroPct}%` } as CssVars}
                onChange={(event) => handleBpm(Number(event.target.value))}
              />
              <button
                type="button"
                className="tempo-btn"
                aria-label="Αύξηση ρυθμού"
                disabled={settings.bpm >= MAX_BPM}
                onClick={() => handleBpm(settings.bpm + 1)}
              >
                <Plus size={15} />
              </button>
            </div>

            <p className="metro-foot">
              4/4 <span>·</span> τονισμένος ο πρώτος παλμός
            </p>
          </section>
        </div>
      </main>

      <footer className="site-foot">
        <span>Φτιαγμένο για ήσυχο κράτημα ίσου.</span>
        <span>
          Πρωτότυπο:{' '}
          <a href="https://melodos.com/isokratis/" target="_blank" rel="noreferrer">
            melodos.com/isokratis
          </a>{' '}
          · Σάββας Μελωδός
        </span>
      </footer>

      <AboutDialog
        ref={dialogRef}
        onClose={() => setAboutOpen(false)}
      />
    </div>
  );
}
