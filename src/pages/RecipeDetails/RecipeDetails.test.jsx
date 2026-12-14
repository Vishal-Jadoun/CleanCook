import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { FavoritesProvider } from '../../context/FavoritesContext';
import { PlannerProvider } from '../../context/PlannerContext';
import RecipeDetails from './RecipeDetails';
import * as mealDbService from '../../services/mealDbService';

jest.mock('../../services/mealDbService');

function renderDetailsRoute(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <FavoritesProvider>
        <PlannerProvider>
          <Routes>
            <Route path="/recipe/:id" element={<RecipeDetails />} />
          </Routes>
        </PlannerProvider>
      </FavoritesProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  localStorage.clear();
  jest.clearAllMocks();
});

test('loads Rainbow Buddha Bowl for signature bowl id without collision', async () => {
  renderDetailsRoute('/recipe/bowl-1');

  await waitFor(() => {
    expect(screen.getByRole('heading', { name: 'Rainbow Buddha Bowl' })).toBeInTheDocument();
  });

  expect(screen.getByText('✓ Quinoa')).toBeInTheDocument();
  expect(screen.getByText('Related Recipes')).toBeInTheDocument();
});

test('fetches recipe from TheMealDB by id and adds meal to planner', async () => {
  mealDbService.getMealById.mockResolvedValueOnce({
    idMeal: '52772',
    strMeal: 'Teriyaki Chicken',
    strMealThumb: 'https://example.com/chicken.jpg',
    strCategory: 'Chicken',
    strArea: 'Japanese',
    strInstructions: 'Step 1 cook chicken.\nStep 2 serve hot.',
    strIngredient1: 'Chicken Breast',
    strMeasure1: '500g',
  });
  mealDbService.extractIngredients.mockReturnValueOnce([
    { name: 'Chicken Breast', measure: '500g' },
  ]);
  mealDbService.filterByCategory.mockResolvedValueOnce([]);

  renderDetailsRoute('/recipe/52772');

  await waitFor(() => {
    expect(screen.getByRole('heading', { name: 'Teriyaki Chicken' })).toBeInTheDocument();
  });

  expect(screen.getByText(/Chicken Breast/)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: '+ Add to Planner' }));
  expect(screen.getByRole('button', { name: '✓ Added!' })).toBeInTheDocument();
});
