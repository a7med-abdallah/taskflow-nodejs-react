import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { io } from 'socket.io-client';
import { refreshSession } from '../api/http';
import { useAuthStore } from '../../stores/authStore';
import { SocketContext } from './useSocket';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

type SocketError = Error & { data?: { code?: string } };

export function SocketProvider({ children }: { children: ReactNode }) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const isLoggedIn = Boolean(accessToken);
  const [isConnected, setIsConnected] = useState(false);

  // Create the socket instance only while logged in (connected inside useEffect below)
  const socket = useMemo(() => {
    if (!isLoggedIn) return null;

    return io(SOCKET_URL, {
      autoConnect: false,
      withCredentials: true,
      // Function runs on every (re)connect, so it always sends the latest token
      auth: (cb) => cb({ token: useAuthStore.getState().accessToken }),
    });
  }, [isLoggedIn]);

  // 1) Connect when logged in, disconnect on logout or unmount
  useEffect(() => {
    if (!socket) return;

    const reconnectWithNewToken = () => {
      refreshSession()
        .then(() => socket.connect())
        .catch(() => useAuthStore.getState().clearAuth());
    };

    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);
    const onConnectError = (err: SocketError) => {
      if (err.data?.code === 'AUTH_TOKEN_EXPIRED') reconnectWithNewToken();
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('auth:expired', reconnectWithNewToken);
    socket.on('connect_error', onConnectError);

    socket.connect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('auth:expired', reconnectWithNewToken);
      socket.off('connect_error', onConnectError);
      socket.disconnect();
      setIsConnected(false);
    };
  }, [socket]);

  // 2) After every token refresh, send the new token so the server keeps the socket alive
  useEffect(() => {
    if (socket?.connected && accessToken) {
      socket.emit('auth:refresh', accessToken);
    }
  }, [socket, accessToken]);

  const value = useMemo(
    () => ({ socket, isConnected: Boolean(socket) && isConnected }),
    [socket, isConnected]
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}
