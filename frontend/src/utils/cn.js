import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merges Tailwind class names safely, resolving conflicts.
 * Combines clsx (conditional classes) with tailwind-merge (conflict resolution).
 *
 * @example
 * cn('px-4 py-2', condition && 'bg-sky-500', 'px-6') // → 'py-2 bg-sky-500 px-6'
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
