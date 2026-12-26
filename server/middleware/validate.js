'use strict';

const { HttpError } = require('../lib/errors');

function formatIssues(issues) {
  return issues
    .map((issue) => {
      const field = issue.path.length ? issue.path.join('.') : 'body';
      return `${field}: ${issue.message}`;
    })
    .join('; ');
}

function validate(schema, source) {
  return function validateMiddleware(req, res, next) {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      return next(
        HttpError.badRequest(
          'VALIDATION_ERROR',
          `Invalid ${source === 'query' ? 'query parameters' : 'request body'}. ${formatIssues(result.error.issues)}`
        )
      );
    }

    // Re-assign so controllers always read parsed, typed values.
    if (source === 'query') {
      req.validatedQuery = result.data;
    } else {
      req.validatedBody = result.data;
    }

    return next();
  };
}

const validateQuery = (schema) => validate(schema, 'query');
const validateBody = (schema) => validate(schema, 'body');

module.exports = { validateQuery, validateBody };
