import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BMICalculator from './BMICalculator';

describe('BMICalculator', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('calculates BMI 22.9 and Normal badge for 175cm and 70kg', async () => {
    const user = userEvent.setup();
    render(<BMICalculator />);

    await user.type(screen.getByLabelText('Height (cm)'), '175');
    await user.type(screen.getByLabelText('Weight (kg)'), '70');
    await user.click(screen.getByRole('button', { name: 'Calculate' }));

    expect(screen.getByRole('status')).toHaveTextContent('Your BMI: 22.9');
    expect(screen.getByText('Normal')).toBeInTheDocument();
  });

  test('displays Underweight, Overweight, and Obese category badges accurately', async () => {
    const user = userEvent.setup();
    render(<BMICalculator />);

    const heightInput = screen.getByLabelText('Height (cm)');
    const weightInput = screen.getByLabelText('Weight (kg)');
    const calcBtn = screen.getByRole('button', { name: 'Calculate' });

    // Underweight (< 18.5): 50 / 1.75^2 = 16.3
    await user.type(heightInput, '175');
    await user.type(weightInput, '50');
    await user.click(calcBtn);
    expect(screen.getByText('Underweight')).toBeInTheDocument();

    // Overweight (25 - 29.9): 82 / 1.75^2 = 26.8
    await user.clear(weightInput);
    await user.type(weightInput, '82');
    await user.click(calcBtn);
    expect(screen.getByText('Overweight')).toBeInTheDocument();

    // Obese (>= 30): 100 / 1.75^2 = 32.7
    await user.clear(weightInput);
    await user.type(weightInput, '100');
    await user.click(calcBtn);
    expect(screen.getByText('Obese')).toBeInTheDocument();
  });

  test('shows validation error when height or weight is zero or negative', async () => {
    const user = userEvent.setup();
    render(<BMICalculator />);

    await user.type(screen.getByLabelText('Height (cm)'), '0');
    await user.type(screen.getByLabelText('Weight (kg)'), '70');
    await user.click(screen.getByRole('button', { name: 'Calculate' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Enter valid height and weight greater than zero.'
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  test('resets inputs, result, and error when Reset is clicked', async () => {
    const user = userEvent.setup();
    render(<BMICalculator />);

    const heightInput = screen.getByLabelText('Height (cm)');
    const weightInput = screen.getByLabelText('Weight (kg)');

    await user.type(heightInput, '175');
    await user.type(weightInput, '70');
    await user.click(screen.getByRole('button', { name: 'Calculate' }));
    expect(screen.getByRole('status')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reset' }));

    expect(heightInput).toHaveValue(null);
    expect(weightInput).toHaveValue(null);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  test('auto-loads saved height and weight from cleancook-profile in localStorage', () => {
    localStorage.setItem(
      'cleancook-profile',
      JSON.stringify({ height: '180', weight: '75' })
    );

    render(<BMICalculator />);

    expect(screen.getByLabelText('Height (cm)')).toHaveValue(180);
    expect(screen.getByLabelText('Weight (kg)')).toHaveValue(75);
  });
});
