import { render, screen, fireEvent } from '@testing-library/react';
import SearchBar from './SearchBar';

test('renders search input with placeholder', () => {
  render(<SearchBar value="" onChange={() => {}} onClear={() => {}} />);
  const input = screen.getByPlaceholderText('Search for recipes, ingredients...');
  expect(input).toBeInTheDocument();
});

test('calls onChange when typing', () => {
  const handleChange = jest.fn();
  render(<SearchBar value="" onChange={handleChange} onClear={() => {}} />);
  const input = screen.getByRole('textbox');
  fireEvent.change(input, { target: { value: 'pasta' } });
  expect(handleChange).toHaveBeenCalled();
});

test('shows clear button when value is not empty and calls onClear', () => {
  const handleClear = jest.fn();
  render(<SearchBar value="chicken" onChange={() => {}} onClear={handleClear} />);
  const input = screen.getByRole('textbox');
  const clearBtn = screen.getByRole('button', { name: 'Clear search' });
  expect(clearBtn).toBeInTheDocument();
  fireEvent.click(clearBtn);
  expect(handleClear).toHaveBeenCalled();
  expect(input).toHaveFocus();
});
