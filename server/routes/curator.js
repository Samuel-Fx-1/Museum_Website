'use strict';

const express = require('express');
const { StringDecoder } = require('node:string_decoder');
const { z } = require('zod');

const config = require('../config');
const Artwork = require('../models/Artwork');
const asyncHandler = require('../lib/asyncHandler');
const { HttpError } = require('../lib/errors');
const { validateBody } = require('../middleware/validate');
const { curatorLimiter } = require('../middleware/rateLimits');

const router = express.Router();

const MAX_HISTORY = 10;
const MAX_MESSAGE_LENGTH = 500;

const chatBodySchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH),
      })
    )
    .min(1)
    .max(MAX_HISTORY),
  language: z.enum(['en', 'rw']).optional().default('en'),
  artworkSlug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
});

const OFFLINE_MESSAGE = {
  en: 'The museum curator is offline right now. Please try again later. The rest of the museum still works.',
  rw: 'Umujyanama w\'inzu ndangamurage ntaboneka ubu. Ongera ugerageze nyuma. Ibindi byose by\'inzu ndangamurage biracyakora.',
};

// Records under review and data-only records must never be padded with
// invented facts, so these answers do not call the language model.
const UNVERIFIED_MESSAGE = {
  en: 'This record is under review. Its details are unverified, so I cannot confirm facts about it yet. Please check back later.',
  rw: 'Iyi nyandiko iri mu rwego rwo kugenzurwa. Ibisobanuro byayo ntibyemejwe, bityo sinshobora kwemeza amakuru yayo ubu. Ongera ugerageze nyuma.',
};

const DATA_ONLY_MESSAGE = {
  en: 'This is a data-only record. Details beyond the catalogue entry are unavailable, and no image is available for it. I cannot give more facts.',
  rw: 'Iyi ni nyandiko y\'amakuru gusa. Ibisobanuro birenze ibyanditswe mu gitabo ntibiboneka, kandi nta foto iboneka kuri yo. Sinshobora gutanga amakuru menshi.',
};

function pickLang(value) {
  return typeof value === 'string' && value.trim() ? value.trim() : '—';
}

function buildArtworkContext(artwork) {
  const valuation = artwork.valuation || {};
  const amount =
    valuation.amount === null || valuation.amount === undefined
      ? 'no market price (not for sale; do not give any price)'
      : `${valuation.currency || 'USD'} ${valuation.amount.toLocaleString('en-US')}`;

  const priceTypeNote = {
    auction: 'public auction result',
    'private-reported': 'reported estimate from a private sale, not an auction result',
    insured: 'historic insurance figure, not a sale price',
    'not-for-sale': 'not for sale',
  }[valuation.priceType] || pickLang(valuation.priceType);

  const provenance = (artwork.provenance || [])
    .slice()
    .sort((a, b) => a.sortYear - b.sortYear)
    .map((event) => `- ${event.yearLabel} (${event.type}): ${pickLang(event.title.en)} — ${pickLang(event.description.en)}`)
    .join('\n');

  const hotspots = (artwork.hotspots || [])
    .map((pin) => `- ${pickLang(pin.title.en)} at ${pin.x}% / ${pin.y}%: ${pickLang(pin.description.en)}`)
    .join('\n');

  return [
    `Title: ${pickLang(artwork.title.en)}`,
    `Artist: ${pickLang(artwork.artist && artwork.artist.name)}`,
    `Artist nationality: ${pickLang(artwork.artist && artwork.artist.nationality && artwork.artist.nationality.en)}`,
    `Date: ${pickLang(artwork.yearLabel)}`,
    `Medium: ${pickLang(artwork.medium.en)}`,
    `Dimensions: ${pickLang(artwork.dimensions)}`,
    `Place created: ${pickLang(artwork.placeCreated && artwork.placeCreated.en)}`,
    `Location: ${pickLang(artwork.location && artwork.location.institution && artwork.location.institution.en)}, ${pickLang(
      artwork.location && artwork.location.city
    )}, ${pickLang(artwork.location && artwork.location.country)}`,
    `Story (English): ${pickLang(artwork.description && artwork.description.en)}`,
    `Story (Kinyarwanda): ${pickLang(artwork.description && artwork.description.rw)}`,
    `Valuation: price type: ${pickLang(valuation.priceType)} (${priceTypeNote}); amount: ${amount}; currency: ${pickLang(
      valuation.currency || 'none'
    )}; year: ${pickLang(
      valuation.year === null || valuation.year === undefined ? '' : String(valuation.year)
    )}; source note: ${pickLang(valuation.sourceNote && valuation.sourceNote.en)}`,
    `Provenance:\n${provenance || '- Not recorded'}`,
    `Highlights a visitor can click:\n${hotspots || '- Not recorded'}`,
  ].join('\n');
}

function buildSystemPrompt(artwork, language, collection) {
  const languageName = language === 'rw' ? 'Kinyarwanda' : 'English';

  const rules = [
    'You are the AI curator of the Interactive Digital Museum & Art Encyclopedia, a bilingual Kinyarwanda/English museum.',
    'Answer only about art, art history, and this museum and its collection. Politely refuse anything else.',
    'Answer only in the visitor\'s current language. Do not mix languages unless a name needs it.',
    'Use only the facts given below and well-established art history. Never invent dates, prices, owners or locations.',
    'If you are not sure, say "I\'m not sure" (in Kinyarwanda: "Ntabwo nzi neza") instead of guessing.',
    'Never present a historic insurance figure or an estimate as a market price. If a work has no market price, say that clearly and give no amount.',
    'Keep answers short: two to five sentences. Use plain language.',
  ];

  if (artwork) {
    rules.push(
      `The visitor is looking at this artwork. Use this record as your only source for its facts:\n${buildArtworkContext(artwork)}`
    );
  } else {
    const titles = (collection || [])
      .map((item) => {
        const name = item.title && item.title.en ? item.title.en : item.slug;
        const artist = item.artist && item.artist.name ? ` by ${item.artist.name}` : '';
        return `${name}${artist}`;
      })
      .join('; ');
    rules.push(
      `The visitor is in the main gallery. You may talk about the works in this museum collection: ${titles || 'Mona Lisa; Salvator Mundi; The Starry Night; Imigongo'}.`
    );
  }

  rules.push(`The visitor's current language is ${languageName}.`);

  return rules.join('\n\n');
}

function startSse(res) {
  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  // Stop proxies from buffering the stream.
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();
}

function sendEvent(res, payload) {
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

/**
 * POST /api/curator/chat
 * Body: { messages: [{ role, content }], language: "en" | "rw", artworkSlug? }
 * The browser never talks to Ollama. This route proxies the stream and
 * re-emits each token as a server-sent event.
 */
router.post('/chat', curatorLimiter, validateBody(chatBodySchema), asyncHandler(async (req, res) => {
  const { messages, language, artworkSlug } = req.validatedBody;

  // Curator turned off (default in production): answer with the friendly
  // offline message and never call a model.
  if (!config.curatorEnabled) {
    startSse(res);
    sendEvent(res, { type: 'offline', message: OFFLINE_MESSAGE[language] });
    sendEvent(res, { type: 'done', offline: true });
    res.end();
    return;
  }

  let artwork = null;

  if (artworkSlug) {
    artwork = await Artwork.findOne({ slug: artworkSlug }).lean();
    if (!artwork) {
      throw HttpError.notFound('ARTWORK_NOT_FOUND', 'No artwork exists with that slug.');
    }
  }

  // Cap the history again after parsing, and always keep the last 10 turns.
  const history = messages.slice(-MAX_HISTORY).map((message) => ({
    role: message.role,
    content: message.content.slice(0, MAX_MESSAGE_LENGTH),
  }));

  let collection = null;
  if (!artwork) {
    collection = await Artwork.find({}, { title: 1, artist: 1, slug: 1 }).sort({ yearStart: 1, _id: 1 }).lean();
  }

  // Guard records with gaps: answer with a fixed notice and never ask the
  // model to fill in missing or unverified details.
  if (artwork && (artwork.needsReview || artwork.dataOnly)) {
    startSse(res);
    const notice = artwork.needsReview ? UNVERIFIED_MESSAGE[language] : DATA_ONLY_MESSAGE[language];
    sendEvent(res, { type: 'token', token: notice });
    sendEvent(res, { type: 'done', offline: false });
    res.end();
    return;
  }

  const systemPrompt = buildSystemPrompt(artwork, language, collection);

  startSse(res);

  const abortController = new AbortController();
  const requestTimeout = setTimeout(() => abortController.abort(), config.ollama.timeoutMs);

  // If the visitor closes the panel, stop asking the model.
  res.on('close', () => {
    clearTimeout(requestTimeout);
    if (!res.writableEnded) {
      abortController.abort();
    }
  });

  let upstream;

  try {
    upstream = await fetch(`${config.ollama.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: abortController.signal,
      body: JSON.stringify({
        model: config.ollama.model,
        stream: true,
        messages: [{ role: 'system', content: systemPrompt }, ...history],
        options: { temperature: 0.4 },
      }),
    });
  } catch (error) {
    // Ollama is down. The rest of the app must keep working, so we answer
    // with a friendly message instead of an error page.
    clearTimeout(requestTimeout);
    sendEvent(res, { type: 'offline', message: OFFLINE_MESSAGE[language] });
    sendEvent(res, { type: 'done', offline: true });
    res.end();
    return;
  }

  if (!upstream.ok || !upstream.body) {
    clearTimeout(requestTimeout);
    sendEvent(res, { type: 'offline', message: OFFLINE_MESSAGE[language] });
    sendEvent(res, { type: 'done', offline: true });
    res.end();
    return;
  }

  let buffer = '';
  let finished = false;
  const decoder = new StringDecoder('utf8');

  const handleLine = (rawLine) => {
    const line = rawLine.trim();
    if (!line) return;

    let parsed;
    try {
      parsed = JSON.parse(line);
    } catch (error) {
      return;
    }

    if (parsed.error) {
      sendEvent(res, { type: 'offline', message: OFFLINE_MESSAGE[language] });
      finished = true;
      return;
    }

    const token = parsed.message && parsed.message.content;
    if (token) {
      sendEvent(res, { type: 'token', token });
    }

    if (parsed.done) {
      finished = true;
    }
  };

  try {
    // Ollama streams newline-delimited JSON, not SSE. We parse it line by
    // line and forward each content chunk as one SSE event. StringDecoder
    // keeps multi-byte UTF-8 characters intact across network chunks.
    for await (const chunk of upstream.body) {
      buffer += decoder.write(Buffer.from(chunk));

      let newlineIndex = buffer.indexOf('\n');

      while (newlineIndex !== -1 && !finished) {
        const line = buffer.slice(0, newlineIndex);
        buffer = buffer.slice(newlineIndex + 1);
        newlineIndex = buffer.indexOf('\n');
        handleLine(line);
      }

      if (finished) {
        break;
      }
    }

    buffer += decoder.end();
    if (!finished && buffer.trim()) {
      handleLine(buffer);
    }
  } catch (error) {
    // Connection dropped mid-answer: tell the client instead of hanging.
    if (!res.writableEnded) {
      sendEvent(res, { type: 'offline', message: OFFLINE_MESSAGE[language] });
      sendEvent(res, { type: 'done', offline: true });
      res.end();
    }
    clearTimeout(requestTimeout);
    return;
  }

  clearTimeout(requestTimeout);

  if (!res.writableEnded) {
    sendEvent(res, { type: 'done', offline: false });
    res.end();
  }
}));

module.exports = router;
