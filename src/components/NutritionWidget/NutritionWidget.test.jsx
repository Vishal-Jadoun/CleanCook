import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import NutritionWidget from './NutritionWidget';

describe('NutritionWidget', () => {
  test('renders macro grams, targets, and accurate percentage calculations', () => {
    render(
      <MemoryRouter>
        <NutritionWidget
          nutrition={{ calories: 1200, protein: 60, carbs: 125, fat: 32 }}
          targets={{ calories: 2000, protein: 120, carbs: 250, fat: 65 }}
          isSample={false}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('Nutrition Overview')).toBeInTheDocument();
    expect(screen.getByText('60g')).toBeInTheDocument();
    expect(screen.getByText('/ 120g')).toBeInTheDocument();
    expect(screen.getByText('125g')).toBeInTheDocument();
    expect(screen.getByText('/ 250g')).toBeInTheDocument();
    expect(screen.getByText('32g')).toBeInTheDocument();
    expect(screen.getByText('/ 65g')).toBeInTheDocument();

    expect(screen.getAllByText('50%')).toHaveLength(2);
    expect(screen.getByText('49%')).toBeInTheDocument();
  });

  test('clamps progress bar value at 100 when intake exceeds target', () => {
    render(
      <MemoryRouter>
        <NutritionWidget
          nutrition={{ calories: 2500, protein: 180, carbs: 250, fat: 65 }}
          targets={{ calories: 2000, protein: 120, carbs: 250, fat: 65 }}
          isSample={false}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('150%')).toBeInTheDocument();
    const proteinBar = screen.getByRole('progressbar', {
      name: 'Protein goal progress',
    });
    expect(proteinBar).toHaveAttribute('value', '100');
  });

  test('shows sample disclaimer when isSample is true and links to /planner', () => {
    render(
      <MemoryRouter>
        <NutritionWidget isSample={true} />
      </MemoryRouter>
    );

    expect(screen.getByText('Nutrition — Sample Day')).toBeInTheDocument();
    expect(
      screen.getByText(/Amounts and macro targets are demonstrative/i)
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open planner' })).toHaveAttribute(
      'href',
      '/planner'
    );
  });
});
