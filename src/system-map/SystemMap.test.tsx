import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SYSTEM_NODES } from '../data/system.ts'
import { SystemMap } from './SystemMap.tsx'

describe('SystemMap', () => {
  it('exposes the drawing as one image with a text description of the path', () => {
    render(<SystemMap />)

    const map = screen.getByRole('img', { name: /Path of one notification request/ })
    expect(map).toHaveAccessibleName(/Client to API \(HTTP POST, sync\)/)
    expect(map).toHaveAccessibleName(/Worker to MongoDB \(persist, sync\)/)
  })

  it('draws a box for every node and a line for every link', () => {
    const { container } = render(<SystemMap />)

    expect(container.querySelectorAll('[data-node]')).toHaveLength(SYSTEM_NODES.length)
    expect(container.querySelectorAll('[data-link] line')).toHaveLength(SYSTEM_NODES.length - 1)
  })

  it('dashes only the asynchronous links', () => {
    const { container } = render(<SystemMap />)
    const dashed = [...container.querySelectorAll('[data-link]')]
      .filter((link) => link.querySelector('line')?.hasAttribute('stroke-dasharray'))
      .map((link) => link.getAttribute('data-link'))

    expect(dashed).toEqual(['api-kafka', 'kafka-worker'])
  })

  it('points every arrow at a marker that exists in the same drawing', () => {
    const { container } = render(<SystemMap orientation="vertical" />)
    const marker = container.querySelector('marker')

    expect(marker?.id).toMatch(/^[\w-]+$/)
    for (const line of container.querySelectorAll('line')) {
      expect(line.getAttribute('marker-end')).toBe(`url(#${marker?.id ?? ''})`)
    }
  })
})
