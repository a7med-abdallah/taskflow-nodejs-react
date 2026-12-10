// All API error codes in one place.
// Error response shape: { status, code, message, details? }
// - code: fixed English id, the client can check it (e.g. 'AUTH_REFRESH_CONFLICT')
// - message: translated from messageKey using the request language
export const ERROR_CODES = Object.freeze({
  // Generic
  INTERNAL_ERROR: { status: 500, messageKey: 'common.serverError' },
  ROUTE_NOT_FOUND: { status: 404, messageKey: 'common.routeNotFound' },
  VALIDATION_FAILED: { status: 400, messageKey: 'common.validationFailed' },
  INVALID_JSON: { status: 400, messageKey: 'common.invalidJson' },
  PAYLOAD_TOO_LARGE: { status: 413, messageKey: 'common.payloadTooLarge' },
  INVALID_ID: { status: 400, messageKey: 'common.invalidField' },
  DUPLICATE_VALUE: { status: 409, messageKey: 'common.duplicateField' },
  TOO_MANY_REQUESTS: { status: 429, messageKey: 'common.tooManyRequests' },
  FORBIDDEN: { status: 403, messageKey: 'common.forbidden' },

  // Auth
  AUTH_REQUIRED: { status: 401, messageKey: 'auth.authRequired' },
  AUTH_TOKEN_INVALID: { status: 401, messageKey: 'auth.invalidToken' },
  AUTH_TOKEN_EXPIRED: { status: 401, messageKey: 'auth.tokenExpired' },
  AUTH_EMAIL_EXISTS: { status: 409, messageKey: 'auth.emailExists' },
  AUTH_INVALID_CREDENTIALS: { status: 401, messageKey: 'auth.invalidCredentials' },
  AUTH_USER_NOT_FOUND: { status: 401, messageKey: 'auth.userNotFound' },
  AUTH_REFRESH_MISSING: { status: 401, messageKey: 'auth.refreshTokenMissing' },
  AUTH_REFRESH_INVALID: { status: 401, messageKey: 'auth.invalidRefreshToken' },
  AUTH_REFRESH_REUSED: { status: 401, messageKey: 'auth.tokenReuseDetected' },
  AUTH_REFRESH_CONFLICT: { status: 409, messageKey: 'auth.refreshConflict' },
});
