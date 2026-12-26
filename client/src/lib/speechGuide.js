/**
 * Browser speech guide helpers.
 * The guide uses only a voice that matches the active language. It never falls
 * back to the browser default voice, because that voice may read the wrong
 * language or no language at all.
 */

export function languagePrefix(language) {
  return language === 'rw' ? 'rw' : 'en';
}

export function findVoice(voices, language) {
  const prefix = languagePrefix(language);
  return (
    (voices || []).find((voice) => {
      const code = String((voice && voice.lang) || '')
        .toLowerCase()
        .split(/[-_]/)[0];
      return code === prefix;
    }) || null
  );
}

export function isSpeechSupported(win) {
  const target = win || (typeof window !== 'undefined' ? window : null);
  if (!target) return false;
  return (
    'speechSynthesis' in target &&
    typeof target.SpeechSynthesisUtterance !== 'undefined' &&
    Boolean(target.speechSynthesis)
  );
}

/**
 * Wait for the browser to publish its voice list. Some browsers start with an
 * empty list and fire "voiceschanged" a moment later.
 */
export function waitForSpeechVoices(synth, { timeoutMs = 1500 } = {}) {
  const read = () =>
    synth && typeof synth.getVoices === 'function' ? synth.getVoices() || [] : [];
  const initial = read();
  if (initial.length > 0 || !synth || typeof synth.addEventListener !== 'function') {
    return Promise.resolve(initial);
  }

  return new Promise((resolve) => {
    let timer = null;
    const finish = () => {
      if (timer !== null) clearTimeout(timer);
      synth.removeEventListener('voiceschanged', onChange);
      resolve(read());
    };
    const onChange = () => {
      if (read().length > 0) finish();
    };
    synth.addEventListener('voiceschanged', onChange);
    timer = setTimeout(finish, timeoutMs);
  });
}

/**
 * Turn a long transcript into short chunks. The speech engine stops on some
 * long utterances, so the guide reads one sentence (or a short group of
 * sentences) at a time.
 */
export function splitSpeechChunks(text, maxLength = 180) {
  const limit = Math.max(20, Math.floor(maxLength));
  const clean = String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return [];

  const sentences = clean.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) || [clean];
  const chunks = [];
  let current = '';

  const push = (value) => {
    const trimmed = value.trim();
    if (trimmed) chunks.push(trimmed);
  };

  const splitLong = (sentence) => {
    const clauses = sentence.split(/(?<=[,;:])\s+/);
    let piece = '';
    clauses.forEach((clause) => {
      const candidate = piece ? `${piece} ${clause}` : clause;
      if (candidate.length <= limit) {
        piece = candidate;
        return;
      }
      if (piece) push(piece);
      piece = '';
      let line = '';
      clause.split(/\s+/).filter(Boolean).forEach((word) => {
        const next = line ? `${line} ${word}` : word;
        if (next.length <= limit) {
          line = next;
          return;
        }
        if (line) push(line);
        let rest = word;
        while (rest.length > limit) {
          push(rest.slice(0, limit));
          rest = rest.slice(limit);
        }
        line = rest;
      });
      piece = line;
    });
    push(piece);
  };

  sentences.forEach((raw) => {
    const sentence = raw.trim();
    if (!sentence) return;
    if (sentence.length > limit) {
      push(current);
      current = '';
      splitLong(sentence);
      return;
    }
    const candidate = current ? `${current} ${sentence}` : sentence;
    if (candidate.length > limit) {
      push(current);
      current = sentence;
    } else {
      current = candidate;
    }
  });

  push(current);
  return chunks;
}

/**
 * Choose how the audio guide should play for the current work and language.
 *   file        - an audio file is available
 *   unavailable - no file and no browser speech support
 *   loading     - the browser is still loading its voice list
 *   noVoice     - no voice matches the language (controls stay hidden)
 *   speech      - a matching voice can read the transcript
 */
export function resolveSpeechMode({ hasFile, hasText, supported, voicesStatus, voice }) {
  if (hasFile) return 'file';
  if (!supported || !hasText) return 'unavailable';
  if (voicesStatus === 'loading') return 'loading';
  if (!voice) return 'noVoice';
  return 'speech';
}

/**
 * Speak text as a queue of short utterances with a matched voice.
 * State is one of: 'idle', 'speaking', 'paused'.
 */
export class SpeechQueue {
  constructor({ synth, UtteranceCtor, onStateChange, onProgress } = {}) {
    this.synth = synth;
    this.UtteranceCtor = UtteranceCtor;
    this.onStateChange = onStateChange || (() => {});
    this.onProgress = onProgress || (() => {});
    this.state = 'idle';
    this.runId = 0;
    this.text = '';
    this.chunks = [];
    this.index = 0;
    this.baseOffset = 0;
    this.voice = null;
    this.lang = 'en-US';
    this.rate = 1;
  }

  _setState(state) {
    if (this.state === state) return;
    this.state = state;
    this.onStateChange(state);
  }

  start({ text, voice, language = 'en', rate = 1, fromChar = 0 } = {}) {
    // Never speak with the browser default voice.
    if (!voice || !this.synth || typeof this.UtteranceCtor !== 'function') return false;

    this.stop();
    this.voice = voice;
    this.lang = language === 'rw' ? 'rw-RW' : 'en-US';
    this.rate = rate;
    this.text = String(text || '');

    const maxStart = Math.max(0, this.text.length - 1);
    const start = Math.min(Math.max(0, Math.floor(fromChar)), maxStart);
    const rest = this.text.slice(start);
    this.chunks = splitSpeechChunks(rest);
    this.baseOffset = start;
    this.index = 0;

    if (this.chunks.length === 0) {
      this._setState('idle');
      return false;
    }

    const run = ++this.runId;
    this._setState('speaking');
    this._speakNext(run);
    return true;
  }

  _speakNext(run) {
    if (run !== this.runId) return;

    if (this.index >= this.chunks.length) {
      this.onProgress(this.text.length, true);
      this._setState('idle');
      return;
    }

    const chunkStart =
      this.baseOffset +
      this.chunks.slice(0, this.index).reduce((sum, chunk) => sum + chunk.length, 0);
    const utterance = new this.UtteranceCtor(this.chunks[this.index]);
    utterance.lang = this.lang;
    utterance.rate = this.rate;
    if (typeof utterance === 'object') utterance.voice = this.voice;

    utterance.onboundary = (event) => {
      if (run !== this.runId || this.state !== 'speaking') return;
      if (typeof event.charIndex === 'number') {
        this.onProgress(chunkStart + event.charIndex, false);
      }
    };
    utterance.onend = () => {
      if (run !== this.runId) return;
      this.index += 1;
      this.onProgress(chunkStart + this.chunks[this.index - 1].length, false);
      this._speakNext(run);
    };
    utterance.onerror = () => {
      if (run !== this.runId) return;
      this._setState('idle');
    };

    this.synth.speak(utterance);
  }

  pause() {
    if (this.state !== 'speaking') return;
    if (typeof this.synth.pause === 'function') this.synth.pause();
    this._setState('paused');
  }

  resume() {
    if (this.state !== 'paused') return;
    if (typeof this.synth.resume === 'function') this.synth.resume();
    this._setState('speaking');
  }

  stop() {
    this.runId += 1;
    if (this.synth && typeof this.synth.cancel === 'function') this.synth.cancel();
    this.chunks = [];
    this.index = 0;
    this._setState('idle');
  }

  setRate(rate) {
    this.rate = rate;
  }
}
