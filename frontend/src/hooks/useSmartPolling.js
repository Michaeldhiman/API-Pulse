import { useEffect, useRef, useCallback } from 'react';

/**
 * High-performance smart polling hook.
 * - Prevents overlapping requests with an active in-flight guard.
 * - Automatically pauses polling when the browser tab is hidden/inactive.
 * - Triggers an immediate refresh when tab becomes visible again.
 * - Cleans up timers cleanly on unmount.
 *
 * @param {Function} callback - Async/sync function to execute periodically
 * @param {number} intervalMs - Polling interval in milliseconds (default: 10000)
 * @param {boolean} enabled - Whether polling is currently active (default: true)
 */
export const useSmartPolling = (callback, intervalMs = 10000, enabled = true) => {
  const isFetchingRef = useRef(false);
  const timerRef = useRef(null);
  const savedCallback = useRef(callback);

  // Keep latest callback reference without resetting timers
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  const executePoll = useCallback(async () => {
    if (!enabled || isFetchingRef.current) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;

    try {
      isFetchingRef.current = true;
      if (savedCallback.current) {
        await savedCallback.current();
      }
    } catch (err) {
      // Non-blocking background error handling
      console.debug('[SmartPolling] Background poll execution skipped or failed:', err);
    } finally {
      isFetchingRef.current = false;
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled || intervalMs <= 0) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    // Set up regular interval
    timerRef.current = setInterval(executePoll, intervalMs);

    // Visibility listener: resume immediately when tab is reopened
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        executePoll();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [executePoll, intervalMs, enabled]);
};
