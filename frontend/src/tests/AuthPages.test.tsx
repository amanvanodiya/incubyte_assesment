import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { ProtectedRoute } from '../components/ProtectedRoute';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import * as authApi from '../api/authApi';

vi.mock('../api/authApi');

describe('Frontend Authentication Flows', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetAllMocks();
  });

  it('redirects unauthenticated users from protected routes to /login', () => {
    render(
      <MemoryRouter initialEntries={['/events']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<div>Login Screen</div>} />
            <Route
              path="/events"
              element={
                <ProtectedRoute>
                  <div>Events Dashboard</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });

  it('submits login form, stores token, and navigates to dashboard', async () => {
    const user = userEvent.setup();
    vi.mocked(authApi.loginUser).mockResolvedValue({
      access_token: 'jwt-token-123',
      token_type: 'bearer',
      user: {
        id: 1,
        name: 'Alice',
        email: 'alice@example.com',
        role: 'user',
        created_at: '2026-12-12T00:00:00Z',
      },
    });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<div>Upcoming Events Page</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /your next great experience starts here/i })
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Upcoming Events Page')).toBeInTheDocument();
    });
    expect(localStorage.getItem('eventhub_access_token')).toBe('jwt-token-123');
  });

  it('redirects admin users directly to /admin studio on login', async () => {
    const user = userEvent.setup();
    vi.mocked(authApi.loginUser).mockResolvedValue({
      access_token: 'admin-token-123',
      token_type: 'bearer',
      user: {
        id: 99,
        name: 'System Admin',
        email: 'admin@eventhub.com',
        role: 'admin',
        created_at: '2026-12-12T00:00:00Z',
      },
    });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin" element={<div>Admin Studio Page</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/email/i), 'admin@eventhub.com');
    await user.type(screen.getByLabelText(/password/i), 'Admin@123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Admin Studio Page')).toBeInTheDocument();
    });
  });

  it('validates password length on registration and submits valid form', async () => {
    const user = userEvent.setup();
    vi.mocked(authApi.registerUser).mockResolvedValue({
      id: 2,
      name: 'Bob',
      email: 'bob@example.com',
      role: 'user',
      created_at: '2026-12-12T00:00:00Z',
    });

    render(
      <MemoryRouter initialEntries={['/register']}>
        <AuthProvider>
          <Routes>
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<div>Login Screen</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/full name/i), 'Bob Builder');
    await user.type(screen.getByLabelText(/email/i), 'bob@example.com');
    await user.type(screen.getByLabelText(/password/i), '123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(screen.getByText(/at least 6 characters/i)).toBeInTheDocument();
    expect(authApi.registerUser).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText(/password/i));
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(authApi.registerUser).toHaveBeenCalledWith({
        name: 'Bob Builder',
        email: 'bob@example.com',
        password: 'Password123!',
      });
    });
  });

  it('redirects admin users away from attendee booking routes directly to /admin', () => {
    localStorage.setItem('eventhub_access_token', 'admin-jwt');
    localStorage.setItem(
      'eventhub_user',
      JSON.stringify({
        id: 99,
        name: 'System Admin',
        email: 'admin@eventhub.com',
        role: 'admin',
        created_at: '2026-12-12T00:00:00Z',
      })
    );

    render(
      <MemoryRouter initialEntries={['/my-bookings']}>
        <AuthProvider>
          <Routes>
            <Route
              path="/my-bookings"
              element={
                <ProtectedRoute requireUserOnly>
                  <div>My Bookings Attendee Page</div>
                </ProtectedRoute>
              }
            />
            <Route path="/admin" element={<div>Admin Studio Destination</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Admin Studio Destination')).toBeInTheDocument();
    expect(screen.queryByText('My Bookings Attendee Page')).not.toBeInTheDocument();
  });
});
