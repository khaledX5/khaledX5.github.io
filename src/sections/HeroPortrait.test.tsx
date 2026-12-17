import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PROFILE } from '../data/profile.ts'
import { stubAnimationFrames } from '../test/browser-stubs.ts'
import { HeroPortrait } from './HeroPortrait.tsx'

/**
 * A device: whether it has a mouse, and whether the visitor asked for less motion.
 * `plugInMouse` adds a mouse later, the way a tablet gets a trackpad.
 */
function stubDevice(initial: { finePointer: boolean; reducedMotion: boolean }) {
  let finePointer = initial.finePointer
  const listeners = new Set<() => void>()

  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      return query.includes('prefers-reduced-motion')
        ? initial.reducedMotion
        : query.includes('pointer: fine') && finePointer
    },
    media: query,
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
  }))

  return {
    plugInMouse() {
      finePointer = true
      act(() => {
        for (const listener of listeners) listener()
      })
    },
  }
}

function portrait(): HTMLElement {
  return screen.getByRole('figure')
}

/** Moves the mouse to the right edge of a 200 × 400 portrait at the top-left of the page. */
function pointRight() {
  fireEvent.pointerMove(window, { clientX: 200, clientY: 200 })
}

describe('HeroPortrait', () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
      DOMRect.fromRect({ x: 0, y: 0, width: 200, height: 400 }),
    )
  })

  it('shows the owner with a description of the picture', () => {
    stubDevice({ finePointer: false, reducedMotion: false })
    render(<HeroPortrait />)

    expect(screen.getByRole('img')).toHaveAccessibleName(
      expect.stringContaining(PROFILE.name) as string,
    )
    expect(portrait()).toHaveTextContent(PROFILE.location)
  })

  it('offers AVIF first and WebP as the fallback, in two sizes', () => {
    stubDevice({ finePointer: false, reducedMotion: false })
    const { container } = render(<HeroPortrait />)

    const types = [...container.querySelectorAll('source')].map((source) => source.type)
    expect(types).toEqual(['image/avif', 'image/webp'])
    expect(container.querySelector('source')).toHaveAttribute(
      'srcset',
      expect.stringContaining('796w') as string,
    )
  })

  it('turns to face the mouse, once a frame', () => {
    stubDevice({ finePointer: true, reducedMotion: false })
    const frames = stubAnimationFrames()
    render(<HeroPortrait />)

    pointRight()
    pointRight()
    expect(frames.pending()).toBe(1)
    frames.run(16)

    expect(portrait().style.getPropertyValue('--tilt-y')).toBe('4deg')
  })

  it('turns back to the front when the mouse leaves the page', () => {
    stubDevice({ finePointer: true, reducedMotion: false })
    const frames = stubAnimationFrames()
    render(<HeroPortrait />)

    pointRight()
    frames.run(16)
    fireEvent.pointerLeave(document.documentElement)

    expect(portrait().style.getPropertyValue('--tilt-y')).toBe('0deg')
  })

  it('stays still on a touch screen', () => {
    stubDevice({ finePointer: false, reducedMotion: false })
    const frames = stubAnimationFrames()
    render(<HeroPortrait />)

    pointRight()

    expect(frames.pending()).toBe(0)
    expect(portrait().style.getPropertyValue('--tilt-y')).toBe('')
  })

  it('starts following the mouse once one is plugged in', () => {
    const device = stubDevice({ finePointer: false, reducedMotion: false })
    const frames = stubAnimationFrames()
    render(<HeroPortrait />)

    device.plugInMouse()
    pointRight()
    frames.run(16)

    expect(portrait().style.getPropertyValue('--tilt-y')).toBe('4deg')
  })

  it('stays still for visitors who ask for less motion', () => {
    stubDevice({ finePointer: true, reducedMotion: true })
    const frames = stubAnimationFrames()
    render(<HeroPortrait />)

    pointRight()

    expect(frames.pending()).toBe(0)
    expect(portrait().style.getPropertyValue('--tilt-y')).toBe('')
  })
})
