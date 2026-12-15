import type { Segment } from './layout.ts'

/** Time the packet waits on a node, as if the service were handling it. */
export const DWELL_MS = 420
/** Time the packet spends travelling one link. */
export const TRAVEL_MS = 900
/** Pause with no packet on the map before the next request starts. */
export const REST_MS = 1200

export interface PacketState {
  readonly x: number
  readonly y: number
  readonly visible: boolean
  /** Index of the node the packet is sitting on, or null while it travels. */
  readonly node: number | null
}

/** Length of one full trip, from the first node to the rest after the last. */
export function cycleDuration(linkCount: number): number {
  return linkCount * (DWELL_MS + TRAVEL_MS) + DWELL_MS + REST_MS
}

/** Smooth start and stop, like a request leaving and reaching a service. */
export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

/**
 * Where the packet is after `elapsed` ms. The trip repeats forever: wait on
 * node 0, travel link 0, wait on node 1, ... wait on the last node, rest.
 */
export function packetAt(elapsed: number, links: readonly Segment[]): PacketState {
  const first = links[0]
  const last = links.at(-1)
  if (first === undefined || last === undefined) {
    return { x: 0, y: 0, visible: false, node: null }
  }

  const cycle = cycleDuration(links.length)
  let time = ((elapsed % cycle) + cycle) % cycle

  for (const [index, link] of links.entries()) {
    if (time < DWELL_MS) return { x: link.x1, y: link.y1, visible: true, node: index }
    time -= DWELL_MS

    if (time < TRAVEL_MS) {
      const progress = easeInOutCubic(time / TRAVEL_MS)
      return {
        x: link.x1 + (link.x2 - link.x1) * progress,
        y: link.y1 + (link.y2 - link.y1) * progress,
        visible: true,
        node: null,
      }
    }
    time -= TRAVEL_MS
  }

  if (time < DWELL_MS) return { x: last.x2, y: last.y2, visible: true, node: links.length }
  return { x: last.x2, y: last.y2, visible: false, node: null }
}
