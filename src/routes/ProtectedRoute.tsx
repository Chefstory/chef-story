import { Navigate, Outlet } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { FullPageState } from '@/components/common/FullPageState';
import { Spinner } from '@/components/common/Spinner';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/constants';

export function ProtectedRoute() {
  const { session, isAdmin, loading, signOut } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner className="h-7 w-7 text-brick" />
      </div>
    );
  }

  if (!session) return <Navigate to={ROUTES.adminLogin} replace />;

  if (!isAdmin) {
    return (
      <FullPageState
        icon={ShieldAlert}
        title="Not authorised"
        message="This account doesn't have admin access."
        action={
          <Button variant="secondary" onClick={() => void signOut()}>
            Sign out
          </Button>
        }
      />
    );
  }

  return <Outlet />;
}
