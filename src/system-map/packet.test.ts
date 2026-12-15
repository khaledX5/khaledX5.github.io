import { describe, expect, it } from 'vitest'
import { layoutMap } from './layout.ts'
import { cycleDuration, DWELL_MS, easeInOutCubic, packetAt, REST_MS, TRAVEL_MS } from './packet.ts'

const { links } = layoutMap(3, 'horizontal')
const [first, second] = links

describe('packetAt', () => {
  it('starts waiting on the first node at the start of the first link', () => {
    expect(packetAt(0, links)).toEqual({ x: first?.x1, y: first?.y1, visible: true, node: 0 })
  })

  it('travels halfway along a link halfway through the trip', () => {
    const packet = packetAt(DWELL_MS + TRAVEL_MS / 2, links)

    expect(packet.node).toBeNull()
    expect(packet.x).toBeCloseTo(((first?.x1 ?? 0) + (first?.x2 ?? 0)) / 2)
  })

  it('waits on the next node once a link is done', () => {
    const packet = packetAt(DWELL_MS + TRAVEL_MS, links)

    expect(packet).toEqual({ x: second?.x1, y: second?.y1, visible: true, node: 1 })
  })

  it('waits on the last node at the end of the last link', () => {
    const packet = packetAt(links.length * (DWELL_MS + TRAVEL_MS), links)

    expect(packet).toEqual({ x: second?.x2, y: second?.y2, visible: true, node: links.length })
  })

  it('hides the packet while resting between trips', () => {
    const packet = packetAt(cycleDuration(links.length) - REST_MS / 2, links)

    expect(packet.visible).toBe(false)
  })

  it('repeats the trip forever', () => {
    const cycle = cycleDuration(links.length)

    expect(packetAt(cycle * 3 + 10, links)).toEqual(packetAt(10, links))
  })

  it('has no packet to show when there are no links', () => {
    expect(packetAt(0, []).visible).toBe(false)
  })
})

describe('easeInOutCubic', () => {
  it.each([
    [0, 0],
    [0.5, 0.5],
    [1, 1],
  ])('maps %s to %s', (input, output) => {
    expect(easeInOutCubic(input)).toBeCloseTo(output)
  })

  it('starts slower than linear', () => {
    expect(easeInOutCubic(0.2)).toBeLessThan(0.2)
  })
})
