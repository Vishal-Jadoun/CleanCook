import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import MealPicker from './MealPicker';

const mockRecipes = [
  {
    id: 'r1',
    name: 'Rainbow Buddha Bowl',
    category: 'Signature Bowl',
    tags: ['Vegan', 'Healthy'],
    calories: 450,
    ingredients: [{ name: 'Quinoa', measure: '1 cup' }]
  },
  {
    id: 'r2',
    name: 'Spicy Chicken Tacos',
    category: 'Dinner',
    tags: ['Spicy', 'High Protein'],
    calories: 540,
    ingredients: [{ name: 'Chicken', measure: '200g' }]
  }
];

describe('MealPicker', () => {
  test('filters recipes by search and category and triggers onSelectMeal + onClose', () => {
    const onSelectMeal = jest.fn();
    const onClose = jest.fn();

    render(
      <MealPicker
        isOpen={true}
        slotInfo={{ day: 'Monday', mealType: 'lunch' }}
        recipes={mockRecipes}
        onSelectMeal={onSelectMeal}
        onClose={onClose}
      />
    );

    expect(screen.getByText('Rainbow Buddha Bowl')).toBeInTheDocument();
    expect(screen.getByText('Spicy Chicken Tacos')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/Search recipes/i), {
      target: { value: 'Tacos' }
    });
    expect(screen.queryByText('Rainbow Buddha Bowl')).not.toBeInTheDocument();
    expect(screen.getByText('Spicy Chicken Tacos')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/Search recipes/i), {
      target: { value: '' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Signature Bowl' }));
    expect(screen.getByText('Rainbow Buddha Bowl')).toBeInTheDocument();
    expect(screen.queryByText('Spicy Chicken Tacos')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('Rainbow Buddha Bowl'));
    expect(onSelectMeal).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'r1',
        name: 'Rainbow Buddha Bowl'
      })
    );
    expect(onClose).toHaveBeenCalled();
  });
});
