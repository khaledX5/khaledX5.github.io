import { vi } from 'vitest'

type Listener = (event: { matches: boolean }) => void

/** A prefers-reduced-motion media query the test can flip. */
export function stubReducedMotion(initial: boolean) {
  let matches = initial
  const listeners = new Set<Listener>()

  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      return query.includes('prefers-reduced-motion') && matches
    },
    media: query,
    addEventListener: (_type: string, listener: Listener) => listeners.add(listener),
    removeEventListener: (_type: string, listener: Listener) => listeners.delete(listener),
  }))

  return {
    set(next: boolean) {
      matches = next
      for (const listener of listeners) listener({ matches })
    },
  }
}

/** requestAnimationFrame that only runs when the test says so, with the time it chooses. */
export function stubAnimationFrames() {
  let queue = new Map<number, FrameRequestCallback>()
  let nextId = 1

  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    const id = nextId++
    queue.set(id, callback)
    return id
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    queue.delete(id)
  })
  vi.spyOn(performance, 'now').mockReturnValue(0)

  return {
    pending: () => queue.size,
    run(time: number) {
      const callbacks = [...queue.values()]
      queue = new Map()
      for (const callback of callbacks) callback(time)
    },
  }
}

/** IntersectionObserver that reports the element as on or off screen. */
export function stubIntersection(isIntersecting: boolean) {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      private readonly callback: IntersectionObserverCallback
      constructor(callback: IntersectionObserverCallback) {
        this.callback = callback
      }
      observe(target: Element) {
        this.callback(
          [{ isIntersecting, target } as IntersectionObserverEntry],
          this as unknown as IntersectionObserver,
        )
      }
      disconnect() {
        // nothing to release
      }
    },
  )
}
