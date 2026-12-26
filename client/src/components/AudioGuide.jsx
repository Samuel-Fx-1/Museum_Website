import { useEffect, useRef, useState } from 'react';
import {
  FileText,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { formatTime } from '../lib/format';
import {
  findVoice,
  isSpeechSupported,
  resolveSpeechMode,
  SpeechQueue,
  waitForSpeechVoices,
} from '../lib/speechGuide';

const SPEEDS = [0.75, 1, 1.25, 1.5];

// Average speaking speed of a browser voice at 1x, used for the progress bar.
const WORDS_PER_SECOND = 2.75;

const ICON_BUTTON =
  'inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-text transition-colors hover:border-gold/60 hover:text-gold disabled:cursor-not-allowed disabled:opacity-40';

const RANGE_INPUT =
  'h-1.5 cursor-pointer accent-gold disabled:cursor-not-allowed disabled:opacity-40';

function estimateSeconds(text, rate) {
  const words = String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, words / (WORDS_PER_SECOND * rate));
}

function SpeedGroup({ label, speed, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-1">
      {SPEEDS.map((value) => {
        const active = Math.abs(speed - value) < 0.001;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(value)}
            className={`min-h-[30px] rounded-full border px-2 text-[11px] transition-colors ${
              active
                ? 'border-gold/70 bg-gold/15 text-gold'
                : 'border-border text-muted hover:text-text'
            }`}
          >
            {value}x
          </button>
        );
      })}
    </div>
  );
}

export default function AudioGuide({ artwork }) {
  const { t, language } = useLanguage();
  const track = artwork.audio && artwork.audio[language] ? artwork.audio[language] : null;
  const url = track && track.url ? track.url : '';
  const transcript = track && track.transcript ? track.transcript : '';
  const description =
    artwork.description && artwork.description[language] ? artwork.description[language] : '';

  // The browser voice reads the audio transcript, or the artwork story if the
  // transcript is empty.
  const speechText = transcript || description;

  const audioRef = useRef(null);
  const sectionRef = useRef(null);
  const queueRef = useRef(null);
  const speechTimerRef = useRef(null);
  const speechStartCharRef = useRef(0);
  const speechElapsedRef = useRef(0);
  const speechTextRef = useRef(speechText);
  const speechTotalRef = useRef(0);
  speechTextRef.current = speechText;

  const [fileFailed, setFileFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [speechState, setSpeechState] = useState('idle');
  const [speechElapsed, setSpeechElapsed] = useState(0);
  const [voicesStatus, setVoicesStatus] = useState('loading');
  const [voice, setVoice] = useState(null);

  const speechSupported = isSpeechSupported();
  const canSpeech = speechSupported && Boolean(speechText);
  const hasFile = Boolean(url) && !fileFailed;
  const mode = resolveSpeechMode({
    hasFile,
    hasText: Boolean(speechText),
    supported: speechSupported,
    voicesStatus,
    voice,
  });
  const speechTotal = speechText ? estimateSeconds(speechText, speed) : 0;
  speechTotalRef.current = speechTotal;

  const stopSpeechTimer = () => {
    if (speechTimerRef.current) {
      clearInterval(speechTimerRef.current);
      speechTimerRef.current = null;
    }
  };

  // Build the speech queue once, with the browser speech synthesizer.
  useEffect(() => {
    if (!speechSupported) return undefined;

    const clearTimer = () => {
      if (speechTimerRef.current) {
        clearInterval(speechTimerRef.current);
        speechTimerRef.current = null;
      }
    };
    const startTimer = () => {
      clearTimer();
      speechTimerRef.current = setInterval(() => {
        if (!queueRef.current || queueRef.current.state !== 'speaking') return;
        const total = speechTotalRef.current || 1;
        speechElapsedRef.current = Math.min(total * 0.99, speechElapsedRef.current + 0.2);
        setSpeechElapsed(speechElapsedRef.current);
      }, 200);
    };

    const queue = new SpeechQueue({
      synth: window.speechSynthesis,
      UtteranceCtor: window.SpeechSynthesisUtterance,
      onStateChange: (next) => {
        if (next === 'speaking') startTimer();
        else clearTimer();
        setSpeechState(next);
      },
      onProgress: (chars, finished) => {
        if (finished) {
          speechStartCharRef.current = 0;
          speechElapsedRef.current = 0;
          setSpeechElapsed(0);
          return;
        }
        const text = speechTextRef.current || '';
        const total = speechTotalRef.current || 1;
        const elapsed = Math.min(total * 0.99, (chars / Math.max(1, text.length)) * total);
        speechStartCharRef.current = chars;
        if (elapsed > speechElapsedRef.current) {
          speechElapsedRef.current = elapsed;
          setSpeechElapsed(elapsed);
        }
      },
    });

    queueRef.current = queue;
    return () => {
      clearTimer();
      queue.stop();
      queueRef.current = null;
    };
  }, [speechSupported]);

  // Wait for the browser voice list, then choose a voice for the active
  // language. When no voice matches, the guide shows the transcript instead.
  useEffect(() => {
    if (!speechSupported) {
      setVoicesStatus('ready');
      setVoice(null);
      return undefined;
    }

    let active = true;
    const synth = window.speechSynthesis;
    const apply = (list) => {
      if (!active) return;
      setVoice(findVoice(list, language));
      setVoicesStatus('ready');
    };
    const refresh = () => {
      apply(typeof synth.getVoices === 'function' ? synth.getVoices() : []);
    };

    setVoicesStatus('loading');
    waitForSpeechVoices(synth, { timeoutMs: 1500 }).then(apply);

    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', refresh);
    }
    return () => {
      active = false;
      if (typeof synth.removeEventListener === 'function') {
        synth.removeEventListener('voiceschanged', refresh);
      }
    };
  }, [language, speechSupported]);

  // Reset playback when the language (and so the track) changes.
  useEffect(() => {
    stopSpeechTimer();
    speechStartCharRef.current = 0;
    speechElapsedRef.current = 0;
    setSpeechElapsed(0);
    setFileFailed(false);
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setSpeechState('idle');

    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      try {
        audio.currentTime = 0;
      } catch {
        // No loaded media yet; nothing to rewind.
      }
    }
    if (queueRef.current) queueRef.current.stop();
  }, [url, language]);

  // Publish the bar's distance from the bottom of the window, so the floating
  // curator button sits just above it on every screen height.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const publishHeight = () => {
      const top = section.getBoundingClientRect().top;
      const offset = Math.max(0, Math.round(window.innerHeight - top));
      document.documentElement.style.setProperty('--museum-audio-bar', `${offset}px`);
    };

    publishHeight();
    let observer = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(publishHeight);
      observer.observe(section);
    }
    window.addEventListener('resize', publishHeight);

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', publishHeight);
      document.documentElement.style.removeProperty('--museum-audio-bar');
    };
  }, [mode, transcriptOpen, language]);

  // Stop the browser voice if the visitor leaves the page.
  useEffect(
    () => () => {
      stopSpeechTimer();
      if (queueRef.current) queueRef.current.stop();
    },
    [],
  );

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = speed;
    audio.volume = volume;
    audio.muted = muted;
  }, [speed, volume, muted, mode]);

  const handleLoadedMetadata = (event) => {
    const audio = event.currentTarget;
    setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
  };

  const handleError = () => {
    setFileFailed(true);
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  };

  const seekTo = (value) => {
    const audio = audioRef.current;
    if (!audio) return;
    const max = Number.isFinite(audio.duration) ? audio.duration : 0;
    const next = Math.min(Math.max(value, 0), max || Math.max(value, 0));
    audio.currentTime = next;
    setCurrentTime(next);
  };

  const toggleFilePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      const attempt = audio.play();
      if (attempt && typeof attempt.catch === 'function') {
        attempt.catch((error) => {
          if (error && error.name === 'AbortError') return;
          setFileFailed(true);
          setPlaying(false);
        });
      }
    } else {
      audio.pause();
    }
  };

  const startSpeech = (rate = speed, fromChar = 0) => {
    const queue = queueRef.current;
    if (!queue || !voice) return;

    const text = speechText;
    const startChar = Math.min(
      Math.max(0, Math.floor(fromChar)),
      Math.max(0, text.length - 1),
    );
    const total = estimateSeconds(text, rate);
    speechStartCharRef.current = startChar;
    speechElapsedRef.current = (startChar / Math.max(1, text.length)) * total;
    speechTotalRef.current = total;
    setSpeechElapsed(speechElapsedRef.current);

    queue.start({ text, voice, language, rate, fromChar: startChar });
  };

  const stopSpeech = () => {
    stopSpeechTimer();
    if (queueRef.current) queueRef.current.stop();
    speechElapsedRef.current = 0;
    setSpeechElapsed(0);
    speechStartCharRef.current = 0;
  };

  const toggleSpeech = () => {
    const queue = queueRef.current;
    if (!queue) return;
    if (speechState === 'speaking') {
      queue.pause();
      return;
    }
    if (speechState === 'paused') {
      queue.resume();
      return;
    }
    startSpeech(speed, speechStartCharRef.current);
  };

  const seekSpeech = (value) => {
    const fraction =
      speechTotal > 0 ? Math.min(Math.max(value / speechTotal, 0), 1) : 0;
    const raw = Math.round(fraction * speechText.length);
    const nextSpace = speechText.indexOf(' ', raw);
    const nextChar = raw === 0 ? 0 : nextSpace === -1 ? raw : nextSpace + 1;

    if (speechState === 'idle') {
      speechStartCharRef.current = nextChar;
      speechElapsedRef.current = fraction * speechTotal;
      setSpeechElapsed(speechElapsedRef.current);
      return;
    }
    startSpeech(speed, nextChar);
  };

  const changeSpeed = (next) => {
    setSpeed(next);
    if (mode === 'speech' && speechState !== 'idle') {
      // The browser voice cannot change rate mid-sentence, so start again
      // from the current position.
      const fraction =
        speechTotal > 0 ? Math.min(speechElapsedRef.current / speechTotal, 1) : 0;
      startSpeech(next, Math.round(fraction * speechText.length));
    }
  };

  const toggleTranscript = () => setTranscriptOpen((open) => !open);
  const forceTranscript = mode === 'unavailable' || mode === 'noVoice';
  const showTranscript = Boolean(transcript) && (transcriptOpen || forceTranscript);
  const showTranscriptButton = mode !== 'unavailable' && mode !== 'noVoice' && Boolean(transcript);
  const isMuted = muted || volume === 0;

  return (
    <section
      ref={sectionRef}
      aria-label={t('audio.title')}
      className="sticky bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur"
    >
      <div className="page-shell py-3 sm:py-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-gold">
            <Headphones className="h-4 w-4" aria-hidden="true" />
            {t('audio.title')}
          </span>

          {mode === 'file' && (
            <>
              <button
                type="button"
                aria-label={playing ? t('audio.pause') : t('audio.play')}
                onClick={toggleFilePlay}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gold text-background transition-colors hover:bg-amber"
              >
                {playing ? (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4 translate-x-[1px]" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                aria-label={t('audio.back10')}
                onClick={() => seekTo(currentTime - 10)}
                disabled={!duration}
                className={ICON_BUTTON}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={t('audio.forward10')}
                onClick={() => seekTo(currentTime + 10)}
                disabled={!duration}
                className={ICON_BUTTON}
              >
                <RotateCw className="h-4 w-4" aria-hidden="true" />
              </button>

              <span className="text-xs tabular-nums text-muted">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>

              <input
                type="range"
                min="0"
                max={duration || 0}
                step="0.1"
                value={Math.min(currentTime, duration || 0)}
                onChange={(event) => seekTo(Number(event.target.value))}
                disabled={!duration}
                aria-label={t('audio.seek')}
                className={`${RANGE_INPUT} min-w-[140px] flex-1`}
              />

              <SpeedGroup label={t('audio.speed')} speed={speed} onChange={changeSpeed} />

              <button
                type="button"
                aria-label={isMuted ? t('audio.unmute') : t('audio.mute')}
                aria-pressed={muted}
                onClick={() => setMuted((value) => !value)}
                className={ICON_BUTTON}
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  setVolume(next);
                  if (next > 0 && muted) setMuted(false);
                }}
                aria-label={t('audio.volume')}
                className={`${RANGE_INPUT} hidden w-20 sm:block`}
              />
            </>
          )}

          {mode === 'speech' && (
            <>
              <button
                type="button"
                aria-label={
                  speechState === 'speaking'
                    ? t('audio.pause')
                    : speechState === 'paused'
                      ? t('audio.resume')
                      : t('audio.play')
                }
                onClick={toggleSpeech}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gold text-background transition-colors hover:bg-amber"
              >
                {speechState === 'speaking' ? (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4 translate-x-[1px]" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                aria-label={t('audio.stop')}
                onClick={stopSpeech}
                disabled={speechState === 'idle'}
                className={ICON_BUTTON}
              >
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <span className="text-xs tabular-nums text-muted">
                {formatTime(speechElapsed)} / {formatTime(speechTotal)}
              </span>

              <input
                type="range"
                min="0"
                max={speechTotal || 0}
                step="0.1"
                value={Math.min(speechElapsed, speechTotal || 0)}
                onChange={(event) => seekSpeech(Number(event.target.value))}
                disabled={!speechTotal}
                aria-label={t('audio.seek')}
                className={`${RANGE_INPUT} min-w-[140px] flex-1`}
              />

              <SpeedGroup label={t('audio.speed')} speed={speed} onChange={changeSpeed} />
            </>
          )}

          {showTranscriptButton && (
            <button
              type="button"
              aria-expanded={transcriptOpen}
              aria-controls="audio-transcript"
              onClick={toggleTranscript}
              className="ml-auto inline-flex min-h-[36px] items-center gap-2 rounded-full border border-border px-3 text-xs text-muted transition-colors hover:border-gold/60 hover:text-text"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              {transcriptOpen ? t('audio.transcriptHide') : t('audio.transcriptShow')}
            </button>
          )}
        </div>

        {mode === 'speech' && (
          <p className="mt-2 text-xs leading-relaxed text-amber">{t('audio.speechNotice')}</p>
        )}

        {mode === 'loading' && (
          <p role="status" className="mt-2 text-xs leading-relaxed text-muted">
            {t('audio.voicesLoading')}
          </p>
        )}

        {mode === 'noVoice' && (
          <p role="status" className="mt-2 text-sm leading-relaxed text-amber">
            {t('audio.noVoice')}
          </p>
        )}

        {mode === 'unavailable' && (
          <p className="mt-2 text-sm leading-relaxed text-amber">
            {t('audio.comingSoon')} {t('audio.comingSoonBody')}
          </p>
        )}

        {showTranscript && (
          <div
            id="audio-transcript"
            className="mt-3 max-h-24 overflow-y-auto rounded-sm border border-border bg-surface p-3"
          >
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
              {t('audio.transcriptTitle')}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-text/90">{transcript}</p>
          </div>
        )}

        {url && (
          <audio
            ref={audioRef}
            src={url}
            preload="metadata"
            onLoadedMetadata={handleLoadedMetadata}
            onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => {
              setPlaying(false);
              setCurrentTime(0);
            }}
            onError={handleError}
            className="hidden"
          />
        )}
      </div>
    </section>
  );
}
