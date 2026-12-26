import test from 'node:test';
import assert from 'node:assert/strict';
import {
  findVoice,
  isSpeechSupported,
  resolveSpeechMode,
  splitSpeechChunks,
  SpeechQueue,
  waitForSpeechVoices,
} from '../src/lib/speechGuide.js';

const EN_VOICE = { name: 'English', lang: 'en-US', default: true };
const RW_VOICE = { name: 'Kinyarwanda', lang: 'rw-RW' };

function createSynth(overrides = {}) {
  const synth = {
    spoken: [],
    pauseCount: 0,
    resumeCount: 0,
    cancelCount: 0,
    listeners: new Set(),
    speak(utterance) {
      synth.spoken.push(utterance);
    },
    pause() {
      synth.pauseCount += 1;
    },
    resume() {
      synth.resumeCount += 1;
    },
    cancel() {
      synth.cancelCount += 1;
    },
    addEventListener(type, handler) {
      if (type === 'voiceschanged') synth.listeners.add(handler);
    },
    removeEventListener(type, handler) {
      if (type === 'voiceschanged') synth.listeners.delete(handler);
    },
    fireVoicesChanged() {
      for (const handler of Array.from(synth.listeners)) handler();
    },
    ...overrides,
  };
  return synth;
}

class MockUtterance {
  constructor(text) {
    this.text = text;
    this.lang = '';
    this.rate = 1;
    this.voice = null;
    this.onend = null;
    this.onerror = null;
    this.onboundary = null;
  }
}

test('findVoice matches the language and never picks a default voice', () => {
  assert.equal(findVoice([EN_VOICE, RW_VOICE], 'rw'), RW_VOICE);
  assert.equal(findVoice([EN_VOICE, RW_VOICE], 'en'), EN_VOICE);
  assert.equal(findVoice([EN_VOICE], 'rw'), null);
  assert.equal(findVoice([{ lang: 'fr-FR', default: true }], 'rw'), null);
  assert.equal(findVoice([], 'en'), null);
  assert.equal(findVoice([{ lang: 'EN_gb' }], 'en').lang, 'EN_gb');
});

test('audio support check needs speechSynthesis and SpeechSynthesisUtterance', () => {
  assert.equal(isSpeechSupported({ speechSynthesis: {}, SpeechSynthesisUtterance: function U() {} }), true);
  assert.equal(isSpeechSupported({ speechSynthesis: {} }), false);
  assert.equal(isSpeechSupported(null), false);
});

test('waitForSpeechVoices waits for voiceschanged and resolves on timeout', async () => {
  let voices = [];
  const synth = createSynth({ getVoices: () => voices });
  const pending = waitForSpeechVoices(synth, { timeoutMs: 200 });
  assert.equal(synth.listeners.size, 1);
  voices = [EN_VOICE];
  synth.fireVoicesChanged();
  const loaded = await pending;
  assert.deepEqual(loaded, [EN_VOICE]);
  assert.equal(synth.listeners.size, 0);

  const emptySynth = createSynth({ getVoices: () => [] });
  const started = Date.now();
  const timedOut = await waitForSpeechVoices(emptySynth, { timeoutMs: 15 });
  assert.deepEqual(timedOut, []);
  assert.ok(Date.now() - started >= 10);
  assert.equal(emptySynth.listeners.size, 0);
});

test('splitSpeechChunks keeps every word and stays under the limit', () => {
  const text =
    'This is The Starry Night by Vincent van Gogh. He painted it in June 1889 from the window of his room at the Saint-Paul-de-Mausole asylum in Saint-Remy-de-Provence. It is not for sale, so any price you hear for it is a guess.';
  const chunks = splitSpeechChunks(text, 80);
  assert.ok(chunks.length >= 4, `expected several chunks, got ${chunks.length}`);
  chunks.forEach((chunk) => {
    assert.ok(chunk.length <= 80, `chunk too long (${chunk.length}): ${chunk}`);
    assert.ok(chunk.length > 0);
  });
  assert.deepEqual(chunks.join(' ').split(/\s+/), text.split(/\s+/));
  assert.deepEqual(splitSpeechChunks('   '), []);
  assert.deepEqual(splitSpeechChunks('Short sentence.'), ['Short sentence.']);
});

test('resolveSpeechMode hides speech when no voice matches the language', () => {
  const base = { hasFile: false, hasText: true, supported: true, voicesStatus: 'ready' };
  assert.equal(resolveSpeechMode({ ...base, hasFile: true, voice: null }), 'file');
  assert.equal(resolveSpeechMode({ ...base, supported: false, voice: null }), 'unavailable');
  assert.equal(resolveSpeechMode({ ...base, hasText: false, voice: null }), 'unavailable');
  assert.equal(resolveSpeechMode({ ...base, voicesStatus: 'loading', voice: null }), 'loading');
  assert.equal(resolveSpeechMode({ ...base, voice: null }), 'noVoice');
  assert.equal(resolveSpeechMode({ ...base, voice: RW_VOICE }), 'speech');
});

test('SpeechQueue refuses to speak without a matched voice', () => {
  const synth = createSynth();
  const queue = new SpeechQueue({ synth, UtteranceCtor: MockUtterance });
  const started = queue.start({ text: 'Hello.', voice: null, language: 'rw' });
  assert.equal(started, false);
  assert.equal(synth.spoken.length, 0);
  assert.equal(synth.cancelCount, 0);
  assert.equal(queue.state, 'idle');
});

test('SpeechQueue reads long transcripts chunk by chunk with the matched voice', () => {
  const synth = createSynth();
  const states = [];
  const progress = [];
  const queue = new SpeechQueue({
    synth,
    UtteranceCtor: MockUtterance,
    onStateChange: (state) => states.push(state),
    onProgress: (chars, finished) => progress.push([chars, finished]),
  });

  const text =
    'First sentence here tells the visitor about the painting and its long history in the museum collection. ' +
    'Second sentence follows right after it and adds more facts about the artist and the place where the work was made. ' +
    'Third sentence closes the guide with a note that the work is not for sale.';
  const started = queue.start({ text, voice: RW_VOICE, language: 'rw', rate: 1.25 });
  assert.equal(started, true);
  assert.equal(queue.state, 'speaking');
  assert.equal(synth.spoken.length, 1);

  const first = synth.spoken[0];
  assert.equal(first.voice, RW_VOICE);
  assert.equal(first.lang, 'rw-RW');
  assert.equal(first.rate, 1.25);
  assert.ok(!first.text.includes('Third'));

  first.onboundary({ charIndex: 4 });
  assert.deepEqual(progress.at(-1), [4, false]);

  while (synth.spoken.length > 0 && queue.state === 'speaking') {
    const last = synth.spoken[synth.spoken.length - 1];
    const countBefore = synth.spoken.length;
    last.onend();
    if (queue.state === 'idle' || synth.spoken.length === countBefore) break;
  }

  assert.ok(synth.spoken.length >= 2, 'all sentences must be queued as separate utterances');
  assert.ok(synth.spoken.every((utterance) => utterance.voice === RW_VOICE));
  assert.equal(synth.spoken.map((utterance) => utterance.text).join(' '), text);
  assert.equal(queue.state, 'idle');
  assert.deepEqual(progress.at(-1), [text.length, true]);
  assert.deepEqual(states, ['speaking', 'idle']);
});

test('SpeechQueue pauses, resumes and stops', () => {
  const synth = createSynth();
  const queue = new SpeechQueue({ synth, UtteranceCtor: MockUtterance });
  queue.start({ text: 'One sentence. Two sentence.', voice: EN_VOICE, language: 'en' });
  const first = synth.spoken[0];
  const spokenBefore = synth.spoken.length;

  queue.pause();
  assert.equal(queue.state, 'paused');
  assert.equal(synth.pauseCount, 1);
  queue.resume();
  assert.equal(queue.state, 'speaking');
  assert.equal(synth.resumeCount, 1);

  const cancelsBefore = synth.cancelCount;
  queue.stop();
  assert.equal(queue.state, 'idle');
  assert.equal(synth.cancelCount, cancelsBefore + 1);
  const afterStop = synth.spoken.length;

  // A late event from a cancelled utterance must not queue the next chunk.
  first.onend();
  assert.equal(synth.spoken.length, afterStop);
  assert.ok(afterStop >= spokenBefore);
});
