import { Navigate, Route, Routes } from 'react-router-dom';
import { Suspense } from 'react';
import LoadingState from './components/states/LoadingState';
import StateErrorBoundary from './components/states/StateErrorBoundary';
import ProtectedRoute from './components/layout/ProtectedRoute';
import LoginPage from './pages/auth/LoginPage';
import EmployeePage from './pages/employee/EmployeePage';
import AdminPage from './pages/admin/AdminPage';
import ExpertPage from './pages/expert/ExpertPage';
import { useAuth } from './context/useAuth';

function AuthenticatedLanding() {
  const { role, loading } = useAuth();
  if (loading) return <LoadingState fullPage description="Проверяем авторизацию…" />;
  if (role === 'Администратор') return <Navigate to="/admin" replace />;
  if (role === 'Эксперт') return <Navigate to="/expert" replace />;
  if (role === 'Сотрудник') return <Navigate to="/employee" replace />;
  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <StateErrorBoundary fullPage>
    <Suspense fallback={<LoadingState fullPage />}>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/employee/:page?/:taskId?"
        element={(
          <ProtectedRoute allowedRoles={['Сотрудник']}>
            <EmployeePage />
          </ProtectedRoute>
        )}
      />
      <Route
        path="/expert/:page?"
        element={(
          <ProtectedRoute allowedRoles={['Эксперт']}>
            <ExpertPage />
          </ProtectedRoute>
        )}
      />
      <Route
        path="/admin/:page?/:userId?"
        element={(
          <ProtectedRoute allowedRoles={['Администратор']}>
            <AdminPage />
          </ProtectedRoute>
        )}
      />
      <Route path="/" element={<AuthenticatedLanding />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
    </StateErrorBoundary>
  );
}
