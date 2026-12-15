import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { stepAnchor } from '../data/journey.ts'
import { SYSTEM_NODES } from '../data/system.ts'
import { SystemMap } from './SystemMap.tsx'

describe('SystemMap', () => {
  it('exposes the drawing as one named group with a text description of the path', () => {
    render(<SystemMap />)

    const map = screen.getByRole('group', { name: 'Path of one notification request' })
    expect(map).toHaveAccessibleDescription(/Client to API \(HTTP POST, sync\)/)
    expect(map).toHaveAccessibleDescription(/Worker to Provider \(send, sync\)/)
  })

  it('links every service to its step in the journey', () => {
    render(<SystemMap />)

    for (const node of SYSTEM_NODES) {
      const link = screen.getByRole('link', { name: `${node.label} ${node.tech}` })
      expect(link).toHaveAttribute('href', `#${stepAnchor(node.id)}`)
    }
  })

  it('highlights a service and the links that touch it on hover and on keyboard focus', async () => {
    const user = userEvent.setup()
    const { container } = render(<SystemMap />)
    const highlighted = () =>
      [...container.querySelectorAll('[data-highlight="true"]')].map(
        (element) => element.getAttribute('data-node') ?? element.getAttribute('data-link'),
      )

    expect(highlighted()).toEqual([])

    await user.hover(screen.getByRole('link', { name: 'Kafka notifications' }))
    expect(highlighted()).toEqual(['api-kafka', 'kafka-worker', 'kafka'])

    await user.unhover(screen.getByRole('link', { name: 'Kafka notifications' }))
    expect(highlighted()).toEqual([])

    await user.tab()
    expect(screen.getByRole('link', { name: 'Client web · mobile' })).toHaveFocus()
    expect(highlighted()).toEqual(['client-api', 'client'])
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
