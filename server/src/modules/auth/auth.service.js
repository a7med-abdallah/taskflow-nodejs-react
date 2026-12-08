import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import { User } from './user.model.js';

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function signAccessToken(userId) {
  return jwt.sign({ sub: userId }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  });
}

function signRefreshToken(userId) {
  return jwt.sign({ sub: userId }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });
}

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    createdAt: user.createdAt,
  };
}

function getRefreshExpiryDate() {
  return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
}

export async function registerUser({ name, email, password }) {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('Email is already registered', 409);
  }

  const user = new User({ name, email, password });
  const accessToken = signAccessToken(user._id.toString());
  const refreshToken = signRefreshToken(user._id.toString());

  user.refreshTokens.push({
    tokenHash: hashToken(refreshToken),
    expiresAt: getRefreshExpiryDate(),
  });
  await user.save();

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  };
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+password +refreshTokens');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  const accessToken = signAccessToken(user._id.toString());
  const refreshToken = signRefreshToken(user._id.toString());

  // Prune expired tokens and keep at most 5 active sessions
  const now = new Date();
  user.refreshTokens = user.refreshTokens.filter((t) => t.expiresAt > now).slice(-4);
  user.refreshTokens.push({
    tokenHash: hashToken(refreshToken),
    expiresAt: getRefreshExpiryDate(),
  });
  await user.save();

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  };
}

export async function refreshSession(rawRefreshToken) {
  if (!rawRefreshToken) {
    throw new AppError('Refresh token missing', 401);
  }

  let payload;
  try {
    payload = jwt.verify(rawRefreshToken, env.JWT_REFRESH_SECRET);
  } catch {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const user = await User.findById(payload.sub).select('+refreshTokens');
  if (!user) {
    throw new AppError('User no longer exists', 401);
  }

  const incomingHash = hashToken(rawRefreshToken);
  const tokenIndex = user.refreshTokens.findIndex((t) => t.tokenHash === incomingHash);

  // Reuse detection: valid JWT signature, but token was already rotated/revoked
  if (tokenIndex === -1) {
    user.refreshTokens = [];
    await user.save();
    throw new AppError('Refresh token reuse detected. Please log in again.', 401);
  }

  // Rotate token: remove old, issue new pair
  user.refreshTokens.splice(tokenIndex, 1);
  const newAccessToken = signAccessToken(user._id.toString());
  const newRefreshToken = signRefreshToken(user._id.toString());

  user.refreshTokens.push({
    tokenHash: hashToken(newRefreshToken),
    expiresAt: getRefreshExpiryDate(),
  });
  await user.save();

  return {
    user: sanitizeUser(user),
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
}

export async function logoutUser(rawRefreshToken) {
  if (!rawRefreshToken) return;
  try {
    const payload = jwt.verify(rawRefreshToken, env.JWT_REFRESH_SECRET);
    const incomingHash = hashToken(rawRefreshToken);
    await User.findByIdAndUpdate(payload.sub, {
      $pull: { refreshTokens: { tokenHash: incomingHash } },
    });
  } catch {
    // Ignore invalid/expired token on logout
  }
}
