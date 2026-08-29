/**
 * useClipboard.js
 *
 * Copy a value to the clipboard and track a short-lived "copied" state.
 * Consolidates the identical copy-with-timeout pattern used in
 * DashboardPage (handleCopyUrl) and ApiDetailsPage (handleCopyUrl).
 *
 * @example
 * const { copied, copy } = useClipboard();
 *
 * <button onClick={() => copy(api.url)}>
 *   {copied ? <Check /> : <Copy />}
 * </button>
 */

import { useState, useCallback, useRef } from 'react';

/**
 * @param {number} [resetDelay=2000] - How long (ms) the `copied` flag stays true
 * @returns {{ copied: boolean, copy: (text: string) => Promise<void> }}
 */
export function useClipboard(resetDelay = 2000) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  const copy = useCallback(async (text) => {
    if (!text) return;

    try {
      // Modern Clipboard API (requires HTTPS or localhost)
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for older browsers / non-secure origins
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    setCopied(true);

    // Clear any existing timer before starting a new one
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), resetDelay);
  }, [resetDelay]);

  return { copied, copy };
}
