'use strict';

/**
 * Express 4 does not catch rejected promises from async handlers.
 * This wrapper forwards them to the central error handler.
 */
function asyncHandler(handler) {
  return function wrapped(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
