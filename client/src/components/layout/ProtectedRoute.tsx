import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export function ProtectedRoute() {
  const { token, loading } = useAuth();
  if (loading) return <div className="grid min-h-screen place-items-center bg-black text-white">Loading MT Fitness...</div>;
  if (!token) return <Navigate to="/login" replace />;
  return <Outlet />;
}
