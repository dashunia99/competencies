import '@testing-library/jest-dom/vitest';

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { ALLOWED_ROLES } from '../../constants/navigation';
import { useAuth } from '../../context/useAuth';
import LoginPage from './LoginPage';

vi.mock('../../context/useAuth', () => ({
  useAuth: vi.fn(),
}));

function renderLogin(authOverrides = {}) {
  const auth = {
    role: null,
    loading: false,
    error: '',
    login: vi.fn(),
    ...authOverrides,
  };
  useAuth.mockReturnValue(auth);

  render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/employee" element={<p>employee home</p>} />
      </Routes>
    </MemoryRouter>,
  );

  return auth;
}

describe('LoginPage', () => {
  it('submits trimmed credentials and navigates to the role landing page', async () => {
    const auth = renderLogin();
    auth.login.mockResolvedValue({ role: ALLOWED_ROLES[0] });

    fireEvent.change(document.getElementById('login-email'), {
      target: { value: '  employee@example.com  ' },
    });
    fireEvent.change(document.getElementById('login-password'), {
      target: { value: 'secret-password' },
    });
    fireEvent.submit(document.querySelector('form'));

    await waitFor(() => {
      expect(auth.login).toHaveBeenCalledWith('employee@example.com', 'secret-password');
      expect(screen.getByText('employee home')).toBeInTheDocument();
    });
  });

  it('shows the authentication error returned by the provider', () => {
    renderLogin({ error: 'Invalid credentials' });

    expect(screen.getByRole('alert')).toHaveTextContent('Invalid credentials');
  });
});
