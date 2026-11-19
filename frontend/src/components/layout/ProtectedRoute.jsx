import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { loading, role } = useAuth();

  if (loading) {
    return <p className="p-8 text-center text-sm text-slate-500">Проверяем авторизацию…</p>;
  }
  if (!role) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(role)) {
    const landingPage = role === 'Администратор' ? '/admin' : role === 'Эксперт' ? '/expert' : '/employee';
    return <Navigate to={landingPage} replace />;
  }

  return children;
}
