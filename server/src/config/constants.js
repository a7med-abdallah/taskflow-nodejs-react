export const HTTP = Object.freeze({
  JSON_LIMIT: '10kb',
});

export const AUTH = Object.freeze({
  BCRYPT_ROUNDS: 12,
  // Max devices logged in at the same time per user
  MAX_ACTIVE_SESSIONS: 5,
  // Old refresh token used within 10s = two tabs refreshing together (not an attack)
  REFRESH_GRACE_MS: 10_000,
  REFRESH_COOKIE_NAME: 'taskflow_refresh',
  REFRESH_COOKIE_PATH: '/api/v1/auth',
});

export const RATE_LIMIT = Object.freeze({
  WINDOW_MS: 15 * 60 * 1000,
  // all /auth endpoints, per IP
  AUTH_MAX: 100,
  // login/register attempts, per IP + email
  CREDENTIALS_MAX: 10,
});

export const SHUTDOWN_TIMEOUT_MS = 10_000;
