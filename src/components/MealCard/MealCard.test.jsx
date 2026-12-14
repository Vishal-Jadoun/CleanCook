import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import MealCard from './MealCard';

describe('MealCard', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('renders safely when optional nutrients, tags, and ingredients are undefined', () => {
    render(
      <MealCard
        meal={{ id: 'm1', name: 'Simple Avocado Bowl' }}
        onClose={jest.fn()}
      />
    );

    expect(screen.getByText('Simple Avocado Bowl')).toBeInTheDocument();
    expect(screen.getByText('Balanced')).toBeInTheDocument();
    expect(screen.getByText('Standard pantry ingredients required.')).toBeInTheDocument();
  });

  test('toggles favorite in localStorage and exports ingredients', () => {
    const onExportIngredients = jest.fn();
    const meal = {
      id: 'm2',
      name: 'Quinoa Salad',
      calories: 420,
      ingredients: [{ item: 'Quinoa', amount: '1 cup' }]
    };

    render(
      <MealCard
        meal={meal}
        onClose={jest.fn()}
        onExportIngredients={onExportIngredients}
      />
    );

    const heartBtn = screen.getByRole('button', { name: /Toggle favorite/i });
    fireEvent.click(heartBtn);
    const saved = JSON.parse(localStorage.getItem('cleancook-favorites'));
    expect(saved).toHaveLength(1);
    expect(saved[0].name).toBe('Quinoa Salad');

    fireEvent.click(screen.getByRole('button', { name: /Add Ingredients to Shopping Cart/i }));
    expect(onExportIngredients).toHaveBeenCalledWith(meal);
  });
});
