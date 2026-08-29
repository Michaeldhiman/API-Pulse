/**
 * useLocalStorage.js
 *
 * A useState-like hook that persists the value in localStorage.
 * The value is JSON-serialised on write and deserialised on read.
 * Safe to use with SSR (no direct localStorage access during render).
 *
 * Currently the authStore reads/writes localStorage manually.
 * This hook provides a clean, reusable abstraction for any future
 * UI preferences (e.g. viewMode in DashboardPage, timeframe in ApiDetailsPage).
 *
 * @example
 * // Persist dashboard view mode across sessions
 * const [viewMode, setViewMode] = useLocalStorage('dashboard:viewMode', 'grid');
 */

import { useState, useEffect, useCallback } from 'react';

/**
 * @template T
 * @param {string} key - localStorage key
 * @param {T} initialValue - Default value if nothing is stored
 * @returns {[T, (value: T | ((prev: T) => T)) => void]}
 */
export function useLocalStorage(key, initialValue) {
  // Lazily read the stored value — avoids reading localStorage on every render
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item !== null ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  // Write to localStorage whenever the value changes
  useEffect(() => {
    try {
      if (storedValue === undefined) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, JSON.stringify(storedValue));
      }
    } catch {
      // Silently fail in private browsing / quota exceeded situations
    }
  }, [key, storedValue]);

  // Stable setter that accepts a value or an updater function
  const setValue = useCallback((value) => {
    setStoredValue((prev) =>
      typeof value === 'function' ? value(prev) : value
    );
  }, []);

  return [storedValue, setValue];
}
