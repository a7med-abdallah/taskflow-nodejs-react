import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../errors/AppError.js';

// We store only the hash of refresh tokens in the database (like passwords)
export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function signAccessToken(userId) {
  return jwt.sign({ sub: userId }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_TTL_MS / 1000,
  });
}

// jti = unique id, so two tokens signed in the same second are still different
export function signRefreshToken(userId, familyId) {
  return jwt.sign({ sub: userId, fam: familyId, jti: crypto.randomUUID() }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_TTL_MS / 1000,
  });
}

// Throws jwt errors -> errorHandler turns them into AUTH_TOKEN_INVALID / AUTH_TOKEN_EXPIRED
export function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET);
}

export function verifyRefreshToken(token) {
  try {
    return jwt.verify(token, env.JWT_REFRESH_SECRET);
  } catch (err) {
    throw new AppError('AUTH_REFRESH_INVALID', { cause: err });
  }
}
