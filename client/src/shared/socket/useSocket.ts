import { createContext, useContext } from 'react';
import type { Socket } from 'socket.io-client';

interface SocketContextValue {
  socket: Socket | null;
  isConnected: boolean;
}

export const SocketContext = createContext<SocketContextValue>({
  socket: null,
  isConnected: false,
});

// Usage: const { socket, isConnected } = useSocket();
export function useSocket() {
  return useContext(SocketContext);
}
