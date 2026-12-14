import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import Profile from './Profile';

function renderProfilePage() {
  return render(
    <MemoryRouter initialEntries={['/profile']}>
      <AuthProvider>
        <Routes>
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Profile', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('renders default profile details and avatar initial', () => {
    renderProfilePage();

    expect(
      screen.getByRole('heading', { name: 'Aditya Bansal' })
    ).toBeInTheDocument();
    expect(screen.getAllByText('aditya@example.com')).toHaveLength(2);
    expect(screen.getByText('2000 kcal')).toBeInTheDocument();
    expect(screen.getByText('A')).toBeInTheDocument();
  });

  test('canceling edit mode restores original values without saving to localStorage', async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(screen.getByRole('button', { name: /Edit Profile/i }));
    const nameInput = screen.getByLabelText('Full Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Temporary Name');

    await user.click(screen.getByRole('button', { name: /Cancel/i }));

    expect(
      screen.getByRole('heading', { name: 'Aditya Bansal' })
    ).toBeInTheDocument();
    expect(localStorage.getItem('cleancook-profile')).toBeNull();
  });

  test('validates invalid numeric goals and rejects non-positive values', async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(screen.getByRole('button', { name: /Edit Profile/i }));
    const waterInput = screen.getByLabelText(/Daily Water Goal/i);
    await user.clear(waterInput);
    await user.type(waterInput, '0');
    await user.click(screen.getByRole('button', { name: /Save/i }));

    expect(screen.getByRole('status')).toHaveTextContent(
      'Please enter a water goal in glasses greater than zero.'
    );
    expect(localStorage.getItem('cleancook-profile')).toBeNull();
  });

  test('saves valid edits and persists updated profile in localStorage', async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(screen.getByRole('button', { name: /Edit Profile/i }));

    const nameInput = screen.getByLabelText('Full Name');
    const caloriesInput = screen.getByLabelText(/Daily Calorie Target/i);

    await user.clear(nameInput);
    await user.type(nameInput, 'Addy Updated');
    await user.clear(caloriesInput);
    await user.type(caloriesInput, '2300');

    await user.click(screen.getByRole('button', { name: /Save/i }));

    expect(screen.getByRole('status')).toHaveTextContent(
      'Profile saved in this browser.'
    );
    expect(
      screen.getByRole('heading', { name: 'Addy Updated' })
    ).toBeInTheDocument();
    expect(screen.getByText('2300 kcal')).toBeInTheDocument();

    const saved = JSON.parse(localStorage.getItem('cleancook-profile'));
    expect(saved.name).toBe('Addy Updated');
    expect(saved.dailyCalories).toBe('2300');
  });

  test('logs out signed-in user and redirects to /login', async () => {
    localStorage.setItem(
      'cleancook_user',
      JSON.stringify({ name: 'Aditya Bansal', email: 'aditya@example.com' })
    );

    const user = userEvent.setup();
    renderProfilePage();

    expect(
      screen.getByText('Signed in as aditya@example.com.')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Log Out/i }));

    expect(localStorage.getItem('cleancook_user')).toBeNull();
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });
});
