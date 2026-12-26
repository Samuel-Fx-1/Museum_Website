'use strict';

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoose = require('mongoose');

const config = require('./config');
const artworksRouter = require('./routes/artworks');
const configRouter = require('./routes/config');
const curatorRouter = require('./routes/curator');
const { apiLimiter } = require('./middleware/rateLimits');
const { HttpError } = require('./lib/errors');

const app = express();

// We sit behind no proxy by default; set this if you deploy behind one.
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(helmet());
app.use(express.json({ limit: '16kb' }));

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin/server tools (curl, health checks) that send no Origin.
      if (!origin) {
        return callback(null, true);
      }

      if (config.clientOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new HttpError(403, 'CORS_FORBIDDEN', 'This origin is not allowed to call the API.'));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
    maxAge: 600,
  })
);

app.use('/api', apiLimiter);

app.get('/api/health', (req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];

  res.json({
    status: 'ok',
    uptimeSec: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    database: states[mongoose.connection.readyState] || 'unknown',
    curatorModel: config.ollama.model,
    curatorEnabled: config.curatorEnabled,
  });
});

app.use('/api/artworks', artworksRouter);
app.use('/api/config', configRouter);
app.use('/api/curator', curatorRouter);

app.use('/api', (req, res, next) => {
  next(HttpError.notFound('NOT_FOUND', `No API route for ${req.method} ${req.originalUrl}.`));
});

// Central error handler. Every error becomes { error: { code, message } }.
app.use((err, req, res, next) => {
  if (res.headersSent) {
    // An SSE stream already started; the curator route handles its own errors.
    return next(err);
  }

  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message } });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: { code: 'INVALID_JSON', message: 'The request body is not valid JSON.' },
    });
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'The request body is too large.' },
    });
  }

  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({
      error: { code: 'INVALID_DATA', message: 'The request contains data the API cannot accept.' },
    });
  }

  console.error('[error]', err);

  return res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong on the server. Please try again.',
    },
  });
});

async function start() {
  try {
    await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 });
    console.log(`[db] connected to ${mongoose.connection.name}`);

    const server = app.listen(config.port, config.host, () => {
      console.log(`[api] listening on http://${config.host}:${config.port}`);
      console.log(`[api] CORS allowed origins: ${config.clientOrigins.join(', ')}`);
      console.log(`[api] curator enabled: ${config.curatorEnabled}`);
      console.log(`[api] curator model: ${config.ollama.model} at ${config.ollama.baseUrl}`);

      if (!config.rates.rateIsValid) {
        console.warn('[api] USD_TO_RWF is missing or invalid; /api/config/rates will return 503.');
      }
    });

    const shutdown = (signal) => {
      console.log(`\n[api] ${signal} received, closing server.`);
      server.close(() => {
        mongoose.connection.close(false).finally(() => process.exit(0));
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('[db] connection failed:', error.message);
    console.error('[db] check MONGODB_URI in server/.env and that MongoDB is running.');
    process.exit(1);
  }
}

if (require.main === module) {
  start();
}

module.exports = app;
