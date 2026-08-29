/**
 * usePolling.js
 *
 * Repeatedly calls a callback on a fixed interval while the component
 * is mounted and the `enabled` flag is true. Automatically clears the
 * interval on unmount or when `enabled` becomes false.
 *
 * Used to auto-refresh dashboard data without a manual "Refresh" button.
 *
 * @example
 * // Refresh dashboard every 30 seconds
 * usePolling(fetchDashboardData, 30_000);
 *
 * // Only poll when the tab is visible
 * usePolling(fetchData, 15_000, { enabled: !document.hidden });
 */

import { useEffect, useRef, useCallback } from 'react';

/**
 * @param {() => void | Promise<void>} callback - Function to call on each tick
 * @param {number} [intervalMs=30000] - Polling interval in milliseconds
 * @param {{ enabled?: boolean, immediate?: boolean }} [options]
 *   - enabled:   Whether polling is active (default: true)
 *   - immediate: Call callback immediately on mount before the first interval (default: false)
 */
export function usePolling(callback, intervalMs = 30_000, options = {}) {
  const { enabled = true, immediate = false } = options;

  // Keep the latest callback in a ref so the interval closure never goes stale
  const callbackRef = useRef(callback);
  useEffect(() => { callbackRef.current = callback; }, [callback]);

  // Stable wrapper that always calls the latest callback
  const tick = useCallback(() => { callbackRef.current?.(); }, []);

  useEffect(() => {
    if (!enabled) return;

    if (immediate) tick();

    const id = setInterval(tick, intervalMs);
    return () => clearInterval(id);
  }, [enabled, immediate, intervalMs, tick]);
}
