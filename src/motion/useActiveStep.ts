import { useEffect, useState, type RefObject } from 'react'

/**
 * Index of the step whose element crosses the middle band of the viewport.
 * Without IntersectionObserver it stays on the first step.
 */
export function useActiveStep(listRef: RefObject<HTMLElement | null>, stepCount: number): number {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const list = listRef.current
    if (list === null || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const index = Number((entry.target as HTMLElement).dataset.step)
          if (Number.isInteger(index)) setActive(index)
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    for (const step of list.querySelectorAll('[data-step]')) observer.observe(step)
    return () => {
      observer.disconnect()
    }
  }, [listRef, stepCount])

  return active
}
