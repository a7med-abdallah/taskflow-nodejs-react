import { rateLimit, ipKeyGenerator } from 'express-rate-limit';
import { env } from '../config/env.js';
import { RATE_LIMIT } from '../config/constants.js';
import { AppError } from '../errors/AppError.js';

// Small factory so every limiter returns our standard error response
export function createRateLimiter({ windowMs, max, keyGenerator }) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => env.NODE_ENV === 'test',
    ...(keyGenerator && { keyGenerator }),
    handler: (_req, _res, next) => next(new AppError('TOO_MANY_REQUESTS')),
  });
}

// All /auth endpoints, per IP
export const authLimiter = createRateLimiter({
  windowMs: RATE_LIMIT.WINDOW_MS,
  max: RATE_LIMIT.AUTH_MAX,
});

// login/register only, per IP + email (stops password guessing on one account)
export const credentialsLimiter = createRateLimiter({
  windowMs: RATE_LIMIT.WINDOW_MS,
  max: RATE_LIMIT.CREDENTIALS_MAX,
  keyGenerator: (req) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    return `${ipKeyGenerator(req.ip ?? '')}:${email}`;
  },
});
