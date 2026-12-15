import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { morph } from './viewTransition.ts'

const NAME = 'case-study'

function stubReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: reduce })),
  )
}

/** A synchronous stand-in for the browser's view transition. */
function stubViewTransition() {
  const start = vi.fn((update: () => void) => {
    update()
    return { finished: Promise.resolve() }
  })
  Object.defineProperty(document, 'startViewTransition', { configurable: true, value: start })
  return start
}

describe('morph', () => {
  let from: HTMLElement
  let to: HTMLElement

  beforeEach(() => {
    from = document.createElement('article')
    to = document.createElement('dialog')
    document.body.append(from, to)
    stubReducedMotion(false)
  })

  afterEach(() => {
    document.body.innerHTML = ''
    vi.unstubAllGlobals()
    Reflect.deleteProperty(document, 'startViewTransition')
  })

  it('moves the shared name from the old element to the new one during the update', async () => {
    const start = stubViewTransition()
    const namesDuringUpdate: string[] = []

    morph({
      from,
      to: () => to,
      name: NAME,
      update: () => {
        namesDuringUpdate.push(from.style.getPropertyValue('view-transition-name'))
      },
    })

    expect(start).toHaveBeenCalledOnce()
    expect(namesDuringUpdate).toEqual([''])
    expect(to.style.getPropertyValue('view-transition-name')).toBe(NAME)

    await Promise.resolve()
    await Promise.resolve()
    expect(to.style.getPropertyValue('view-transition-name')).toBe('')
  })

  it('names the old element before the browser takes its snapshot', () => {
    let nameAtSnapshot = ''
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: vi.fn(() => {
        nameAtSnapshot = from.style.getPropertyValue('view-transition-name')
        return { finished: Promise.resolve() }
      }),
    })

    morph({ from, to: () => to, name: NAME, update: vi.fn() })

    expect(nameAtSnapshot).toBe(NAME)
  })

  it('just runs the update when the browser has no view transitions', () => {
    const update = vi.fn()

    morph({ from, to: () => to, name: NAME, update })

    expect(update).toHaveBeenCalledOnce()
    expect(from.style.getPropertyValue('view-transition-name')).toBe('')
  })

  it('skips the animation for visitors who ask for less motion', () => {
    const start = stubViewTransition()
    stubReducedMotion(true)
    const update = vi.fn()

    morph({ from, to: () => to, name: NAME, update })

    expect(start).not.toHaveBeenCalled()
    expect(update).toHaveBeenCalledOnce()
  })

  it('just runs the update when there is nothing to morph from', () => {
    const start = stubViewTransition()
    const update = vi.fn()

    morph({ from: null, to: () => to, name: NAME, update })

    expect(start).not.toHaveBeenCalled()
    expect(update).toHaveBeenCalledOnce()
  })
})
