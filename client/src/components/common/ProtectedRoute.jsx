// components/common/ProtectedRoute.jsx: only lets logged-in users see the pages inside it.
// Guests are sent to /login?next=<the page they wanted>, and come back after logging in.
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Spinner from './Spinner';

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Still checking the saved token -> wait, don't redirect yet
  if (loading) return <Spinner />;

  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  return <Outlet />; // show the protected page
}
