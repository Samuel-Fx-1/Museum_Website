'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

let appServer;
let baseUrl;

before(async () => {
  // Production default: CURATOR_ENABLED is not set, so the curator is off.
  process.env.NODE_ENV = 'production';
  delete process.env.CURATOR_ENABLED;

  const config = require('../config');
  assert.equal(config.curatorEnabled, false, 'curator must be off by default in production');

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
});

test('disabled curator answers with the friendly offline message in both languages', async () => {
  for (const language of ['en', 'rw']) {
    const response = await fetch(`${baseUrl}/api/curator/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }], language }),
    });
    assert.equal(response.status, 200);
    const text = await response.text();
    const events = text
      .split('\n\n')
      .map((frame) => frame.trim())
      .filter((frame) => frame.startsWith('data:'))
      .map((frame) => JSON.parse(frame.slice(5).trim()));

    const offline = events.find((event) => event.type === 'offline');
    assert.ok(offline, 'expected an offline event');
    assert.match(offline.message, language === 'en' ? /curator is offline/i : /ntaboneka/);
    assert.deepEqual(events.at(-1), { type: 'done', offline: true });
  }

  const health = await (await fetch(`${baseUrl}/api/health`)).json();
  assert.equal(health.curatorEnabled, false);
});

test('CURATOR_ENABLED=false also wins in development', () => {
  const { parseCuratorEnabled } = require('../config');
  const previous = process.env.CURATOR_ENABLED;
  try {
    process.env.CURATOR_ENABLED = 'false';
    assert.equal(parseCuratorEnabled('development'), false);
    process.env.CURATOR_ENABLED = 'true';
    assert.equal(parseCuratorEnabled('production'), true);
    delete process.env.CURATOR_ENABLED;
    assert.equal(parseCuratorEnabled('development'), true);
    assert.equal(parseCuratorEnabled('production'), false);
  } finally {
    if (previous === undefined) delete process.env.CURATOR_ENABLED;
    else process.env.CURATOR_ENABLED = previous;
  }
});
