import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { ShoppingProvider } from './ShoppingContext';
import { useShopping } from '../hooks/useShopping';

const samplePlan = {
  Monday: {
    meals: {
      lunch: {
        name: 'Quinoa Bowl',
        ingredients: [{ item: 'Quinoa', amount: '1 cup' }]
      }
    }
  }
};

const TestConsumer = () => {
  const {
    items,
    totalPrice,
    addItem,
    updateQty,
    togglePurchased,
    deleteItem,
    clearPurchased,
    syncWithPlanner
  } = useShopping();

  const customItem = items.find((i) => i.name === 'Almond Milk');

  return (
    <div>
      <span data-testid="item-count">{items.length}</span>
      <span data-testid="total-price">{totalPrice.toFixed(2)}</span>
      <span data-testid="custom-qty">{customItem ? customItem.qty : 0}</span>
      <span data-testid="custom-purchased">{customItem ? String(customItem.purchased) : 'none'}</span>
      <span data-testid="plan-agg-count">
        {items.filter((i) => i.id.startsWith('plan-agg-')).length}
      </span>

      <button onClick={() => addItem({ name: 'Almond Milk', category: 'Dairy', price: 100, qty: 1 })}>
        add-milk
      </button>
      <button onClick={() => customItem && updateQty(customItem.id, 1)}>inc-milk</button>
      <button onClick={() => customItem && updateQty(customItem.id, -5)}>dec-floor</button>
      <button onClick={() => customItem && togglePurchased(customItem.id)}>toggle-milk</button>
      <button onClick={() => clearPurchased()}>clear-purchased</button>
      <button onClick={() => customItem && deleteItem(customItem.id)}>delete-milk</button>
      <button onClick={() => syncWithPlanner(samplePlan)}>sync-plan</button>
    </div>
  );
};

describe('ShoppingContext', () => {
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

  test('supports addItem, updateQty floor, togglePurchased, clearPurchased, deleteItem, and syncWithPlanner', () => {
    render(
      <ShoppingProvider>
        <TestConsumer />
      </ShoppingProvider>
    );

    const initialCount = Number(screen.getByTestId('item-count').textContent);

    act(() => {
      screen.getByText('add-milk').click();
    });
    expect(Number(screen.getByTestId('item-count').textContent)).toBe(initialCount + 1);
    expect(screen.getByTestId('custom-qty')).toHaveTextContent('1');

    act(() => {
      screen.getByText('inc-milk').click();
    });
    expect(screen.getByTestId('custom-qty')).toHaveTextContent('2');

    // Quantity cannot drop below 1
    act(() => {
      screen.getByText('dec-floor').click();
    });
    expect(screen.getByTestId('custom-qty')).toHaveTextContent('1');

    act(() => {
      screen.getByText('toggle-milk').click();
    });
    expect(screen.getByTestId('custom-purchased')).toHaveTextContent('true');

    act(() => {
      screen.getByText('clear-purchased').click();
    });
    expect(screen.getByTestId('custom-qty')).toHaveTextContent('0');

    // Syncing twice should not create duplicate plan-agg-* items
    act(() => {
      screen.getByText('sync-plan').click();
    });
    expect(screen.getByTestId('plan-agg-count')).toHaveTextContent('1');

    act(() => {
      screen.getByText('sync-plan').click();
    });
    expect(screen.getByTestId('plan-agg-count')).toHaveTextContent('1');

    // Add and delete item updates totalPrice
    const beforeTotal = Number(screen.getByTestId('total-price').textContent);
    act(() => {
      screen.getByText('add-milk').click();
    });
    expect(Number(screen.getByTestId('total-price').textContent)).toBeCloseTo(beforeTotal + 100, 2);

    act(() => {
      screen.getByText('delete-milk').click();
    });
    expect(Number(screen.getByTestId('total-price').textContent)).toBeCloseTo(beforeTotal, 2);
  });
});
