import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import Signup from './Signup';

function renderSignupFlow() {
  return render(
    <MemoryRouter initialEntries={['/signup']}>
      <AuthProvider>
        <Routes>
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<div>Dashboard Page</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Signup', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('auto-focuses full name input on mount via useRef', () => {
    renderSignupFlow();
    expect(screen.getByLabelText('Full Name')).toHaveFocus();
  });

  test('validates blank name, invalid email, short password, and mismatched confirm password', async () => {
    const user = userEvent.setup();
    renderSignupFlow();

    // Blank name
    await user.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter your full name.'
    );

    // Invalid email without @
    await user.type(screen.getByLabelText('Full Name'), 'Riya Sharma');
    await user.type(screen.getByLabelText('Email Address'), 'riyaexample.com');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter a valid email address.'
    );

    // Short password (< 6)
    await user.clear(screen.getByLabelText('Email Address'));
    await user.type(screen.getByLabelText('Email Address'), 'riya@example.com');
    await user.type(screen.getByLabelText('Password'), '12345');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Password must be at least 6 characters.'
    );

    // Mismatched confirm password
    await user.clear(screen.getByLabelText('Password'));
    await user.type(screen.getByLabelText('Password'), 'pass123');
    await user.type(screen.getByLabelText('Confirm Password'), 'different');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Passwords do not match. Please verify.'
    );
  });

  test('registers valid user, persists cleancook_user & profile, and redirects to /dashboard', async () => {
    const user = userEvent.setup();
    renderSignupFlow();

    await user.type(screen.getByLabelText('Full Name'), 'Riya Sharma');
    await user.type(screen.getByLabelText('Email Address'), 'riya@example.com');
    await user.type(screen.getByLabelText('Password'), 'pass123');
    await user.type(screen.getByLabelText('Confirm Password'), 'pass123');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(screen.getByText('Dashboard Page')).toBeInTheDocument();

    const savedUser = JSON.parse(localStorage.getItem('cleancook_user'));
    expect(savedUser.name).toBe('Riya Sharma');
    expect(savedUser.email).toBe('riya@example.com');

    const savedProfile = JSON.parse(localStorage.getItem('cleancook-profile'));
    expect(savedProfile.name).toBe('Riya Sharma');
    expect(savedProfile.email).toBe('riya@example.com');
  });
});
