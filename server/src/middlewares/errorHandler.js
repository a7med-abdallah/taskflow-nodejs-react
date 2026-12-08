import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { AppError } from '../utils/AppError.js';

function handleCastErrorDB(err) {
  return new AppError(`Invalid ${err.path}: ${err.value}`, 400);
}

function handleDuplicateFieldsDB(err) {
  const field = Object.keys(err.keyValue || {})[0] || 'field';
  return new AppError(`Duplicate value for ${field}. Please use another value.`, 409);
}

function handleValidationErrorDB(err) {
  const errors = Object.values(err.errors).map((el) => el.message);
  return new AppError(`Validation error: ${errors.join('. ')}`, 400);
}

export function errorHandler(err, req, res, _next) {
  let error = err;

  if (error.name === 'CastError') error = handleCastErrorDB(error);
  if (error.code === 11000) error = handleDuplicateFieldsDB(error);
  if (error.name === 'ValidationError') error = handleValidationErrorDB(error);
  if (error.name === 'JsonWebTokenError') error = new AppError('Invalid token. Please log in again.', 401);
  if (error.name === 'TokenExpiredError') error = new AppError('Your token has expired. Please log in again.', 401);

  const statusCode = error.statusCode || 500;
  const status = error.status || 'error';

  if (statusCode >= 500) {
    logger.error({ err: error, path: req.originalUrl, method: req.method }, 'Unhandled server error');
  }

  const response = {
    status,
    message: error.isOperational ? error.message : 'Something went wrong on the server.',
  };

  if (error.details) {
    response.details = error.details;
  }

  if (env.NODE_ENV === 'development') {
    response.stack = error.stack;
  }

  res.status(statusCode).json(response);
}
