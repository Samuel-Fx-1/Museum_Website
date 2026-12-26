'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const artworksRouter = require('../routes/artworks');

const { buildFilter, sortArtworks, findWithSearch } = artworksRouter;

let appServer;
let baseUrl;

function doc(slug, title, amount) {
  return {
    slug,
    title: { en: title },
    valuation: amount === undefined ? { priceType: 'not-for-sale' } : { amount, priceType: amount === null ? 'not-for-sale' : 'auction' },
  };
}

const PRICED = [
  doc('high', 'High', 300000000),
  doc('none-b', 'Zeta', null),
  doc('low', 'Low', 100000000),
  doc('tie-b', 'Beta', 200000000),
  doc('none-a', 'Alpha', null),
  doc('tie-a', 'Alpha', 200000000),
];

before(async () => {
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
});

test('price ascending and descending both put works with no price last', () => {
  const asc = sortArtworks(PRICED, 'valuation-asc').map((item) => item.slug);
  const desc = sortArtworks(PRICED, 'valuation-desc').map((item) => item.slug);

  // Lowest sale price first, then the 200M tie, then the highest.
  assert.deepEqual(asc.slice(0, 3), ['low', 'tie-a', 'tie-b']);
  assert.equal(asc[3], 'high');
  assert.deepEqual(asc.slice(4), ['none-a', 'none-b']);

  // Highest sale price first (descending), unpriced works still at the end.
  assert.deepEqual(desc.slice(0, 3), ['high', 'tie-a', 'tie-b']);
  assert.equal(desc[3], 'low');
  assert.deepEqual(desc.slice(4), ['none-a', 'none-b']);
});

test('equal prices keep a stable order for any input order', () => {
  const reversed = PRICED.slice().reverse();
  for (const sort of ['valuation-asc', 'valuation-desc']) {
    assert.deepEqual(
      sortArtworks(PRICED, sort).map((item) => item.slug),
      sortArtworks(reversed, sort).map((item) => item.slug),
    );
  }
  // Same title, same price: slug breaks the tie.
  const sameTitle = [doc('b-slug', 'Same', 500), doc('a-slug', 'Same', 500)];
  assert.deepEqual(
    sortArtworks(sameTitle, 'valuation-asc').map((item) => item.slug),
    ['a-slug', 'b-slug'],
  );
});

test('price filter uses sale prices only and keeps the range bounds', () => {
  const filter = buildFilter({ category: 'all', minPrice: 100, maxPrice: 250 });
  assert.deepEqual(filter['valuation.amount'], {
    $ne: null,
    $exists: true,
    $gte: 100000000,
    $lte: 250000000,
  });
  assert.deepEqual(filter['valuation.priceType'], {
    $in: ['auction', 'private-reported'],
  });
});

test('search, price range and sort work together for Klimt works', async () => {
  const asc = await findWithSearch({
    q: 'Klimt',
    category: 'all',
    sort: 'valuation-asc',
    minPrice: 100,
    maxPrice: 250,
    page: 1,
    limit: 48,
  });
  const desc = await findWithSearch({
    q: 'Klimt',
    category: 'all',
    sort: 'valuation-desc',
    minPrice: 100,
    maxPrice: 250,
    page: 1,
    limit: 48,
  });

  assert.ok(asc.total > 0, 'expected at least one Klimt work in the 100-250M range');
  assert.equal(asc.total, desc.total);
  assert.deepEqual(
    asc.data.map((item) => item.slug),
    desc.data.map((item) => item.slug).reverse(),
  );

  for (const item of asc.data) {
    const haystack = [
      item.title.en,
      item.title.rw,
      item.artist && item.artist.name,
    ]
      .filter(Boolean)
      .join(' ');
    assert.match(haystack, /klimt/i);
    const amount = item.valuation.amount;
    assert.ok(amount >= 100000000 && amount <= 250000000, `amount out of range: ${amount}`);
    assert.ok(
      ['auction', 'private-reported'].includes(item.valuation.priceType),
      `unexpected price type: ${item.valuation.priceType}`,
    );
  }

  const amounts = asc.data.map((item) => item.valuation.amount);
  assert.deepEqual(amounts, amounts.slice().sort((a, b) => a - b));
});

test('the API applies the combined search, price filter and sort', async () => {
  const response = await fetch(
    `${baseUrl}/api/artworks?q=Klimt&minPrice=100&maxPrice=250&sort=valuation-asc&limit=48`,
  );
  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.ok(payload.meta.total > 0);
  const amounts = payload.data.map((item) => item.valuation.amount);
  assert.deepEqual(amounts, amounts.slice().sort((a, b) => a - b));
  payload.data.forEach((item) => {
    assert.ok(item.valuation.amount >= 100000000 && item.valuation.amount <= 250000000);
  });
});
