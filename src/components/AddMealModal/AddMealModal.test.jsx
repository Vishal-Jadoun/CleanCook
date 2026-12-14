import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import AddMealModal from './AddMealModal';

describe('AddMealModal', () => {
  test('shows validation errors for missing name and invalid calories', () => {
    const onSave = jest.fn();
    const onClose = jest.fn();

    render(
      <AddMealModal
        isOpen={true}
        onClose={onClose}
        days={['Monday', 'Tuesday']}
        defaultDay="Monday"
        defaultSlot="lunch"
        onSave={onSave}
      />
    );

    fireEvent.change(screen.getByLabelText(/Calories/i), { target: { value: '3500' } });
    fireEvent.click(screen.getByRole('button', { name: /Save to Planner/i }));

    expect(screen.getByText('Recipe / meal name is required.')).toBeInTheDocument();
    expect(screen.getByText('Calories must be between 1 and 3000.')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  test('calls onSave and onClose on valid submit', () => {
    const onSave = jest.fn();
    const onClose = jest.fn();

    render(
      <AddMealModal
        isOpen={true}
        onClose={onClose}
        days={['Monday', 'Tuesday']}
        defaultDay="Monday"
        defaultSlot="lunch"
        onSave={onSave}
      />
    );

    fireEvent.change(screen.getByLabelText(/Meal \/ Recipe Name/i), {
      target: { value: 'Grilled Paneer Bowl' }
    });
    fireEvent.change(screen.getByLabelText(/Calories/i), { target: { value: '480' } });
    fireEvent.change(screen.getByLabelText(/Protein/i), { target: { value: '28' } });
    fireEvent.click(screen.getByRole('button', { name: /Save to Planner/i }));

    expect(onSave).toHaveBeenCalledWith(
      'Monday',
      'lunch',
      expect.objectContaining({
        name: 'Grilled Paneer Bowl',
        calories: 480,
        protein: 28
      })
    );
    expect(onClose).toHaveBeenCalled();
  });
});
