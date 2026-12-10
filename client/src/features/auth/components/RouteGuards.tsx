import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../../stores/authStore';
import { FullPageSpinner } from '../../../shared/ui/Spinner';

// Pages for logged-in users only
export function ProtectedRoute() {
  const { user, isInitialized } = useAuthStore();

  if (!isInitialized) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace />;

  return <Outlet />;
}

// Pages for guests only (login/register). Logged-in users go to the dashboard.
export function GuestRoute() {
  const { user, isInitialized } = useAuthStore();

  if (!isInitialized) return <FullPageSpinner />;
  if (user) return <Navigate to="/" replace />;

  return <Outlet />;
}
