import { catchAsync } from '../../utils/catchAsync.js';
import { sendSuccess } from '../../utils/response.js';
import { t } from '../../utils/i18n.js';
import { clearRefreshCookie, readRefreshCookie, setRefreshCookie } from './auth.cookies.js';
import * as authService from './auth.service.js';

// Info about the device that is logging in
const clientMeta = (req) => ({
  userAgent: req.get('user-agent') ?? null,
  ip: req.ip ?? null,
});

export const register = catchAsync(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.registerUser(
    req.validated.body,
    clientMeta(req)
  );
  setRefreshCookie(res, refreshToken);
  sendSuccess(res, { user, accessToken }, 201);
});

export const login = catchAsync(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.loginUser(
    req.validated.body,
    clientMeta(req)
  );
  setRefreshCookie(res, refreshToken);
  sendSuccess(res, { user, accessToken });
});

export const refresh = catchAsync(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.refreshSession(
    readRefreshCookie(req),
    clientMeta(req)
  );
  setRefreshCookie(res, refreshToken);
  sendSuccess(res, { user, accessToken });
});

export const logout = catchAsync(async (req, res) => {
  await authService.logoutUser(readRefreshCookie(req));
  clearRefreshCookie(res);
  sendSuccess(res, { message: t(req.lang, 'auth.loggedOut') });
});

export const logoutAll = catchAsync(async (req, res) => {
  await authService.logoutAllDevices(req.user.id);
  clearRefreshCookie(res);
  sendSuccess(res, { message: t(req.lang, 'auth.loggedOutAll') });
});

export const getMe = catchAsync(async (req, res) => {
  sendSuccess(res, { user: req.user });
});
