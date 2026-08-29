/**
 * useDebounce.js
 *
 * Delays updating the returned value until the input hasn't changed
 * for `delay` milliseconds. Used for search inputs to avoid firing
 * a filter/API call on every keystroke.
 *
 * @example
 * const debouncedSearch = useDebounce(searchInput, 300);
 * useEffect(() => { fetchResults(debouncedSearch); }, [debouncedSearch]);
 */

import { useState, useEffect } from 'react';

/**
 * @template T
 * @param {T} value - The value to debounce
 * @param {number} [delay=300] - Debounce delay in milliseconds
 * @returns {T} The debounced value
 */
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
