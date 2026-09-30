import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from 'contexts/AuthContext';
import PageLoader from 'components/PageLoader';
import { ROLE_HOME } from 'utils/constants';

/** Login / register pages: bounce a signed-in user to their portal. */
export default function GuestRoute() {
  const { isAuthenticated, user, booting } = useAuth();
  if (booting) return <PageLoader minHeight="100vh" />;
  if (isAuthenticated) return <Navigate to={ROLE_HOME[user.user_type] || '/'} replace />;
  return <Outlet />;
}
