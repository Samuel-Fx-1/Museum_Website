'use strict';

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

function parseOrigins(value) {
  return String(value || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

// CURATOR_ENABLED turns the AI curator on or off. In production it is off by
// default, so the widget shows the friendly offline message until a model is
// configured. In development it is on by default.
function parseCuratorEnabled(env) {
  const raw = process.env.CURATOR_ENABLED;
  if (raw === undefined || raw.trim() === '') {
    return env !== 'production';
  }
  return /^(1|true|yes|on)$/i.test(raw.trim());
}

/**
 * Exchange rate data.
 * The value is never hardcoded in the client; it always comes from here.
 * We only read it once at boot, so a rate change needs a server restart.
 */
function readRates() {
  const rawRate = process.env.USD_TO_RWF;
  const usdToRwf = Number(rawRate);
  const rateIsValid = rawRate !== undefined && rawRate !== '' && Number.isFinite(usdToRwf) && usdToRwf > 0;

  return {
    usdToRwf,
    rateIsValid,
    asOf: process.env.USD_TO_RWF_AS_OF || new Date().toISOString().slice(0, 10),
    source: process.env.USD_TO_RWF_SOURCE || 'National Bank of Rwanda',
  };
}

const env = process.env.NODE_ENV || 'development';

const config = {
  env,
  port: Number(process.env.PORT) || 5000,
  // Local development listens on loopback only. Hosting platforms need 0.0.0.0.
  host: process.env.HOST || (env === 'production' ? '0.0.0.0' : '127.0.0.1'),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/museum',
  clientOrigins: parseOrigins(process.env.CLIENT_ORIGIN),
  curatorEnabled: parseCuratorEnabled(env),
  rates: readRates(),
  ollama: {
    baseUrl: (process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434').replace(/\/+$/, ''),
    model: process.env.OLLAMA_MODEL || 'deepseek-v4-flash',
    timeoutMs: (() => {
      const value = Number(process.env.OLLAMA_TIMEOUT_MS);
      return Number.isFinite(value) && value > 0 ? value : 120000;
    })(),
  },
};

module.exports = config;
module.exports.parseCuratorEnabled = parseCuratorEnabled;
