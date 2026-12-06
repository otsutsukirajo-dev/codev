import { Navigate } from 'react-router-dom';
import { useAuthContext } from '../contexts/AuthContext.jsx';

export default function ProtectedRoute({ children }) {
  const { user, isLoading } = useAuthContext();

  if (isLoading) return <p className="route-loading" role="status">Vérification de la session…</p>;
  if (!user) return <Navigate to="/" replace />;
  return children;
}
