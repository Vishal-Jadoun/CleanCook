import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { FavoritesProvider } from '../../context/FavoritesContext';
import RecipeCard from './RecipeCard';

const sampleMeal = {
  idMeal: '52772',
  strMeal: 'Teriyaki Chicken',
  strMealThumb: 'https://example.com/chicken.jpg',
  strCategory: 'Chicken',
  strArea: 'Japanese',
};

beforeEach(() => {
  localStorage.clear();
});

test('renders recipe name, tag, and link to details page', () => {
  render(
    <MemoryRouter>
      <FavoritesProvider>
        <RecipeCard recipe={sampleMeal} />
      </FavoritesProvider>
    </MemoryRouter>
  );

  expect(screen.getByText('Teriyaki Chicken')).toBeInTheDocument();
  expect(screen.getByText('Chicken')).toBeInTheDocument();

  const cookLink = screen.getByRole('link', { name: 'Cook Teriyaki Chicken' });
  expect(cookLink).toHaveAttribute('href', '/recipe/52772');
});

test('toggles favorite state when heart button is clicked', () => {
  render(
    <MemoryRouter>
      <FavoritesProvider>
        <RecipeCard recipe={sampleMeal} />
      </FavoritesProvider>
    </MemoryRouter>
  );

  const favBtn = screen.getByRole('button', { name: 'Save Teriyaki Chicken to favorites' });
  expect(favBtn).toHaveTextContent('♡');

  fireEvent.click(favBtn);

  const activeBtn = screen.getByRole('button', { name: 'Remove Teriyaki Chicken from favorites' });
  expect(activeBtn).toHaveTextContent('❤️');
});
