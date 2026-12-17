import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { stubIntersectionObserver, stubReducedMotion } from '../../test/browser-stubs.ts'
import { WhoamiTerminal } from './WhoamiTerminal.tsx'

const MAX_FRAMES = 5000

function phase(): string | null {
  return screen.getByTestId('whoami').getAttribute('data-phase')
}

/** Runs the typing timers one by one until the session is finished. */
function typeToTheEnd() {
  for (let frame = 0; frame < MAX_FRAMES && phase() !== 'done'; frame++) {
    act(() => {
      vi.advanceTimersToNextTimer()
    })
  }
}

describe('WhoamiTerminal', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('waits off screen, types once half of it is in view, then stays finished', () => {
    vi.useFakeTimers()
    const observers = stubIntersectionObserver()
    render(<WhoamiTerminal />)
    const [observer] = observers

    act(() => {
      observer?.report([{ intersectionRatio: 0 }])
    })
    expect(phase()).toBe('waiting')

    act(() => {
      observer?.report([{ intersectionRatio: 0.6 }])
    })
    expect(phase()).toBe('typing')
    expect(observer?.disconnected).toBe(true)

    typeToTheEnd()
    expect(phase()).toBe('done')
  })

  it('keeps a terminal that is already in view as it is', () => {
    const observers = stubIntersectionObserver()
    render(<WhoamiTerminal />)

    act(() => {
      observers[0]?.report([{ intersectionRatio: 1 }])
    })

    expect(phase()).toBe('done')
    expect(observers[0]?.disconnected).toBe(true)
  })

  it('does not type for visitors who asked for less motion', () => {
    stubReducedMotion(true)
    const observers = stubIntersectionObserver()
    render(<WhoamiTerminal />)

    expect(observers).toHaveLength(0)
    expect(phase()).toBe('done')
  })
})
