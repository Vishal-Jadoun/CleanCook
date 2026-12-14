import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import AddItemModal from './AddItemModal';

describe('AddItemModal', () => {
  test('shows validation errors for missing name, invalid price, and invalid qty', () => {
    const onAdd = jest.fn();
    const onClose = jest.fn();

    render(<AddItemModal isOpen={true} onClose={onClose} onAdd={onAdd} />);

    fireEvent.change(screen.getByLabelText(/Price/i), { target: { value: '0' } });
    fireEvent.change(screen.getByLabelText(/Quantity/i), { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: /\+ Add to Cart/i }));

    expect(screen.getByText('Item name is required.')).toBeInTheDocument();
    expect(screen.getByText('Price must be greater than ₹0.00.')).toBeInTheDocument();
    expect(screen.getByText('Quantity must be at least 1.')).toBeInTheDocument();
    expect(onAdd).not.toHaveBeenCalled();
  });

  test('calls onAdd with parsed payload and onClose on valid submit', () => {
    const onAdd = jest.fn();
    const onClose = jest.fn();

    render(<AddItemModal isOpen={true} onClose={onClose} onAdd={onAdd} />);

    fireEvent.change(screen.getByLabelText(/Item Name/i), {
      target: { value: 'Organic Oats' }
    });
    fireEvent.change(screen.getByLabelText(/Price/i), { target: { value: '180' } });
    fireEvent.change(screen.getByLabelText(/Quantity/i), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /\+ Add to Cart/i }));

    expect(onAdd).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Organic Oats',
        category: 'Produce',
        price: 180,
        qty: 2
      })
    );
    expect(onClose).toHaveBeenCalled();
  });
});
