import { Outlet } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';

/** Wraps the entire /admin subtree in a single AuthProvider. */
export function AdminAuthLayout() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}
