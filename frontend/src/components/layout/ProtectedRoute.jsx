import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import LoadingState from '../states/LoadingState';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { loading, role } = useAuth();

  if (loading) {
    return <LoadingState fullPage description="Проверяем авторизацию…" />;
  }
  if (!role) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(role)) {
    const landingPage = role === 'Администратор' ? '/admin' : role === 'Эксперт' ? '/expert' : '/employee';
    return <Navigate to={landingPage} replace />;
  }

  return children;
}
