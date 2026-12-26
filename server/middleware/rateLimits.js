'use strict';

const rateLimit = require('express-rate-limit');

const windowMs = 15 * 60 * 1000;

function makeLimiter({ limit, windowMs: customWindow, message }) {
  return rateLimit({
    windowMs: customWindow || windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        error: {
          code: 'RATE_LIMITED',
          message,
        },
      });
    },
  });
}

// General API limit.
const apiLimiter = makeLimiter({
  limit: 300,
  message: 'Too many requests. Please slow down and try again in a few minutes.',
});

// The curator calls a local model, so it gets a much stricter limit.
const curatorLimiter = makeLimiter({
  limit: 20,
  windowMs: 10 * 60 * 1000,
  message: 'Too many curator messages. Please wait a few minutes before asking again.',
});

module.exports = { apiLimiter, curatorLimiter };
