'use strict';

/**
 * Small mock of Ollama's POST /api/chat streaming endpoint.
 *
 *   node scripts/mockOllama.js            (listens on 127.0.0.1:11435)
 *   OLLAMA_BASE_URL=http://127.0.0.1:11435 node server.js
 *
 * It streams newline-delimited JSON (NDJSON) and deliberately splits JSON
 * lines across TCP chunks. The last user message can select a mode:
 *   [mock:timeout]  accept the request and never send a response
 *   [mock:error]    answer with an Ollama-style error line
 *   anything else   stream a short answer, one token per line
 *
 * Tests import startMockOllama(); the script also runs as a standalone server.
 */

const http = require('node:http');

const DEFAULT_PORT = 11435;
const DEFAULT_ANSWER = 'Mock curator: The Mona Lisa is in Paris — Cézanne admired it.';

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', () => resolve(''));
  });
}

function startMockOllama({ port = 0, host = '127.0.0.1' } = {}) {
  const requests = [];
  const sockets = new Set();

  const server = http.createServer(async (req, res) => {
    if (req.method !== 'POST' || req.url !== '/api/chat') {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'not found' }));
      return;
    }

    const rawBody = await readBody(req);
    let body = {};
    try {
      body = JSON.parse(rawBody);
    } catch {
      body = {};
    }
    requests.push({ body, at: Date.now() });

    const messages = Array.isArray(body.messages) ? body.messages : [];
    const lastUser = [...messages].reverse().find((message) => message.role === 'user');
    const prompt = lastUser ? String(lastUser.content || '') : '';

    if (prompt.includes('[mock:timeout]')) {
      // Leave the socket open with no headers. The museum server must time out.
      req.on('close', () => {
        // Client aborted after its timeout; nothing else to clean up.
      });
      return;
    }

    res.writeHead(200, {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });

    if (prompt.includes('[mock:error]')) {
      res.write(`${JSON.stringify({ error: 'mock model failed to load' })}\n`);
      res.end();
      return;
    }

    const answer = DEFAULT_ANSWER;
    const tokens = answer.match(/.{1,18}/gs) || [answer];
    const lines = tokens.map((content) => JSON.stringify({
      model: body.model || 'mock-model',
      created_at: new Date().toISOString(),
      message: { role: 'assistant', content },
      done: false,
    }));
    lines.push(JSON.stringify({
      model: body.model || 'mock-model',
      created_at: new Date().toISOString(),
      message: { role: 'assistant', content: '' },
      done: true,
      total_duration: 1000,
    }));

    const payload = Buffer.from(`${lines.join('\n')}\n`, 'utf8');
    const chunkSize = 13; // Smaller than a JSON line, and splits UTF-8 bytes too.
    let offset = 0;

    const writeNext = () => {
      if (res.writableEnded || res.destroyed) return;
      if (offset >= payload.length) {
        res.end();
        return;
      }
      const end = Math.min(offset + chunkSize, payload.length);
      res.write(payload.subarray(offset, end));
      offset = end;
      setTimeout(writeNext, 4);
    };

    // Start on the next tick so the response headers flush first.
    setTimeout(writeNext, 4);
  });

  server.on('connection', (socket) => {
    sockets.add(socket);
    socket.on('close', () => sockets.delete(socket));
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      const address = server.address();
      const url = `http://${host}:${address.port}`;
      resolve({
        url,
        port: address.port,
        requests,
        server,
        close() {
          return new Promise((done) => {
            for (const socket of sockets) socket.destroy();
            server.close(() => done());
          });
        },
      });
    });
  });
}

if (require.main === module) {
  const port = Number(process.env.MOCK_OLLAMA_PORT) || DEFAULT_PORT;
  startMockOllama({ port }).then((mock) => {
    console.log(`[mock-ollama] listening on ${mock.url}`);
    console.log(`[mock-ollama] use OLLAMA_BASE_URL=${mock.url}`);
  });
}

module.exports = { startMockOllama, DEFAULT_ANSWER };
