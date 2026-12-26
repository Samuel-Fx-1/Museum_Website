import test from 'node:test';
import assert from 'node:assert/strict';
import { dictionary } from '../src/i18n/dictionary.js';

// Identical values are allowed only for proper nouns and units.
const SAME_VALUE_ALLOWED = new Set([
  'lang.enShort',
  'lang.rwShort',
  'currency.usdShort',
  'currency.frwShort',
]);

test('English and Kinyarwanda have the same keys, none missing, extra or empty', () => {
  const en = Object.keys(dictionary.en);
  const rw = Object.keys(dictionary.rw);
  const enSet = new Set(en);
  const rwSet = new Set(rw);

  assert.deepEqual(
    en.filter((key) => !rwSet.has(key)),
    [],
    'keys missing from Kinyarwanda',
  );
  assert.deepEqual(
    rw.filter((key) => !enSet.has(key)),
    [],
    'extra keys in Kinyarwanda',
  );

  for (const key of en) {
    assert.equal(typeof dictionary.en[key], 'string', `en.${key} must be a string`);
    assert.equal(typeof dictionary.rw[key], 'string', `rw.${key} must be a string`);
    assert.ok(dictionary.en[key].trim().length > 0, `en.${key} is empty`);
    assert.ok(dictionary.rw[key].trim().length > 0, `rw.${key} is empty`);
  }
});

test('only allowlisted keys may have the same English and Kinyarwanda value', () => {
  const unexpected = Object.keys(dictionary.en).filter(
    (key) =>
      dictionary.en[key] === dictionary.rw[key] && !SAME_VALUE_ALLOWED.has(key),
  );
  assert.deepEqual(unexpected, [], 'untranslated Kinyarwanda strings found');
});
