import { flushSync } from 'react-dom'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

interface Morph {
  /** The element on screen now, which turns into `to`. */
  readonly from: HTMLElement | null
  /** The element on screen after `update`; read once the update has run. */
  readonly to: () => HTMLElement | null
  /** The state change. Runs synchronously inside the transition. */
  readonly update: () => void
  /** The view-transition-name the two elements share, styled in global.css. */
  readonly name: string
}

function canAnimate(): boolean {
  if (!('startViewTransition' in document)) return false
  return typeof window.matchMedia !== 'function' || !window.matchMedia(REDUCED_MOTION).matches
}

function setName(element: HTMLElement, name: string): void {
  if (name === '') element.style.removeProperty('view-transition-name')
  else element.style.setProperty('view-transition-name', name)
}

/**
 * Runs `update` inside a view transition that morphs `from` into `to`.
 * The shared name sits on one element at a time, as the browser requires,
 * and is removed when the transition ends. Browsers without view transitions,
 * and visitors who ask for less motion, get the update straight away.
 */
export function morph({ from, to, update, name }: Morph): void {
  if (from === null || !canAnimate()) {
    update()
    return
  }

  let target: HTMLElement | null = null
  setName(from, name)
  const transition = document.startViewTransition(() => {
    setName(from, '')
    flushSync(update)
    target = to()
    if (target !== null) setName(target, name)
  })

  void transition.finished.finally(() => {
    if (target !== null) setName(target, '')
  })
}
