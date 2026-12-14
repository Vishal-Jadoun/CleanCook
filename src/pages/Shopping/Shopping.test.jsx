import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { PlannerProvider } from '../../context/PlannerContext';
import { ShoppingProvider } from '../../context/ShoppingContext';
import Shopping from './Shopping';

const seededItems = [
  {
    id: 'i1',
    name: 'Avocado',
    category: 'Produce',
    price: 80,
    qty: 1,
    purchased: false,
    image: '🥑',
    store: 'FreshCo'
  },
  {
    id: 'i2',
    name: 'Greek Yogurt',
    category: 'Dairy',
    price: 120,
    qty: 1,
    purchased: true,
    image: '🥛',
    store: 'DairyMart'
  }
];

const renderShopping = () =>
  render(
    <PlannerProvider>
      <ShoppingProvider>
        <Shopping />
      </ShoppingProvider>
    </PlannerProvider>
  );

describe('Shopping page integration', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('cleancook_shopping_items', JSON.stringify(seededItems));
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  test('supports search, status tabs, sorting, aisle grouping, and live subtotal updates', () => {
    renderShopping();

    expect(screen.getByText('Avocado')).toBeInTheDocument();
    expect(screen.getByText('Greek Yogurt')).toBeInTheDocument();

    // Search filter (debounced 350ms)
    fireEvent.change(screen.getByPlaceholderText(/Search items by name/i), {
      target: { value: 'Avocado' }
    });
    act(() => {
      jest.advanceTimersByTime(400);
    });
    expect(screen.getByText('Avocado')).toBeInTheDocument();
    expect(screen.queryByText('Greek Yogurt')).not.toBeInTheDocument();

    // Clear search
    fireEvent.change(screen.getByPlaceholderText(/Search items by name/i), {
      target: { value: '' }
    });
    act(() => {
      jest.advanceTimersByTime(400);
    });

    // Status tabs: Purchased vs To Buy
    fireEvent.click(screen.getByRole('button', { name: /^Purchased/i }));
    expect(screen.getByText('Greek Yogurt')).toBeInTheDocument();
    expect(screen.queryByText('Avocado')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /To Buy/i }));
    expect(screen.getByText('Avocado')).toBeInTheDocument();
    expect(screen.queryByText('Greek Yogurt')).not.toBeInTheDocument();

    // Back to All & sort by name-desc
    fireEvent.click(screen.getByRole('button', { name: /^All 2/i }));
    fireEvent.change(screen.getByLabelText(/Sort by:/i), { target: { value: 'name-desc' } });
    const itemNames = screen.getAllByRole('heading', { level: 4 }).map((h) => h.textContent);
    expect(itemNames).toEqual(['Greek Yogurt', 'Avocado']);

    // Toggle Group by Aisle
    fireEvent.click(screen.getByRole('button', { name: /Group by Aisle/i }));
    expect(screen.getByText(/Produce/i, { selector: 'h4.aisle-group-title' })).toBeInTheDocument();
    expect(screen.getByText(/Dairy/i, { selector: 'h4.aisle-group-title' })).toBeInTheDocument();

    // Increase quantity of Avocado (₹80 -> ₹160, total ₹200 -> ₹280)
    const incButtons = screen.getAllByRole('button', { name: /Increase quantity/i });
    fireEvent.click(incButtons[0]);
    expect(screen.getAllByText('₹280.00').length).toBeGreaterThan(0);
  });
});
