'use strict';

/**
 * Every error the API sends has the same shape:
 *   { error: { code, message } }
 * Controllers throw HttpError, or anything else, and the central handler
 * in server.js turns it into that shape.
 */
class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
  }

  static badRequest(code, message) {
    return new HttpError(400, code, message);
  }

  static notFound(code, message) {
    return new HttpError(404, code, message);
  }

  static unavailable(code, message) {
    return new HttpError(503, code, message);
  }
}

module.exports = { HttpError };
