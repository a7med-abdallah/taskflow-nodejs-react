import { env } from '../../config/env.js';
import { AUTH } from '../../config/constants.js';

function cookieOptions() {
  return {
    httpOnly: true, // JavaScript in the browser can't read it
    secure: env.COOKIE_SECURE,
    // Frontend & backend on different domains need SameSite=None + Secure
    sameSite: env.COOKIE_SECURE ? 'none' : 'lax',
    path: AUTH.REFRESH_COOKIE_PATH,
  };
}

export function setRefreshCookie(res, token) {
  res.cookie(AUTH.REFRESH_COOKIE_NAME, token, {
    ...cookieOptions(),
    maxAge: env.JWT_REFRESH_TTL_MS,
  });
}

export function clearRefreshCookie(res) {
  res.clearCookie(AUTH.REFRESH_COOKIE_NAME, cookieOptions());
}

export function readRefreshCookie(req) {
  return req.cookies?.[AUTH.REFRESH_COOKIE_NAME];
}
