import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { AppError } from '../errors/AppError.js';
import { t } from '../utils/i18n.js';

// Convert known library errors to AppError. Unknown errors return null (= 500).
function toAppError(err) {
  if (err instanceof AppError) return err;

  // express.json()
  if (err.type === 'entity.parse.failed') return new AppError('INVALID_JSON');
  if (err.type === 'entity.too.large') return new AppError('PAYLOAD_TOO_LARGE');

  // Mongoose / MongoDB
  if (err.name === 'CastError') {
    return new AppError('INVALID_ID', { params: { path: err.path, value: err.value } });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue ?? {})[0] ?? 'field';
    return new AppError('DUPLICATE_VALUE', { params: { field } });
  }
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => ({ path: e.path, message: e.message }));
    return new AppError('VALIDATION_FAILED', { details });
  }

  // jsonwebtoken
  if (err.name === 'TokenExpiredError') return new AppError('AUTH_TOKEN_EXPIRED');
  if (err.name === 'JsonWebTokenError') return new AppError('AUTH_TOKEN_INVALID');

  return null;
}

// Must be the LAST middleware in app.js
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const error = toAppError(err) ?? new AppError('INTERNAL_ERROR');

  if (error.statusCode >= 500) {
    logger.error({ err, path: req.originalUrl, method: req.method }, 'Unhandled server error');
  }

  const body = {
    status: error.status,
    code: error.code,
    message: t(req.lang, error.messageKey, error.params),
  };
  if (error.details) body.details = error.details;
  if (env.NODE_ENV === 'development') body.stack = err.stack;

  res.status(error.statusCode).json(body);
}

// Runs when no route matched
export function notFoundHandler(req, _res, next) {
  next(new AppError('ROUTE_NOT_FOUND', { params: { path: req.originalUrl } }));
}
