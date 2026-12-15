import { describe, expect, it } from 'vitest'
import { FAILURE_PATH, firstStepAt, HAPPY_PATH, stepAnchor } from './journey.ts'
import { SYSTEM_NODES } from './system.ts'

describe('firstStepAt', () => {
  it('finds the first step the request spends at a service', () => {
    expect(firstStepAt(HAPPY_PATH, 'client')).toBe(0)
    expect(firstStepAt(HAPPY_PATH, 'api')).toBe(1)
    expect(firstStepAt(FAILURE_PATH, 'kafka')).toBe(2)
  })

  it('gives every service on the map a step in both paths, so every map link lands', () => {
    for (const path of [HAPPY_PATH, FAILURE_PATH]) {
      for (const node of SYSTEM_NODES) {
        expect(firstStepAt(path, node.id), `${node.id} has no step`).toBeGreaterThanOrEqual(0)
      }
    }
  })
})

describe('stepAnchor', () => {
  it('names one anchor per service', () => {
    const anchors = SYSTEM_NODES.map((node) => stepAnchor(node.id))

    expect(new Set(anchors).size).toBe(SYSTEM_NODES.length)
    expect(stepAnchor('kafka')).toBe('journey-at-kafka')
  })
})
