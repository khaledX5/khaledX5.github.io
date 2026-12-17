import { useMediaQuery } from './useMediaQuery.ts'

/** True when the visitor asked the system for less motion. Follows changes live. */
export function useReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}
