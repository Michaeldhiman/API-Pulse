/**
 * statusHelpers.js
 *
 * Single source of truth for API status display config.
 *
 * StatusBadge already handles rendering — this module provides the raw
 * config so other parts of the app (charts, tables, filters) can stay
 * consistent without importing from a React component.
 */

// ─── Types ───────────────────────────────────────────────────────────────────

/**
 * @typedef {'UP'|'DEGRADED'|'DOWN'|'PAUSED'|'PENDING'} ApiStatus
 */

/**
 * @typedef {Object} StatusConfig
 * @property {string} label       - Human-readable label
 * @property {string} dotColor    - Tailwind dot class
 * @property {string} textColor   - Tailwind text class
 * @property {string} bgColor     - Tailwind bg class
 * @property {string} borderColor - Tailwind border class
 * @property {boolean} pulse      - Whether to animate the status dot
 */

// ─── Config map ──────────────────────────────────────────────────────────────

/** @type {Record<ApiStatus, StatusConfig>} */
export const STATUS_CONFIG = {
  UP: {
    label:       'Operational',
    dotColor:    'bg-emerald-400',
    textColor:   'text-emerald-400',
    bgColor:     'bg-emerald-500/10',
    borderColor: 'border-emerald-500/20',
    pulse:       true,
  },
  DEGRADED: {
    label:       'Degraded',
    dotColor:    'bg-amber-400',
    textColor:   'text-amber-400',
    bgColor:     'bg-amber-500/10',
    borderColor: 'border-amber-500/20',
    pulse:       true,
  },
  DOWN: {
    label:       'Outage',
    dotColor:    'bg-rose-400',
    textColor:   'text-rose-400',
    bgColor:     'bg-rose-500/10',
    borderColor: 'border-rose-500/20',
    pulse:       false,
  },
  PAUSED: {
    label:       'Paused',
    dotColor:    'bg-slate-500',
    textColor:   'text-slate-400',
    bgColor:     'bg-slate-800/60',
    borderColor: 'border-slate-700/40',
    pulse:       false,
  },
  PENDING: {
    label:       'Pending Check',
    dotColor:    'bg-slate-400',
    textColor:   'text-slate-400',
    bgColor:     'bg-slate-800/60',
    borderColor: 'border-slate-700/40',
    pulse:       false,
  },
};

/** Fallback for unknown statuses */
const FALLBACK_STATUS = STATUS_CONFIG.PENDING;

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Get the full display config for a given status string.
 * Case-insensitive. Returns PENDING config for unknown values.
 *
 * @param {string|null|undefined} status
 * @returns {StatusConfig}
 */
export function getStatusConfig(status) {
  if (!status) return FALLBACK_STATUS;
  return STATUS_CONFIG[status.toUpperCase()] ?? FALLBACK_STATUS;
}

/**
 * Get just the human-readable label for a status.
 *
 * @param {string|null|undefined} status
 * @returns {string}
 */
export function getStatusLabel(status) {
  return getStatusConfig(status).label;
}

/**
 * Determine whether a status represents a healthy/operational state.
 *
 * @param {string|null|undefined} status
 * @returns {boolean}
 */
export function isHealthy(status) {
  return (status ?? '').toUpperCase() === 'UP';
}

/**
 * Determine whether a status represents any kind of failure.
 *
 * @param {string|null|undefined} status
 * @returns {boolean}
 */
export function isUnhealthy(status) {
  const s = (status ?? '').toUpperCase();
  return s === 'DOWN' || s === 'DEGRADED';
}

/**
 * Sort a list of APIs so that DOWN comes first, then DEGRADED, then UP,
 * then PAUSED/PENDING.
 *
 * @param {Array<{current_status: string}>} apis
 * @returns {Array}
 */
const STATUS_SORT_ORDER = { DOWN: 0, DEGRADED: 1, UP: 2, PAUSED: 3, PENDING: 4 };

export function sortApisByStatus(apis) {
  return [...apis].sort((a, b) => {
    const ao = STATUS_SORT_ORDER[a.current_status?.toUpperCase()] ?? 99;
    const bo = STATUS_SORT_ORDER[b.current_status?.toUpperCase()] ?? 99;
    return ao - bo;
  });
}

/**
 * Count APIs grouped by status.
 *
 * @param {Array<{current_status: string}>} apis
 * @returns {{ UP: number, DEGRADED: number, DOWN: number, PAUSED: number, PENDING: number }}
 */
export function countByStatus(apis) {
  const counts = { UP: 0, DEGRADED: 0, DOWN: 0, PAUSED: 0, PENDING: 0 };
  for (const api of apis) {
    const s = (api.current_status ?? 'PENDING').toUpperCase();
    if (s in counts) counts[s]++;
  }
  return counts;
}
