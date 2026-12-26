/**
 * Currency formatting without relying on Intl compact notation for Kinyarwanda,
 * because browser support for it is unreliable.
 * Input value is already converted into the target currency.
 */

const CURRENCY_CODE = {
  USD: 'USD',
  FRW: 'FRW',
};

function cleanNumber(value, maximumFractionDigits) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits }).format(value);
}

function compactEnglish(value, currency) {
  const abs = Math.abs(value);
  const prefix = currency === 'USD' ? '$' : 'FRW ';

  if (abs >= 1e9) {
    return `${prefix}${cleanNumber(value / 1e9, 0)}B`;
  }
  if (abs >= 1e6) {
    return `${prefix}${cleanNumber(value / 1e6, 1)}M`;
  }
  if (abs >= 1e3) {
    return `${prefix}${cleanNumber(value / 1e3, 1)}K`;
  }

  return `${prefix}${cleanNumber(value, 2)}`;
}

function compactKinyarwanda(value, currency) {
  const abs = Math.abs(value);
  const code = CURRENCY_CODE[currency] || currency;

  if (abs >= 1e9) {
    return `${code} miliyari ${cleanNumber(value / 1e9, 0)}`;
  }
  if (abs >= 1e6) {
    return `${code} miliyoni ${cleanNumber(value / 1e6, 1)}`;
  }
  if (abs >= 1e3) {
    return `${code} ibihumbi ${cleanNumber(value / 1e3, 1)}`;
  }

  return `${code} ${cleanNumber(value, 2)}`;
}

/**
 * Format an amount in the given currency for display.
 * @param {number} value amount in the target currency
 * @param {"USD"|"FRW"} currency
 * @param {"en"|"rw"} language
 */
export function formatCompact(value, currency, language) {
  if (!Number.isFinite(value)) return '';
  return language === 'rw'
    ? compactKinyarwanda(value, currency)
    : compactEnglish(value, currency);
}

/**
 * Format a number of seconds as m:ss for audio playback.
 * @param {number} seconds
 */
export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}
