'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { startMockOllama } = require('../scripts/mockOllama');

let mock;
let appServer;
let baseUrl;

async function postChat(body) {
  const response = await fetch(`${baseUrl}/api/curator/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  assert.equal(response.status, 200);
  const text = await response.text();
  const events = text
    .split('\n\n')
    .map((frame) => frame.trim())
    .filter((frame) => frame.startsWith('data:'))
    .map((frame) => JSON.parse(frame.slice(5).trim()));
  return events;
}

function tokenText(events) {
  return events
    .filter((event) => event.type === 'token')
    .map((event) => event.token)
    .join('');
}

before(async () => {
  mock = await startMockOllama();
  // config.js reads these values when first required.
  process.env.OLLAMA_BASE_URL = mock.url;
  process.env.OLLAMA_TIMEOUT_MS = '1000';

  const config = require('../config');
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 8000 });
  const app = require('../server');

  appServer = await new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => resolve(server));
  });
  baseUrl = `http://127.0.0.1:${appServer.address().port}`;
});

after(async () => {
  if (appServer) await new Promise((resolve) => appServer.close(resolve));
  if (mongoose.connection.readyState !== 0) await mongoose.connection.close();
  if (mock) await mock.close();
});

test('streams NDJSON lines split across chunks and decodes UTF-8 intact', async () => {
  const beforeCount = mock.requests.length;
  const events = await postChat({
    messages: [{ role: 'user', content: 'Tell me about the Mona Lisa' }],
    language: 'en',
    artworkSlug: 'mona-lisa',
  });

  const text = tokenText(events);
  assert.equal(text, 'Mock curator: The Mona Lisa is in Paris — Cézanne admired it.');
  assert.ok(!text.includes('\uFFFD'), 'split UTF-8 bytes must not become replacement characters');
  assert.deepEqual(events.at(-1), { type: 'done', offline: false });
  assert.equal(mock.requests.length, beforeCount + 1);

  const sent = mock.requests.at(-1).body;
  assert.match(sent.messages[0].content, /Title: Mona Lisa/);
  assert.deepEqual(
    sent.messages.slice(1),
    [{ role: 'user', content: 'Tell me about the Mona Lisa' }],
  );
});

test('answers with the offline fallback when the model times out', async () => {
  const started = Date.now();
  const events = await postChat({
    messages: [{ role: 'user', content: 'Slow answer please [mock:timeout]' }],
    language: 'en',
  });
  const elapsed = Date.now() - started;

  assert.ok(elapsed < 3000, `timeout should use OLLAMA_TIMEOUT_MS (took ${elapsed}ms)`);
  const offline = events.find((event) => event.type === 'offline');
  assert.ok(offline, 'expected an offline event');
  assert.match(offline.message, /curator is offline/i);
  assert.deepEqual(events.at(-1), { type: 'done', offline: true });
});

test('needsReview work says details are unverified and never calls the model', async () => {
  const beforeCount = mock.requests.length;
  const events = await postChat({
    messages: [{ role: 'user', content: 'What is the price and who owns it?' }],
    language: 'en',
    artworkSlug: 'agaseke-baskets',
  });

  const text = tokenText(events);
  assert.match(text, /under review/i);
  assert.match(text, /unverified/i);
  assert.ok(!/\$|USD|RWF|\d/.test(text), 'guard answer must not invent prices or dates');
  assert.equal(mock.requests.length, beforeCount, 'model must not be called for unverified records');
  assert.deepEqual(events.at(-1), { type: 'done', offline: false });
});

test('data-only work says details are unavailable and never calls the model', async () => {
  const beforeCount = mock.requests.length;
  const events = await postChat({
    messages: [{ role: 'user', content: 'Show me the image and sale history' }],
    language: 'en',
    artworkSlug: 'interchange',
  });

  const text = tokenText(events);
  assert.match(text, /data-only/i);
  assert.match(text, /unavailable/i);
  assert.ok(!/\$|USD|RWF|\d/.test(text), 'guard answer must not invent facts');
  assert.equal(mock.requests.length, beforeCount, 'model must not be called for data-only records');
  assert.deepEqual(events.at(-1), { type: 'done', offline: false });
});

test('offline fallback still works when Ollama is unreachable', async () => {
  await mock.close();
  mock = null;

  const events = await postChat({
    messages: [{ role: 'user', content: 'Tell me about Imigongo' }],
    language: 'en',
  });

  const offline = events.find((event) => event.type === 'offline');
  assert.ok(offline, 'expected an offline event');
  assert.match(offline.message, /curator is offline/i);
  assert.deepEqual(events.at(-1), { type: 'done', offline: true });
});
