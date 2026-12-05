import { Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute.jsx';
import { useAuthContext } from '../contexts/AuthContext.jsx';

export default function RoleRoute({ allowedRoles, children }) {
  const { user } = useAuthContext();
  const fallback = user?.role ? `/${user.role}` : '/login';

  // L'administrateur peut accéder à tous les portails (client, admin, worker)
  const isAdmin = user?.role === 'admin';
  const hasAccess = isAdmin || (user ? allowedRoles.includes(user.role) : false);

  return (
    <ProtectedRoute>
      {hasAccess ? children : <Navigate to={fallback} replace />}
    </ProtectedRoute>
  );
}
