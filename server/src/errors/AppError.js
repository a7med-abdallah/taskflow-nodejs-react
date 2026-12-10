import { t } from '../utils/i18n.js';
import { ERROR_CODES } from './errorCodes.js';

// Expected errors. Throw them anywhere, errorHandler sends the JSON response.
//   throw new AppError('AUTH_INVALID_CREDENTIALS');
//   throw new AppError('VALIDATION_FAILED', { details });
//   throw new AppError('ROUTE_NOT_FOUND', { params: { path: req.originalUrl } });
export class AppError extends Error {
  constructor(code, { params = {}, details = null, cause } = {}) {
    const definition = ERROR_CODES[code] ?? ERROR_CODES.INTERNAL_ERROR;
    super(t('en', definition.messageKey, params), { cause });

    this.name = 'AppError';
    this.code = code;
    this.statusCode = definition.status;
    this.status = definition.status < 500 ? 'fail' : 'error';
    this.messageKey = definition.messageKey;
    this.params = params;
    this.details = details;
  }
}
