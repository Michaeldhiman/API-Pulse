/**
 * formatters.js
 *
 * Pure formatting functions used across Dashboard, ApiDetails, and IncidentsPage.
 * No React imports — safe to use anywhere (components, stores, tests).
 */

// ─── Date & Time ─────────────────────────────────────────────────────────────

/**
 * Format a timestamp as a human-readable relative string ("2 minutes ago").
 * Falls back to the absolute date string if the timestamp is invalid.
 *
 * @param {string|number|Date} timestamp
 * @returns {string}
 */
export function formatRelativeTime(timestamp) {
  if (!timestamp) return '—';
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return '—';

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (seconds < 5)  return 'just now';
  if (seconds < 60) return `${seconds}s ago`;

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;

  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Format a timestamp as a short absolute date+time string.
 * e.g. "Aug 21, 18:42"
 *
 * @param {string|number|Date} timestamp
 * @returns {string}
 */
export function formatDateTime(timestamp) {
  if (!timestamp) return '—';
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Format full calendar timestamp with seconds.
 * e.g. "Aug 27, 2026 · 07:10:58 PM"
 *
 * @param {string|number|Date} timestamp
 * @returns {string}
 */
export function formatFullCalendarDateTime(timestamp) {
  if (!timestamp) return '—';
  const d = new Date(timestamp);
  if (isNaN(d.getTime())) return '—';
  const datePart = d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timePart = d.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  return `${datePart} · ${timePart}`;
}

/**
 * Format a bucket time range.
 * e.g. "Aug 27, 2026 · 07:00 PM – 07:15 PM"
 *
 * @param {string|number|Date} startIso
 * @param {string|number|Date} endIso
 * @returns {string}
 */
export function formatBucketTimeRange(startIso, endIso) {
  if (!startIso) return '—';
  const start = new Date(startIso);
  const end = endIso ? new Date(endIso) : start;
  if (isNaN(start.getTime())) return '—';

  const datePart = start.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const startTimePart = start.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
  const endTimePart = end.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });

  return `${datePart} · ${startTimePart} – ${endTimePart}`;
}

/**
 * Format exact human-readable date/time range.
 * e.g. 24h: "Aug 26, 7:15 PM → Aug 27, 7:15 PM"
 * e.g. 7d:  "Aug 20 → Aug 27, 2026"
 * e.g. 30d: "Jul 28 → Aug 27, 2026"
 *
 * @param {string} startIso
 * @param {string} endIso
 * @param {string} timeframe
 * @returns {string}
 */
export function formatExactDateRange(startIso, endIso, timeframe = '24h') {
  if (!startIso || !endIso) return '—';
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return '—';

  const formatShortDate = (d) =>
    d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const formatTimeStr = (d) =>
    d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const formatFullYear = (d) => d.getFullYear();

  if (timeframe === '1h' || timeframe === '6h' || timeframe === '24h') {
    const isSameDay = start.toDateString() === end.toDateString();
    if (isSameDay) {
      return `${formatShortDate(end)} · ${formatTimeStr(start)} → ${formatTimeStr(end)}`;
    }
    return `${formatShortDate(start)}, ${formatTimeStr(start)} → ${formatShortDate(end)}, ${formatTimeStr(end)}`;
  }

  // 7D, 30D
  return `${formatShortDate(start)} → ${formatShortDate(end)}, ${formatFullYear(end)}`;
}

/**
 * Format a timestamp as time only (HH:MM:SS).
 *
 * @param {string|number|Date} timestamp
 * @returns {string}
 */
export function formatTime(timestamp) {
  if (!timestamp) return '—';
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

// ─── Duration ────────────────────────────────────────────────────────────────

/**
 * Format a duration in seconds as a human-readable string.
 * e.g. formatDuration(3725) → "1h 2m 5s"
 *
 * @param {number} seconds
 * @returns {string}
 */
export function formatDuration(seconds) {
  if (seconds == null || isNaN(seconds) || seconds < 0) return '—';
  if (seconds === 0) return '0s';

  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  const parts = [];
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  if (s > 0 || parts.length === 0) parts.push(`${s}s`);

  return parts.join(' ');
}

/**
 * Format milliseconds between two ISO timestamps as a duration string.
 * Used for incident duration: formatIncidentDuration(startedAt, resolvedAt)
 *
 * @param {string} startedAt - ISO timestamp
 * @param {string|null} resolvedAt - ISO timestamp, or null if still open
 * @returns {string}
 */
export function formatIncidentDuration(startedAt, resolvedAt) {
  if (!startedAt) return '—';
  const start = new Date(startedAt).getTime();
  const end = resolvedAt ? new Date(resolvedAt).getTime() : Date.now();
  return formatDuration(Math.floor((end - start) / 1000));
}

// ─── Latency ─────────────────────────────────────────────────────────────────

/**
 * Format a latency value in milliseconds.
 * Returns "—" for null/undefined, "Timeout" for values above 10s.
 *
 * @param {number|null|undefined} ms
 * @returns {string}
 */
export function formatLatency(ms) {
  if (ms == null) return '—';
  if (ms >= 10000) return 'Timeout';
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.round(ms)}ms`;
}

/**
 * Classify a latency value as 'good' | 'fair' | 'poor'.
 * Used to pick colours for latency displays.
 *
 * @param {number|null} ms
 * @returns {'good'|'fair'|'poor'|'unknown'}
 */
export function classifyLatency(ms) {
  if (ms == null) return 'unknown';
  if (ms < 300)   return 'good';
  if (ms < 800)   return 'fair';
  return 'poor';
}

// ─── Uptime ──────────────────────────────────────────────────────────────────

/**
 * Format an uptime ratio (0–1 or 0–100) as a percentage string.
 * Accepts both 0.9998 and 99.98 — normalises automatically.
 *
 * @param {number|null|undefined} value
 * @param {number} [decimals=2]
 * @returns {string}
 */
export function formatUptime(value, decimals = 2) {
  if (value == null || isNaN(value)) return '—';
  const pct = value > 1 ? value : value * 100;
  return `${pct.toFixed(decimals)}%`;
}

// ─── HTTP ────────────────────────────────────────────────────────────────────

/**
 * Return a human-readable label for an HTTP status code.
 *
 * @param {number|null} code
 * @returns {string}
 */
export function formatHttpStatus(code) {
  if (!code) return '—';
  const labels = {
    200: '200 OK',
    201: '201 Created',
    204: '204 No Content',
    301: '301 Moved',
    302: '302 Found',
    400: '400 Bad Request',
    401: '401 Unauthorized',
    403: '403 Forbidden',
    404: '404 Not Found',
    429: '429 Too Many Requests',
    500: '500 Internal Error',
    502: '502 Bad Gateway',
    503: '503 Service Unavailable',
    504: '504 Gateway Timeout',
  };
  return labels[code] || `HTTP ${code}`;
}

// ─── Numbers ─────────────────────────────────────────────────────────────────

/**
 * Format a large integer with commas as thousands separator.
 * e.g. formatCount(14400) → "14,400"
 *
 * @param {number|null|undefined} n
 * @returns {string}
 */
export function formatCount(n) {
  if (n == null || isNaN(n)) return '—';
  return n.toLocaleString();
}
