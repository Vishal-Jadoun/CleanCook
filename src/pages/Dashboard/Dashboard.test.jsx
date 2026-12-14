import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import { FavoritesProvider } from '../../context/FavoritesContext';
import { PlannerProvider } from '../../context/PlannerContext';
import Dashboard from './Dashboard';

function renderDashboard() {
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <AuthProvider>
        <FavoritesProvider>
          <PlannerProvider>
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/recipe/:id" element={<div>Recipe Details Page</div>} />
            </Routes>
          </PlannerProvider>
        </FavoritesProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Dashboard Integration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('renders user greeting, health widgets, ProfileCard, and empty favorites state', () => {
    localStorage.setItem(
      'cleancook_user',
      JSON.stringify({ name: 'Riya Sharma', email: 'riya@example.com' })
    );

    renderDashboard();

    expect(
      screen.getByRole('heading', { name: /Riya Sharma!/i })
    ).toBeInTheDocument();
    expect(screen.getByText('BMI Calculator')).toBeInTheDocument();
    expect(screen.getByText('Water Intake')).toBeInTheDocument();
    expect(screen.getByText('Nutrition Overview')).toBeInTheDocument();
    expect(screen.getByText('Edit Health Profile →')).toBeInTheDocument();

    expect(
      screen.getByText('No favorite recipes saved yet.')
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Discover recipes' })
    ).toHaveAttribute('href', '/recipes');
  });

  test('displays live daily calories and macros from PlannerContext via getDailyNutrition', () => {
    const todayName = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
    });

    localStorage.setItem(
      'cleancook_weekly_plan',
      JSON.stringify({
        [todayName]: {
          meals: {
            breakfast: {
              name: 'Oats Bowl',
              calories: 500,
              protein: 30,
              carbs: 60,
              fat: 15,
            },
            lunch: {
              name: 'Paneer Salad',
              calories: 400,
              protein: 25,
              carbs: 40,
              fat: 10,
            },
          },
        },
      })
    );

    renderDashboard();

    expect(screen.getByText(`Calories — ${todayName}`)).toBeInTheDocument();
    expect(screen.getByText('900')).toBeInTheDocument();
    expect(screen.getByText('45% of your saved goal')).toBeInTheDocument();
    expect(screen.getByText('55g')).toBeInTheDocument();
    expect(screen.getByText('100g')).toBeInTheDocument();
    expect(screen.getByText('25g')).toBeInTheDocument();
  });

  test('wires FavoritesCard + Plan to PlannerContext and heart toggle to FavoritesContext', async () => {
    const todayName = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
    });

    localStorage.setItem(
      'cleancook_weekly_plan',
      JSON.stringify({ [todayName]: { meals: {} } })
    );
    localStorage.setItem(
      'cleancook_favorites',
      JSON.stringify([
        {
          id: 'bowl-1',
          name: 'Rainbow Buddha Bowl',
          category: 'Signature Bowl',
          area: 'Healthy Bowl',
          calories: '450 cal',
          prepTime: '15 min',
        },
      ])
    );

    const user = userEvent.setup();
    renderDashboard();

    expect(screen.getByText('Rainbow Buddha Bowl')).toBeInTheDocument();
    expect(screen.getByText('0% of your saved goal')).toBeInTheDocument();

    // Add favorite to today's meal plan
    await user.click(screen.getByRole('button', { name: '+ Plan' }));
    expect(
      screen.getByText('450', { selector: '.summary-number' })
    ).toBeInTheDocument();
    expect(screen.getByText('23% of your saved goal')).toBeInTheDocument();
    expect(
      screen.getByText(new RegExp(`Added "Rainbow Buddha Bowl" to ${todayName}`, 'i'))
    ).toBeInTheDocument();

    // Toggle favorite heart to remove it
    await user.click(
      screen.getByRole('button', { name: 'Remove Rainbow Buddha Bowl from favorites' })
    );
    expect(screen.queryByText('Rainbow Buddha Bowl')).not.toBeInTheDocument();
    expect(
      screen.getByText('No favorite recipes saved yet.')
    ).toBeInTheDocument();
  });

  test('navigates to recipe details when View Recipe is clicked on FavoritesCard', async () => {
    localStorage.setItem(
      'cleancook_favorites',
      JSON.stringify([
        {
          id: 'bowl-1',
          name: 'Rainbow Buddha Bowl',
          category: 'Signature Bowl',
          calories: '450 cal',
          prepTime: '15 min',
        },
      ])
    );

    const user = userEvent.setup();
    renderDashboard();

    await user.click(screen.getByRole('button', { name: 'View Recipe' }));
    expect(screen.getByText('Recipe Details Page')).toBeInTheDocument();
  });
});
