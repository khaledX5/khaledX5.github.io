import { describe, expect, it } from 'vitest'
import { SYSTEM_NODES } from './system.ts'

describe('system data', () => {
  it('gives every node a unique id', () => {
    const ids = SYSTEM_NODES.map((node) => node.id)

    expect(new Set(ids).size).toBe(ids.length)
  })

  it('starts at the client and ends at the provider', () => {
    expect(SYSTEM_NODES.at(0)?.id).toBe('client')
    expect(SYSTEM_NODES.at(-1)?.id).toBe('provider')
  })
})
