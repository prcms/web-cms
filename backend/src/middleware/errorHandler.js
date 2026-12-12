import { AppError, ERROR_CODES } from '../utils/errors.js';
import { logger } from '../config/logger.js';

export function notFoundHandler(_req, res) {
  res.status(404).json({
    error: {
      code: ERROR_CODES.NOT_FOUND,
      message: 'Not found.',
      details: [],
    },
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json(err.toEnvelope());
  }

  logger.error('Unhandled request error', { name: err?.name, code: err?.code });
  return res.status(500).json({
    error: {
      code: ERROR_CODES.INTERNAL_ERROR,
      message: 'An unexpected error occurred.',
      details: [],
    },
  });
}
