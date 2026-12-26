import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import type { UserRole } from '@/constants/domain';
import { useAppSelector } from './hooks';
import { selectCurrentUser, selectIsAuthenticated } from './selectors';

export function RequireAuth() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const location = useLocation();
  if (!isAuthenticated) {
    return (
      <Navigate
        to={ROUTES.login}
        state={{ from: location.pathname + location.search }}
        replace
      />
    );
  }
  return <Outlet />;
}

export function RequireRole({ roles }: { readonly roles: readonly UserRole[] }) {
  const user = useAppSelector(selectCurrentUser);
  const location = useLocation();
  if (!user) {
    return (
      <Navigate
        to={ROUTES.login}
        state={{ from: location.pathname + location.search }}
        replace
      />
    );
  }
  if (!roles.includes(user.role)) {
    return <Navigate to={ROUTES.home} replace />;
  }
  return <Outlet />;
}
