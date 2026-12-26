'use strict';

const express = require('express');

const config = require('../config');
const { HttpError } = require('../lib/errors');

const router = express.Router();

// GET /api/config/rates -> { usdToRwf, asOf, source }
router.get('/rates', (req, res, next) => {
  if (!config.rates.rateIsValid) {
    return next(
      HttpError.unavailable(
        'RATES_UNAVAILABLE',
        'The exchange rate is not configured. Set USD_TO_RWF in server/.env to the National Bank of Rwanda rate.'
      )
    );
  }

  return res.json({
    usdToRwf: config.rates.usdToRwf,
    asOf: config.rates.asOf,
    source: config.rates.source,
  });
});

module.exports = router;
