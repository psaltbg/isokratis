import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  ArrowUpDown,
  AudioLines,
  ChevronDown,
  Info,
  Minus,
  Moon,
  Music2,
  Play,
  Plus,
  RotateCcw,
  Square,
  Sun,
  Volume2,
  Waves,
} from 'lucide-react';
import { SCALES, type ScaleNote } from './data/scales';
import { VOICES, getVoice } from './data/voices';
import { DronePlayer, preloadVoice } from './audio/soundfont';
import { MAX_BPM, Metronome, MIN_BPM } from './audio/metronome';
import { NoteBank, type PlaybackStatus } from './components/NoteBank';
import { AboutDialog } from './components/AboutDialog';
import { COPY, noteLabel, scaleTag, scaleTitle, voiceLabel, voiceName } from './lib/i18n';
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
  const [tick, setTick] = useState(0);
  const [metroOn, setMetroOn] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  const [player] = useState(() => new DronePlayer());
  const [metronome] = useState(() => new Metronome(() => setTick((value) => value + 1)));
  const requestRef = useRef(0);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const lang = settings.lang;
  const t = COPY[lang];
  const scale = SCALES.find((item) => item.id === settings.scaleId) ?? SCALES[0];
  const voice = getVoice(settings.voiceId);
  const playableNotes = scale.notes.filter((note): note is ScaleNote => note !== null);
  const activeHz = active
    ? (active.note.hz / (active.lower ? 2 : 1)) * Math.pow(2, settings.transpose / 12)
    : null;
  const statusText =
    status === 'playing' ? t.statusPlaying : status === 'loading' ? t.statusLoading : t.statusIdle;
  const metroPct = ((settings.bpm - MIN_BPM) / (MAX_BPM - MIN_BPM)) * 100;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.pageTitle;
  }, [lang, t.pageTitle]);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', settings.theme === 'dark' ? '#11151f' : '#f6f2ea');
  }, [settings.theme]);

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
    metronome.setVolume(settings.metroVolume / 100);
  }, [metronome, settings.metroVolume]);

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
    setAudioError(errorMessage(error, t.audioError));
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
    const next = clamp(Math.round(value * 10) / 10, -MAX_TRANSPOSE, MAX_TRANSPOSE);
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
      setAudioError(errorMessage(error, t.audioError));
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
            <p>{t.tagline}</p>
          </div>
        </div>
        <div className="topbar-actions">
          <div className="lang-switch" role="group" aria-label={t.language}>
            <button
              type="button"
              className={lang === 'el' ? 'is-active' : ''}
              aria-label="Ελληνικά"
              aria-pressed={lang === 'el'}
              title="Ελληνικά"
              onClick={() => setSettings((previous) => ({ ...previous, lang: 'el' }))}
            >
              EL
            </button>
            <button
              type="button"
              className={lang === 'en' ? 'is-active' : ''}
              aria-label="English"
              aria-pressed={lang === 'en'}
              title="English"
              onClick={() => setSettings((previous) => ({ ...previous, lang: 'en' }))}
            >
              EN
            </button>
          </div>
          <button
            type="button"
            className={`ghost-btn theme-btn${settings.theme === 'dark' ? ' is-active' : ''}`}
            aria-label={settings.theme === 'dark' ? t.dayMode : t.nightMode}
            aria-pressed={settings.theme === 'dark'}
            title={settings.theme === 'dark' ? t.dayMode : t.nightMode}
            onClick={() =>
              setSettings((previous) => ({
                ...previous,
                theme: previous.theme === 'dark' ? 'light' : 'dark',
              }))
            }
          >
            {settings.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            <span>{settings.theme === 'dark' ? t.dayMode : t.nightMode}</span>
          </button>
          <button
            type="button"
            className="ghost-btn"
            aria-label={t.about}
            onClick={() => setAboutOpen(true)}
          >
            <Info size={17} />
            <span>{t.about}</span>
          </button>
        </div>
      </header>

      <main className="layout">
        <aside className="panel scales" aria-label={t.scalesAria}>
          <div className="panel-head">
            <p className="eyebrow">{t.scalesEyebrow}</p>
            <h2>{t.scalesTitle}</h2>
            <p className="panel-sub">{t.scalesSub}</p>
          </div>
          <div className="scale-mobile">
            <div className="select-shell">
              <select
                id="scale-select"
                aria-label={t.scaleSelectLabel}
                value={scale.id}
                onChange={(event) => handleScaleSelect(event.target.value)}
              >
                {SCALES.map((item, index) => (
                  <option key={item.id} value={item.id}>
                    {`${String(index + 1).padStart(2, '0')} · ${scaleTitle(item, lang)} — ${scaleTag(item, lang)}`}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} aria-hidden="true" />
            </div>
          </div>
          <div className="scale-list" role="group" aria-label={t.scaleGroupAria}>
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
                    <span className="scale-item-title">{scaleTitle(item, lang)}</span>
                    <span className="scale-item-tag">{scaleTag(item, lang)}</span>
                  </span>
                  <span className="scale-item-num" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="panel stage" aria-label={t.stageAria}>
          <div className="stage-head">
            <div>
              <p className="eyebrow">{t.activeScale}</p>
              <h2 className="stage-title">
                {scaleTitle(scale, lang)} <em>{scaleTag(scale, lang)}</em>
              </h2>
              <p className="stage-sub">
                {t.baseLabel} <strong>{scale.baseHz} Hz</strong> · {playableNotes.length}{' '}
                {t.notesWord} · {t.octavesLabel}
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
              <div className="now-title">
                {active ? noteLabel(active.note, lang) : t.readyTitle}
              </div>
              <p className="now-meta">
                {active ? (
                  <>
                    <strong>{formatHz(activeHz ?? 0)} Hz</strong>
                    {active.lower && <span className="meta-octave"> · 8vb</span>}
                    <span className="meta-voice">
                      {' '}
                      · {voiceName(voice, lang)}
                      {active.lower ? ` · ${t.lowerOctave}` : ''}
                    </span>
                    {settings.transpose !== 0
                      ? ` · ${formatSemitones(settings.transpose)} ${t.semitoneShort}`
                      : ''}
                  </>
                ) : (
                  t.readyHint
                )}
              </p>
            </div>
            <button type="button" className="pause-btn" onClick={pauseAll} disabled={!active}>
              <Square size={12} fill="currentColor" />
              {t.pause}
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
              bank="low"
              lang={lang}
              activeKey={active?.key ?? null}
              status={status}
              onPick={pickNote}
            />
            <NoteBank
              scale={scale}
              bank="base"
              lang={lang}
              activeKey={active?.key ?? null}
              status={status}
              onPick={pickNote}
            />
          </div>

          <p className="stage-foot">
            <span aria-hidden="true">*</span> {t.stageFoot}
          </p>
        </section>

        <div className="side">
          <section className="panel sound" aria-label={t.soundAria}>
            <div className="panel-head">
              <p className="eyebrow">{t.soundEyebrow}</p>
              <h2>{t.soundTitle}</h2>
            </div>

            <div className="fields">
              <div className="field">
                <label className="field-label" htmlFor="voice">
                  <Music2 size={15} />
                  {t.voice}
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
                        {voiceLabel(item, lang)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={16} aria-hidden="true" />
                </div>
              </div>

              <RangeField
                id="volume"
                label={t.volume}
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
                    {t.transpose}
                  </span>
                  <output className="field-value" aria-live="polite">
                    {formatSemitones(settings.transpose)} {t.semitoneShort}
                  </output>
                </div>
                <div className="transpose-stepper" role="group" aria-label={t.transpose}>
                  <button
                    type="button"
                    className="step-btn"
                    aria-label={t.transposeDownOneAria}
                    disabled={settings.transpose <= -MAX_TRANSPOSE}
                    onClick={() => handleTranspose(settings.transpose - 1)}
                  >
                    −1
                  </button>
                  <button
                    type="button"
                    className="step-btn"
                    aria-label={t.transposeDownAria}
                    disabled={settings.transpose <= -MAX_TRANSPOSE}
                    onClick={() => handleTranspose(settings.transpose - 0.1)}
                  >
                    −0.1
                  </button>
                  <button
                    type="button"
                    className="step-btn is-reset"
                    aria-label={t.transposeResetAria}
                    title={t.transposeResetAria}
                    disabled={settings.transpose === 0}
                    onClick={() => handleTranspose(0)}
                  >
                    <RotateCcw size={15} />
                  </button>
                  <button
                    type="button"
                    className="step-btn"
                    aria-label={t.transposeUpAria}
                    disabled={settings.transpose >= MAX_TRANSPOSE}
                    onClick={() => handleTranspose(settings.transpose + 0.1)}
                  >
                    +0.1
                  </button>
                  <button
                    type="button"
                    className="step-btn"
                    aria-label={t.transposeUpOneAria}
                    disabled={settings.transpose >= MAX_TRANSPOSE}
                    onClick={() => handleTranspose(settings.transpose + 1)}
                  >
                    +1
                  </button>
                </div>
              </div>

              <RangeField
                id="fade"
                label={t.fade}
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

          <section className={`panel metro${metroOn ? ' is-on' : ''}`} aria-label={t.metroAria}>
            <div className="metro-head">
              <div className="panel-head">
                <p className="eyebrow">{t.metroEyebrow}</p>
                <h2>{t.metroTitle}</h2>
              </div>
              <button
                type="button"
                className={`metro-toggle${metroOn ? ' is-on' : ''}`}
                aria-label={metroOn ? t.metroStopAria : t.metroStartAria}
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
              <span
                key={tick}
                className={`beat-pulse${metroOn ? ' is-on' : ''}`}
                aria-hidden="true"
              />
            </div>

            <div className="tempo-row">
              <button
                type="button"
                className="tempo-btn"
                aria-label={t.tempoDownAria}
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
                aria-label={t.tempoRangeAria}
                style={{ '--pct': `${metroPct}%` } as CssVars}
                onChange={(event) => handleBpm(Number(event.target.value))}
              />
              <button
                type="button"
                className="tempo-btn"
                aria-label={t.tempoUpAria}
                disabled={settings.bpm >= MAX_BPM}
                onClick={() => handleBpm(settings.bpm + 1)}
              >
                <Plus size={15} />
              </button>
            </div>

            <div className="metro-volume">
              <RangeField
                id="metro-volume"
                label={t.metroVolume}
                icon={<Volume2 size={15} />}
                value={settings.metroVolume}
                min={0}
                max={100}
                step={1}
                display={`${settings.metroVolume}%`}
                onChange={(value) =>
                  setSettings((previous) => ({ ...previous, metroVolume: value }))
                }
              />
            </div>
          </section>
        </div>
      </main>

      <footer className="site-foot">
        <span>
          {t.footerOriginal}{' '}
          <a href="https://melodos.com/isokratis/" target="_blank" rel="noreferrer">
            melodos.com/isokratis
          </a>
        </span>
      </footer>

      <AboutDialog
        ref={dialogRef}
        lang={lang}
        onClose={() => setAboutOpen(false)}
      />
    </div>
  );
}
