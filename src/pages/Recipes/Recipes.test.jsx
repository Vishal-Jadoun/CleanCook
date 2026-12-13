import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { FavoritesProvider } from '../../context/FavoritesContext';
import Recipes from './Recipes';
import * as mealDbService from '../../services/mealDbService';

jest.mock('../../services/mealDbService');

function renderRecipesPage() {
  return render(
    <MemoryRouter>
      <FavoritesProvider>
        <Recipes />
      </FavoritesProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  localStorage.clear();
  jest.clearAllMocks();
});

test('shows loading message and renders fetched recipes', async () => {
  mealDbService.searchMeals.mockResolvedValueOnce([
    {
      idMeal: '52772',
      strMeal: 'Teriyaki Chicken',
      strMealThumb: 'https://example.com/chicken.jpg',
      strCategory: 'Chicken',
      strArea: 'Japanese',
    },
  ]);

  renderRecipesPage();
  expect(screen.getByText('Fetching recipes from TheMealDB...')).toBeInTheDocument();

  await waitFor(() => {
    expect(screen.getByText('Teriyaki Chicken')).toBeInTheDocument();
  });

  expect(screen.getByText('Rainbow Buddha Bowl')).toBeInTheDocument();
});

test('shows empty state when no recipes match', async () => {
  mealDbService.searchMeals.mockResolvedValueOnce([]);

  renderRecipesPage();

  await waitFor(() => {
    expect(screen.getByText(/No recipes found/)).toBeInTheDocument();
  });
});

test('shows error state and retries on retry button click', async () => {
  mealDbService.searchMeals
    .mockRejectedValueOnce(new Error('Network error'))
    .mockResolvedValueOnce([
      {
        idMeal: '52773',
        strMeal: 'Chicken Handi',
        strMealThumb: 'https://example.com/handi.jpg',
        strCategory: 'Chicken',
        strArea: 'Indian',
      },
    ]);

  renderRecipesPage();

  await waitFor(() => {
    expect(screen.getByText(/Could not load recipes: Network error/)).toBeInTheDocument();
  });

  fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

  await waitFor(() => {
    expect(screen.getByText('Chicken Handi')).toBeInTheDocument();
  });
});
