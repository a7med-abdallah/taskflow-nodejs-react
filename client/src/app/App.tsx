import { useAuthBootstrap } from '../features/auth/hooks/useAuthBootstrap';
import { Providers } from './providers';
import { AppRouter } from './router';

function AppContent() {
  useAuthBootstrap(); // check if the user is already logged in
  return <AppRouter />;
}

export default function App() {
  return (
    <Providers>
      <AppContent />
    </Providers>
  );
}
