import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';

function FullScreenLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white" style={{ color: '#2E7D32' }}>
      Loading...
    </div>
  );
}

export function RequireAuth() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullScreenLoading />;
  if (!user) return <Navigate to="/welcome" replace state={{ from: location.pathname }} />;

  return <Outlet />;
}

export function GuestOnly() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <FullScreenLoading />;
  if (user) return <Navigate to="/app" replace />;

  return <Outlet />;
}
