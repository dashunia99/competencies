import '@testing-library/jest-dom/vitest';

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { ALLOWED_ROLES } from '../../constants/navigation';
import { useAuth } from '../../context/useAuth';
import ProtectedRoute from './ProtectedRoute';

vi.mock('../../context/useAuth', () => ({
  useAuth: vi.fn(),
}));

function renderRoute(auth, allowedRoles = undefined) {
  useAuth.mockReturnValue(auth);

  render(
    <MemoryRouter initialEntries={['/private']}>
      <Routes>
        <Route
          path="/private"
          element={(
            <ProtectedRoute allowedRoles={allowedRoles}>
              <p>protected content</p>
            </ProtectedRoute>
          )}
        />
        <Route path="/login" element={<p>login page</p>} />
        <Route path="/expert" element={<p>expert home</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute', () => {
  it('shows the loading state while authentication is being checked', () => {
    renderRoute({ loading: true, role: null });

    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('redirects an anonymous visitor to login', () => {
    renderRoute({ loading: false, role: null });

    expect(screen.getByText('login page')).toBeInTheDocument();
  });

  it('redirects a user with a disallowed role to their own landing page', () => {
    renderRoute({ loading: false, role: ALLOWED_ROLES[1] }, [ALLOWED_ROLES[0]]);

    expect(screen.getByText('expert home')).toBeInTheDocument();
  });

  it('renders protected content for an allowed role', () => {
    renderRoute({ loading: false, role: ALLOWED_ROLES[0] }, [ALLOWED_ROLES[0]]);

    expect(screen.getByText('protected content')).toBeInTheDocument();
  });
});
