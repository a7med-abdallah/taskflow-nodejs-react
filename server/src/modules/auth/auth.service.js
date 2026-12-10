import { AppError } from '../../errors/AppError.js';
import { User } from './user.model.js';
import { signAccessToken } from './token.utils.js';
import * as sessionService from './session.service.js';

// meta = { userAgent, ip } -> saved with the session (useful for "active devices" later)

export async function registerUser({ name, email, password }, meta) {
  const exists = await User.exists({ email });
  if (exists) throw new AppError('AUTH_EMAIL_EXISTS');

  const user = await User.create({ name, email, password });
  const refreshToken = await sessionService.createSession(user.id, meta);

  return { user, accessToken: signAccessToken(user.id), refreshToken };
}

export async function loginUser({ email, password }, meta) {
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('AUTH_INVALID_CREDENTIALS');
  }

  const refreshToken = await sessionService.createSession(user.id, meta);

  return { user, accessToken: signAccessToken(user.id), refreshToken };
}

export async function refreshSession(oldRefreshToken, meta) {
  const { userId, refreshToken } = await sessionService.rotateSession(oldRefreshToken, meta);

  const user = await User.findById(userId);
  if (!user) {
    await sessionService.revokeAllSessions(userId);
    throw new AppError('AUTH_USER_NOT_FOUND');
  }

  return { user, accessToken: signAccessToken(user.id), refreshToken };
}

export async function logoutUser(refreshToken) {
  await sessionService.revokeSession(refreshToken);
}

export async function logoutAllDevices(userId) {
  await sessionService.revokeAllSessions(userId);
}
