import { renderHook, act } from '@testing-library/react';
import { useDebounce } from './useDebounce';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

test('returns initial value right away', () => {
  const { result } = renderHook(() => useDebounce('pasta', 400));
  expect(result.current).toBe('pasta');
});

test('updates debounced value only after delay', () => {
  const { result, rerender } = renderHook(
    ({ text, delay }) => useDebounce(text, delay),
    { initialProps: { text: 'p', delay: 400 } }
  );

  rerender({ text: 'pasta', delay: 400 });
  expect(result.current).toBe('p');

  act(() => {
    jest.advanceTimersByTime(300);
  });
  expect(result.current).toBe('p');

  act(() => {
    jest.advanceTimersByTime(100);
  });
  expect(result.current).toBe('pasta');
});
