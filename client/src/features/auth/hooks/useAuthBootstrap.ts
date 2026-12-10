import { useEffect } from 'react';
import { refreshSession } from '../../../shared/api/http';
import { useAuthStore } from '../../../stores/authStore';

// On app start: use the refresh cookie to get an access token (= "am I logged in?").
// React StrictMode runs this effect twice in development, but refreshSession()
// is single-flight, so only ONE request is sent.
export function useAuthBootstrap() {
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  useEffect(() => {
    if (isInitialized) return;
    refreshSession().catch(() => clearAuth());
  }, [isInitialized, clearAuth]);
}
