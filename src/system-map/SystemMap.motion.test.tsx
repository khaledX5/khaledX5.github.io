import { act, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { stubAnimationFrames, stubIntersection, stubReducedMotion } from '../test/browser-stubs.ts'
import { layoutMap } from './layout.ts'
import { DWELL_MS, TRAVEL_MS } from './packet.ts'
import { SystemMap } from './SystemMap.tsx'

const firstLink = layoutMap(5, 'horizontal').links[0]

function packetTransform(container: HTMLElement) {
  return container.querySelector('[data-packet]')?.getAttribute('transform')
}

function activeNodes(container: HTMLElement) {
  return [...container.querySelectorAll('[data-node][data-active="true"]')].map((node) =>
    node.getAttribute('data-node'),
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('SystemMap motion', () => {
  it('keeps the packet still on the first node when reduced motion is on', () => {
    stubReducedMotion(true)
    const frames = stubAnimationFrames()

    const { container } = render(<SystemMap />)

    expect(container.querySelector('svg')).toHaveAttribute('data-animating', 'false')
    expect(frames.pending()).toBe(0)
    expect(packetTransform(container)).toBe(
      `translate(${String(firstLink?.x1)} ${String(firstLink?.y1)})`,
    )
    expect(activeNodes(container)).toEqual([])
  })

  it('moves the packet and lights up the node it reaches', () => {
    stubReducedMotion(false)
    const frames = stubAnimationFrames()
    const { container } = render(<SystemMap />)

    act(() => {
      frames.run(DWELL_MS / 2)
    })
    expect(activeNodes(container)).toEqual(['client'])

    act(() => {
      frames.run(DWELL_MS + TRAVEL_MS / 2)
    })
    expect(activeNodes(container)).toEqual([])
    expect(packetTransform(container)).not.toContain(`translate(${String(firstLink?.x1)} `)

    act(() => {
      frames.run(DWELL_MS + TRAVEL_MS + 1)
    })
    expect(activeNodes(container)).toEqual(['api'])
  })

  it('stops as soon as the visitor turns reduced motion on', () => {
    const motion = stubReducedMotion(false)
    const frames = stubAnimationFrames()
    const { container } = render(<SystemMap />)
    expect(frames.pending()).toBe(1)

    act(() => {
      motion.set(true)
    })

    expect(frames.pending()).toBe(0)
    expect(container.querySelector('svg')).toHaveAttribute('data-animating', 'false')
  })

  it('does not animate while the map is off screen', () => {
    stubReducedMotion(false)
    stubIntersection(false)
    const frames = stubAnimationFrames()

    const { container } = render(<SystemMap />)

    expect(frames.pending()).toBe(0)
    expect(container.querySelector('svg')).toHaveAttribute('data-animating', 'false')
  })
})
