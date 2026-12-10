import { verifyAccessToken } from '../modules/auth/token.utils.js';

// setTimeout can't wait more than ~24.8 days
const MAX_TIMEOUT_MS = 2_147_483_647;

// Socket.io middleware: runs once when the client connects.
// Client sends the token like: io(URL, { auth: { token } })
export function socketAuth(socket, next) {
  const token = socket.handshake.auth?.token;
  if (!token) {
    return next(createSocketError('AUTH_REQUIRED'));
  }

  try {
    const payload = verifyAccessToken(token);
    socket.data.userId = payload.sub;
    socket.data.tokenExp = payload.exp; // seconds
    next();
  } catch (err) {
    const code = err.name === 'TokenExpiredError' ? 'AUTH_TOKEN_EXPIRED' : 'AUTH_TOKEN_INVALID';
    next(createSocketError(code));
  }
}

// The client reads it in: socket.on('connect_error', (err) => err.data.code)
function createSocketError(code) {
  const error = new Error(code);
  error.data = { code };
  return error;
}

// Disconnect the socket when the access token expires,
// unless the client sends a new token with 'auth:refresh' before that.
export function scheduleTokenExpiry(socket) {
  clearTimeout(socket.data.expiryTimer);

  const msLeft = socket.data.tokenExp * 1000 - Date.now();

  socket.data.expiryTimer = setTimeout(() => {
    socket.emit('auth:expired');
    socket.disconnect(true);
  }, Math.min(Math.max(msLeft, 0), MAX_TIMEOUT_MS));
}

export function registerAuthHandlers(socket) {
  scheduleTokenExpiry(socket);

  // Client: socket.emit('auth:refresh', newAccessToken, (res) => ...)
  socket.on('auth:refresh', (token, ack = () => {}) => {
    try {
      const payload = verifyAccessToken(token);
      if (payload.sub !== socket.data.userId) {
        return ack({ ok: false, code: 'AUTH_TOKEN_INVALID' });
      }
      socket.data.tokenExp = payload.exp;
      scheduleTokenExpiry(socket);
      ack({ ok: true });
    } catch {
      ack({ ok: false, code: 'AUTH_TOKEN_INVALID' });
    }
  });

  socket.on('disconnect', () => {
    clearTimeout(socket.data.expiryTimer);
  });
}
