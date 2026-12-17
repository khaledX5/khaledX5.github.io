import { describe, expect, it } from 'vitest'
import { MAX_TILT_DEG, tiltToward } from './tilt.ts'

const BOX = { left: 100, top: 100, width: 200, height: 400 }

describe('tiltToward', () => {
  it('stays flat when the pointer is at the centre', () => {
    expect(tiltToward({ x: 200, y: 300 }, BOX)).toEqual({ x: 0, y: 0 })
  })

  it('turns to the right when the pointer is on the right', () => {
    const tilt = tiltToward({ x: 300, y: 300 }, BOX)

    expect(tilt.y).toBeGreaterThan(0)
    expect(tilt.x).toBe(0)
  })

  it('looks up when the pointer is above', () => {
    const tilt = tiltToward({ x: 200, y: 100 }, BOX)

    expect(tilt.x).toBeGreaterThan(0)
    expect(tilt.y).toBe(0)
  })

  it('never turns further than the limit, however far the pointer goes', () => {
    const tilt = tiltToward({ x: -5000, y: 9000 }, BOX)

    expect(tilt).toEqual({ x: -MAX_TILT_DEG, y: -MAX_TILT_DEG })
  })

  it('stays flat for a box with no size', () => {
    expect(tiltToward({ x: 50, y: 50 }, { left: 0, top: 0, width: 0, height: 0 })).toEqual({
      x: 0,
      y: 0,
    })
  })
})
