import { create } from 'zustand';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  createdAt: string;
  updatedAt: string;
}

// What the server returns after login / register / refresh
export interface AuthSession {
  user: User;
  accessToken: string;
}

interface AuthState {
  user: User | null;
  // Kept in memory only (never in localStorage) -> safer against XSS
  accessToken: string | null;
  // false until we know if the user is logged in (first refresh finished)
  isInitialized: boolean;
  setAuth: (user: User, accessToken: string) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isInitialized: false,
  setAuth: (user, accessToken) => set({ user, accessToken, isInitialized: true }),
  clearAuth: () => set({ user: null, accessToken: null, isInitialized: true }),
}));
