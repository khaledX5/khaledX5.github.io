import { useEffect, useState, type RefObject } from 'react'

/**
 * True while the element is on screen (and rendered). Used to stop animations
 * nobody can see. Without IntersectionObserver it assumes the element is visible.
 */
export function useInView(ref: RefObject<Element | null>): boolean {
  const [inView, setInView] = useState(true)

  useEffect(() => {
    const element = ref.current
    if (element === null || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry?.isIntersecting ?? false)
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [ref])

  return inView
}
