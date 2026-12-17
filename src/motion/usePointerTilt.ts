import { useEffect, type RefObject } from 'react'
import { tiltToward } from './tilt.ts'
import { useMediaQuery } from './useMediaQuery.ts'
import { useReducedMotion } from './useReducedMotion.ts'

/** Only a mouse or trackpad can point without touching; on touch screens the portrait stays still. */
const FINE_POINTER = '(hover: hover) and (pointer: fine)'

function setTilt(element: HTMLElement, x: number, y: number) {
  element.style.setProperty('--tilt-x', `${String(x)}deg`)
  element.style.setProperty('--tilt-y', `${String(y)}deg`)
}

/**
 * Turns the element to face the mouse, through the `--tilt-x` and `--tilt-y` CSS properties.
 * Writes styles directly, at most once a frame, so following the pointer never re-renders.
 * Does nothing for touch screens and for visitors who ask for less motion.
 */
export function usePointerTilt(ref: RefObject<HTMLElement | null>): void {
  const reducedMotion = useReducedMotion()
  const finePointer = useMediaQuery(FINE_POINTER)

  useEffect(() => {
    const element = ref.current
    if (!element || reducedMotion || !finePointer) return

    let frame = 0
    let pointer = { x: 0, y: 0 }

    const update = () => {
      frame = 0
      const tilt = tiltToward(pointer, element.getBoundingClientRect())
      setTilt(element, tilt.x, tilt.y)
    }

    const onMove = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY }
      if (frame === 0) frame = requestAnimationFrame(update)
    }

    const onLeave = () => {
      cancelAnimationFrame(frame)
      frame = 0
      setTilt(element, 0, 0)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)

    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(frame)
      element.style.removeProperty('--tilt-x')
      element.style.removeProperty('--tilt-y')
    }
  }, [ref, reducedMotion, finePointer])
}
