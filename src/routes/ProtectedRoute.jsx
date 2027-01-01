import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from 'contexts/AuthContext';
import PageLoader from 'components/PageLoader';
import { ROLE_HOME } from 'utils/constants';

/** Requires a logged-in user; optionally restricts to a set of roles. */
export default function ProtectedRoute({ roles }) {
  const { isAuthenticated, user, booting } = useAuth();
  const location = useLocation();

  if (booting) return <PageLoader minHeight="100vh" />;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(user.user_type)) return <Navigate to={ROLE_HOME[user.user_type] || '/'} replace />;

  return <Outlet />;
}
