import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import Navbar from '../../components/Navbar/Navbar';
import Login from './Login';

function renderLoginFlow() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<div>Dashboard Page</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Login', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('auto-focuses email input on mount via useRef', () => {
    renderLoginFlow();
    expect(screen.getByLabelText('Email Address')).toHaveFocus();
  });

  test('shows validation errors for empty fields, invalid email, and short password', async () => {
    const user = userEvent.setup();
    renderLoginFlow();

    await user.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter both email and password.'
    );

    await user.type(screen.getByLabelText('Email Address'), 'notanemail');
    await user.type(screen.getByLabelText('Password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter a valid email address.'
    );

    await user.clear(screen.getByLabelText('Email Address'));
    await user.clear(screen.getByLabelText('Password'));
    await user.type(screen.getByLabelText('Email Address'), 'addy@example.com');
    await user.type(screen.getByLabelText('Password'), '123');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Password must be at least 6 characters.'
    );
  });

  test('supports Forgot Password validation, confirmation, and returning to Sign In', async () => {
    const user = userEvent.setup();
    renderLoginFlow();

    await user.click(screen.getByRole('button', { name: 'Forgot Password?' }));
    const resetInput = screen.getByLabelText('Reset Email Address');
    expect(resetInput).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Send Reset Link' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter a valid email address to reset your password.'
    );

    await user.type(resetInput, 'addy@example.com');
    await user.click(screen.getByRole('button', { name: 'Send Reset Link' }));
    expect(screen.getByRole('status')).toHaveTextContent(
      'Password reset instructions sent to addy@example.com.'
    );

    await user.click(screen.getByRole('button', { name: /Back to Sign In/i }));
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeInTheDocument();
  });

  test('logs in valid user, saves cleancook_user, redirects to /dashboard, and allows Navbar logout', async () => {
    const user = userEvent.setup();
    renderLoginFlow();

    await user.type(screen.getByLabelText('Email Address'), 'addy@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(screen.getByText('Dashboard Page')).toBeInTheDocument();

    const savedUser = JSON.parse(localStorage.getItem('cleancook_user'));
    expect(savedUser.email).toBe('addy@example.com');
    expect(savedUser.name).toBe('Addy');

    expect(screen.getByText('Addy')).toBeInTheDocument();
    const logoutBtn = screen.getByRole('button', { name: 'Logout' });
    await user.click(logoutBtn);

    expect(localStorage.getItem('cleancook_user')).toBeNull();
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeInTheDocument();
  });
});
