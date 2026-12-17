/** How far, in degrees, the portrait may turn on either axis. */
export const MAX_TILT_DEG = 8

export interface Point {
  readonly x: number
  readonly y: number
}

export interface Box {
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
}

/** Rotation in degrees: `x` for rotateX (looking up or down), `y` for rotateY (left or right). */
export interface Tilt {
  readonly x: number
  readonly y: number
}

const FLAT: Tilt = { x: 0, y: 0 }

function clamp(value: number, limit: number): number {
  return Math.min(limit, Math.max(-limit, value))
}

/** Two decimals, and never -0, so the CSS value stays short and stable. */
function tidy(degrees: number): number {
  return Math.round(degrees * 100) / 100 + 0
}

/**
 * Turns a box to face a pointer: the further the pointer is from the box's centre,
 * the more it turns, up to `max` degrees once the pointer is a full box away.
 */
export function tiltToward(pointer: Point, box: Box, max: number = MAX_TILT_DEG): Tilt {
  if (box.width <= 0 || box.height <= 0) return FLAT

  const dx = (pointer.x - (box.left + box.width / 2)) / box.width
  const dy = (pointer.y - (box.top + box.height / 2)) / box.height

  return { x: tidy(clamp(-dy, 1) * max), y: tidy(clamp(dx, 1) * max) }
}
