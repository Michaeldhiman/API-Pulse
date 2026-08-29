/**
 * useAsync.js
 *
 * Wraps an async function with loading, error, and data state.
 * Eliminates the boilerplate try/catch/finally + setState pattern
 * that is repeated in DashboardPage, ApiDetailsPage, and IncidentsPage.
 *
 * @example
 * const { data, isLoading, error, execute } = useAsync(metricsService.getDashboardSummary);
 *
 * useEffect(() => { execute(); }, [refreshKey]);
 */

import { useState, useCallback, useRef } from 'react';

/**
 * @template T
 * @param {(...args: any[]) => Promise<T>} asyncFn - The async function to wrap
 * @param {T|null} [initialData=null] - Initial data value before first call
 * @returns {{
 *   data: T|null,
 *   isLoading: boolean,
 *   error: string|null,
 *   execute: (...args: any[]) => Promise<T|undefined>
 * }}
 */
export function useAsync(asyncFn, initialData = null) {
  const [data, setData]         = useState(initialData);
  const [isLoading, setLoading] = useState(false);
  const [error, setError]       = useState(null);

  // Prevent state updates on unmounted components
  const isMountedRef = useRef(true);
  useRef(() => {
    isMountedRef.current = true;
    return () => { isMountedRef.current = false; };
  });

  const execute = useCallback(
    async (...args) => {
      setLoading(true);
      setError(null);
      try {
        const result = await asyncFn(...args);
        if (isMountedRef.current) setData(result);
        return result;
      } catch (err) {
        if (isMountedRef.current) setError(err?.message ?? 'An error occurred');
        throw err;
      } finally {
        if (isMountedRef.current) setLoading(false);
      }
    },
    [asyncFn]
  );

  return { data, isLoading, error, execute };
}
