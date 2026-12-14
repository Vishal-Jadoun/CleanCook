import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import WaterTracker from './WaterTracker';

describe('WaterTracker', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('increments, decrements, and resets water glass count', async () => {
    const user = userEvent.setup();
    render(<WaterTracker />);

    const addBtn = screen.getByRole('button', { name: 'Add one glass' });
    const removeBtn = screen.getByRole('button', { name: 'Remove one glass' });
    const resetBtn = screen.getByRole('button', { name: 'Reset water count' });

    expect(screen.getByText(/\/ 8 glasses/)).toBeInTheDocument();
    expect(removeBtn).toBeDisabled();
    expect(resetBtn).toBeDisabled();

    await user.click(addBtn);
    await user.click(addBtn);
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(removeBtn).toBeEnabled();
    expect(resetBtn).toBeEnabled();

    await user.click(removeBtn);
    expect(screen.getByText('1')).toBeInTheDocument();

    await user.click(resetBtn);
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(removeBtn).toBeDisabled();
  });

  test('shows goal reached message when target glasses are met and supports drop clicks', async () => {
    const user = userEvent.setup();
    render(<WaterTracker goal={4} />);

    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Glass 4 of 4' }));

    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'You reached your saved goal!'
    );
  });

  test('persists today count in localStorage and reads waterGoal from profile', async () => {
    localStorage.setItem(
      'cleancook-profile',
      JSON.stringify({ waterGoal: '6' })
    );

    const user = userEvent.setup();
    const { unmount } = render(<WaterTracker />);

    expect(screen.getByText(/\/ 6 glasses/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add one glass' }));
    await user.click(screen.getByRole('button', { name: 'Add one glass' }));

    const saved = JSON.parse(localStorage.getItem('cleancook-water'));
    expect(saved).toEqual({
      date: new Date().toLocaleDateString('en-CA'),
      glasses: 2,
    });

    unmount();
    render(<WaterTracker />);
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  test('resets count to 0 if localStorage holds a previous day entry', () => {
    localStorage.setItem(
      'cleancook-water',
      JSON.stringify({ date: '2020-01-01', glasses: 5 })
    );

    render(<WaterTracker />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });
});
