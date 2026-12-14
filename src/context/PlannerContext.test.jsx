import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { PlannerProvider } from './PlannerContext';
import { usePlanner } from '../hooks/usePlanner';

const TestConsumer = () => {
  const {
    weeklyPlan,
    setMeal,
    removeMeal,
    clearDay,
    clearWeek,
    calculateDayNutrients,
    getWeeklyMetrics
  } = usePlanner();

  const monStats = calculateDayNutrients('Monday');
  const metrics = getWeeklyMetrics();

  return (
    <div>
      <span data-testid="monday-breakfast">{weeklyPlan.Monday?.meals?.breakfast?.name || 'none'}</span>
      <span data-testid="monday-cals">{monStats.calories}</span>
      <span data-testid="total-meals">{metrics.totalMeals}</span>

      <button
        onClick={() =>
          setMeal('Wednesday', 'lunch', {
            name: 'Test Quinoa Bowl',
            calories: 500,
            protein: 25,
            carbs: 60,
            fat: 14
          })
        }
      >
        set-wed
      </button>
      <button onClick={() => removeMeal('Monday', 'breakfast')}>remove-mon-bf</button>
      <button onClick={() => clearDay('Monday')}>clear-mon</button>
      <button onClick={() => clearWeek()}>clear-week</button>
      <span data-testid="wed-lunch">{weeklyPlan.Wednesday?.meals?.lunch?.name || 'none'}</span>
    </div>
  );
};

describe('PlannerContext', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  test('provides initial plan and updates via setMeal, removeMeal, clearDay, clearWeek', () => {
    render(
      <PlannerProvider>
        <TestConsumer />
      </PlannerProvider>
    );

    expect(screen.getByTestId('monday-breakfast')).toHaveTextContent('Avocado Toast with Poached Egg');
    expect(Number(screen.getByTestId('monday-cals').textContent)).toBe(1510);

    act(() => {
      screen.getByText('set-wed').click();
    });
    expect(screen.getByTestId('wed-lunch')).toHaveTextContent('Test Quinoa Bowl');

    const stored = JSON.parse(localStorage.getItem('cleancook_weekly_plan'));
    expect(stored.Wednesday.meals.lunch.name).toBe('Test Quinoa Bowl');

    act(() => {
      screen.getByText('remove-mon-bf').click();
    });
    expect(screen.getByTestId('monday-breakfast')).toHaveTextContent('none');

    act(() => {
      screen.getByText('clear-mon').click();
    });
    expect(Number(screen.getByTestId('monday-cals').textContent)).toBe(0);

    act(() => {
      screen.getByText('clear-week').click();
    });
    expect(Number(screen.getByTestId('total-meals').textContent)).toBe(0);
  });
});
