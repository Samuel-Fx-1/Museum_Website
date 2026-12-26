/**
 * Thin API helper for the museum server.
 * The base URL comes from VITE_API_URL (see .env.example).
 * The old name VITE_API_BASE_URL still works as a fallback.
 */

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://127.0.0.1:5000'
).replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, code, status) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

function buildUrl(path, params) {
  const url = new URL(`${API_BASE_URL}${path}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return;
      url.searchParams.set(key, String(value));
    });
  }
  return url;
}

async function request(path, { params, signal } = {}) {
  let response;
  try {
    response = await fetch(buildUrl(path, params), {
      headers: { Accept: 'application/json' },
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Cannot reach the museum server.', 'NETWORK_ERROR', 0);
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const error = payload && payload.error;
    throw new ApiError(
      (error && error.message) || `Request failed (${response.status})`,
      (error && error.code) || 'REQUEST_FAILED',
      response.status,
    );
  }

  return payload;
}

export function getHealth({ signal } = {}) {
  return request('/api/health', { signal });
}

export function getRates({ signal } = {}) {
  return request('/api/config/rates', { signal });
}

export function getArtworks(params = {}, { signal } = {}) {
  return request('/api/artworks', { params, signal });
}

export function getFeatured({ signal } = {}) {
  return request('/api/artworks/featured', { signal });
}

export function getArtwork(slug, { signal } = {}) {
  return request(`/api/artworks/${encodeURIComponent(slug)}`, { signal });
}

/**
 * Send a curator conversation to the museum server and read its stream.
 * The server answers with server-sent events:
 *   { type: "token", token } | { type: "offline", message } | { type: "done", offline }
 * The browser never calls Ollama; only this server route does.
 */
export async function streamCuratorChat(
  { messages, language, artworkSlug },
  { signal, onEvent } = {},
) {
  const body = { messages, language };
  if (artworkSlug) body.artworkSlug = artworkSlug;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/curator/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Cannot reach the museum server.', 'NETWORK_ERROR', 0);
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    const error = payload && payload.error;
    throw new ApiError(
      (error && error.message) || `Request failed (${response.status})`,
      (error && error.code) || 'REQUEST_FAILED',
      response.status,
    );
  }

  if (!response.body) {
    throw new ApiError('This browser cannot stream the curator answer.', 'STREAM_UNAVAILABLE', 0);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  const emitFrames = () => {
    let boundary = buffer.indexOf('\n\n');
    while (boundary !== -1) {
      const frame = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      boundary = buffer.indexOf('\n\n');

      const data = frame
        .split('\n')
        .filter((line) => line.startsWith('data:'))
        .map((line) => line.slice(5).trimStart())
        .join('\n');

      if (!data) continue;

      let parsed;
      try {
        parsed = JSON.parse(data);
      } catch {
        continue;
      }
      if (onEvent) onEvent(parsed);
    }
  };

  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');
      emitFrames();
    }
    buffer += decoder.decode().replace(/\r\n/g, '\n');
    emitFrames();
  } finally {
    if (typeof reader.releaseLock === 'function') reader.releaseLock();
  }
}
