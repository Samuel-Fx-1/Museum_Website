'use strict';

const express = require('express');
const { z } = require('zod');

const Artwork = require('../models/Artwork');
const asyncHandler = require('../lib/asyncHandler');
const { HttpError } = require('../lib/errors');
const { validateQuery } = require('../middleware/validate');

const router = express.Router();

const SORT_VALUES = ['relevance', 'valuation-desc', 'valuation-asc', 'year-asc', 'year-desc', 'title-asc'];

const optionalPrice = z.preprocess(
  (value) => (value === '' || value === undefined || value === null ? undefined : Number(value)),
  z.number().min(0).max(100000).optional()
);

const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(''),
  category: z.enum(['all', 'world', 'rwandan', 'top-valued']).optional().default('all'),
  sort: z.enum(SORT_VALUES).optional().default('relevance'),
  // Price range in USD millions, for example minPrice=100 for USD 100 million.
  minPrice: optionalPrice,
  maxPrice: optionalPrice,
  page: z.coerce.number().int().min(1).max(10000).optional().default(1),
  limit: z.coerce.number().int().min(1).max(48).optional().default(12),
});

const slugParamsSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'must contain only lowercase letters, numbers and hyphens'),
});

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildFilter({ category, minPrice, maxPrice }) {
  const filter = {};

  if (category === 'world') {
    filter.category = 'world-masterpiece';
  } else if (category === 'rwandan') {
    filter.category = 'rwandan-heritage';
  } else if (category === 'top-valued') {
    // Only auction and reported private sale prices belong in this view.
    // Historic insurance values and works that are not for sale stay out.
    filter['valuation.priceType'] = { $in: ['auction', 'private-reported'] };
    filter['valuation.amount'] = { $ne: null, $exists: true };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    const amount = { $ne: null, $exists: true };
    if (minPrice !== undefined) amount.$gte = minPrice * 1000000;
    if (maxPrice !== undefined) amount.$lte = maxPrice * 1000000;
    filter['valuation.amount'] = amount;
    // Price search uses sale prices only, never historic insurance figures.
    filter['valuation.priceType'] = filter['valuation.priceType'] || {
      $in: ['auction', 'private-reported'],
    };
  }

  return filter;
}

function amountOf(doc) {
  const value = doc.valuation && doc.valuation.amount;
  return Number.isFinite(value) ? value : null;
}

function compareAmount(a, b, direction) {
  const av = amountOf(a);
  const bv = amountOf(b);
  // Works with no price always go last, in both directions.
  if (av === null && bv === null) return 0;
  if (av === null) return 1;
  if (bv === null) return -1;
  return (av - bv) * direction;
}

function compareYear(a, b, direction) {
  const av = Number.isFinite(a.yearStart) ? a.yearStart : null;
  const bv = Number.isFinite(b.yearStart) ? b.yearStart : null;
  if (av === null && bv === null) return 0;
  if (av === null) return 1;
  if (bv === null) return -1;
  return (av - bv) * direction;
}

function sortArtworks(docs, sort, textScored) {
  const list = docs.slice();
  const titleOf = (doc) => (doc.title && doc.title.en) || '';
  // Equal values keep a stable order: title A-Z, then slug.
  const compareTitle = (a, b) =>
    titleOf(a).localeCompare(titleOf(b)) || String(a.slug || '').localeCompare(String(b.slug || ''));

  if (sort === 'valuation-desc') {
    list.sort((a, b) => compareAmount(a, b, -1) || compareTitle(a, b));
  } else if (sort === 'valuation-asc') {
    list.sort((a, b) => compareAmount(a, b, 1) || compareTitle(a, b));
  } else if (sort === 'year-asc') {
    list.sort((a, b) => compareYear(a, b, 1) || compareTitle(a, b));
  } else if (sort === 'year-desc') {
    list.sort((a, b) => compareYear(a, b, -1) || compareTitle(a, b));
  } else if (sort === 'title-asc') {
    list.sort(compareTitle);
  } else if (textScored) {
    list.sort(
      (a, b) =>
        (b.score || 0) - (a.score || 0) ||
        Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
        compareAmount(a, b, -1) ||
        compareTitle(a, b)
    );
  } else {
    list.sort(
      (a, b) =>
        Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
        compareAmount(a, b, -1) ||
        compareTitle(a, b)
    );
  }

  return list;
}

/**
 * Text index first, so word matches rank sensibly.
 * If nothing matched (for example a partial word such as "mona lis"),
 * fall back to a case-insensitive regex across both languages, the artist,
 * the artist's nationality and the place where the work was made.
 */
async function findWithSearch({ q, category, sort, minPrice, maxPrice, page, limit }) {
  const baseFilter = buildFilter({ category, minPrice, maxPrice });
  const effectiveSort = category === 'top-valued' ? 'valuation-desc' : sort;
  const skip = (page - 1) * limit;

  let docs = [];
  let textScored = false;

  if (q) {
    const textFilter = { ...baseFilter, $text: { $search: q } };
    const textDocs = await Artwork.find(textFilter, { score: { $meta: 'textScore' } }).lean();

    if (textDocs.length > 0) {
      docs = textDocs;
      textScored = true;
    } else {
      // Regex fallback for partial words and substrings.
      const regex = new RegExp(escapeRegex(q), 'i');
      const regexFilter = {
        ...baseFilter,
        $or: [
          { 'title.en': regex },
          { 'title.rw': regex },
          { 'artist.name': regex },
          { 'artist.nationality.en': regex },
          { 'artist.nationality.rw': regex },
          { 'placeCreated.en': regex },
          { 'placeCreated.rw': regex },
          { 'description.en': regex },
          { 'description.rw': regex },
          { 'medium.en': regex },
          { 'medium.rw': regex },
        ],
      };
      docs = await Artwork.find(regexFilter).lean();
    }
  } else {
    docs = await Artwork.find(baseFilter).lean();
  }

  const sorted = sortArtworks(docs, effectiveSort, textScored);

  return {
    data: sorted.slice(skip, skip + limit),
    total: sorted.length,
  };
}

// GET /api/artworks?q=&category=&sort=&minPrice=&maxPrice=&page=&limit=
router.get(
  '/',
  validateQuery(listQuerySchema),
  asyncHandler(async (req, res) => {
    const { q, category, sort, minPrice, maxPrice, page, limit } = req.validatedQuery;

    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      throw HttpError.badRequest('INVALID_PRICE_RANGE', 'minPrice must not be greater than maxPrice.');
    }

    const { data, total } = await findWithSearch({
      q,
      category,
      sort,
      minPrice,
      maxPrice,
      page,
      limit,
    });

    res.json({
      data,
      meta: { total, page, limit },
    });
  })
);

// GET /api/artworks/featured
router.get(
  '/featured',
  asyncHandler(async (req, res) => {
    const data = await Artwork.find({ featured: true }).sort({ yearStart: 1, _id: 1 }).lean();
    res.json({ data });
  })
);

// GET /api/artworks/:slug
router.get(
  '/:slug',
  asyncHandler(async (req, res, next) => {
    const parsed = slugParamsSchema.safeParse(req.params);

    if (!parsed.success) {
      return next(HttpError.badRequest('INVALID_SLUG', 'The artwork slug is not valid.'));
    }

    const artwork = await Artwork.findOne({ slug: parsed.data.slug }).lean();

    if (!artwork) {
      return next(HttpError.notFound('ARTWORK_NOT_FOUND', 'No artwork exists with that slug.'));
    }

    return res.json({ data: artwork });
  })
);

module.exports = router;
// Exposed for unit tests of the filter and sort rules.
module.exports.SORT_VALUES = SORT_VALUES;
module.exports.buildFilter = buildFilter;
module.exports.sortArtworks = sortArtworks;
module.exports.findWithSearch = findWithSearch;
