import crypto from 'node:crypto';
import { env } from '../../config/env.js';
import { AUTH } from '../../config/constants.js';
import { AppError } from '../../errors/AppError.js';
import { Session } from './session.model.js';
import { hashToken, signRefreshToken, verifyRefreshToken } from './token.utils.js';

// ---------- helpers ----------

function newExpiryDate() {
  return new Date(Date.now() + env.JWT_REFRESH_TTL_MS);
}

// Revoke all tokens of one device (family)
async function revokeFamily(familyId) {
  await Session.updateMany({ familyId, revokedAt: null }, { revokedAt: new Date() });
}

// Save a new refresh token in the DB and return the raw token (for the cookie)
async function issueToken(userId, familyId, meta) {
  const refreshToken = signRefreshToken(userId, familyId);

  await Session.create({
    userId,
    familyId,
    tokenHash: hashToken(refreshToken),
    userAgent: meta.userAgent,
    ip: meta.ip,
    expiresAt: newExpiryDate(),
  });

  return refreshToken;
}

// Allow max N devices per user -> revoke the oldest ones
async function enforceSessionLimit(userId) {
  const activeSessions = await Session.find({
    userId,
    revokedAt: null,
    rotatedAt: null,
    expiresAt: { $gt: new Date() },
  })
    .sort({ createdAt: -1 }) // newest first
    .select('familyId');

  // keep (MAX - 1) because we are about to create a new one
  const oldSessions = activeSessions.slice(AUTH.MAX_ACTIVE_SESSIONS - 1);

  for (const session of oldSessions) {
    await revokeFamily(session.familyId);
  }
}

// ---------- public API ----------

// Login / register: start a new family (new device)
export async function createSession(userId, meta) {
  await enforceSessionLimit(userId);
  return issueToken(userId, crypto.randomUUID(), meta);
}

// Refresh: replace the old refresh token with a new one (rotation)
export async function rotateSession(rawToken, meta) {
  if (!rawToken) throw new AppError('AUTH_REFRESH_MISSING');

  const payload = verifyRefreshToken(rawToken);
  const tokenHash = hashToken(rawToken);
  const now = new Date();

  // Atomic: only ONE request can mark this token as rotated.
  // If two requests arrive at the same time, the second one gets null.
  const session = await Session.findOneAndUpdate(
    { tokenHash, revokedAt: null, rotatedAt: null, expiresAt: { $gt: now } },
    { rotatedAt: now },
    { returnDocument: 'after' }
  );

  if (!session) {
    await handleUnusableToken(tokenHash, now);
  }

  const userId = session.userId.toString();
  if (userId !== payload.sub) {
    await revokeFamily(session.familyId);
    throw new AppError('AUTH_REFRESH_INVALID');
  }

  const refreshToken = await issueToken(userId, session.familyId, meta);
  return { userId, refreshToken };
}

// Find out WHY the token can't be used, and react
async function handleUnusableToken(tokenHash, now) {
  const oldSession = await Session.findOne({ tokenHash });

  // Unknown, revoked, or expired token
  if (!oldSession || oldSession.revokedAt || oldSession.expiresAt <= now || !oldSession.rotatedAt) {
    throw new AppError('AUTH_REFRESH_INVALID');
  }

  // Token was rotated a few seconds ago -> another tab/request refreshed at the same time.
  // Not an attack: the client should simply retry (the browser already has the new cookie).
  const secondsSinceRotation = now - oldSession.rotatedAt;
  if (secondsSinceRotation < AUTH.REFRESH_GRACE_MS) {
    throw new AppError('AUTH_REFRESH_CONFLICT');
  }

  // An old token is used again long after rotation -> probably stolen.
  // Kill the whole device session.
  await revokeFamily(oldSession.familyId);
  throw new AppError('AUTH_REFRESH_REUSED');
}

// Logout this device
export async function revokeSession(rawToken) {
  if (!rawToken) return;

  const session = await Session.findOne({ tokenHash: hashToken(rawToken) });
  if (session) {
    await revokeFamily(session.familyId);
  }
}

// Logout all devices
export async function revokeAllSessions(userId) {
  await Session.updateMany({ userId, revokedAt: null }, { revokedAt: new Date() });
}
