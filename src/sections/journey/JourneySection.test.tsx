import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { HAPPY_PATH, statusAt } from '../../data/journey.ts'
import { JourneySection } from './JourneySection.tsx'

describe('statusAt', () => {
  it('has no status before the API stores the notification', () => {
    expect(statusAt(HAPPY_PATH, 0)).toBeNull()
  })

  it('keeps the last status a step set', () => {
    expect(statusAt(HAPPY_PATH, 1)).toBe('QUEUED')
    expect(statusAt(HAPPY_PATH, 4)).toBe('QUEUED')
    expect(statusAt(HAPPY_PATH, HAPPY_PATH.length - 1)).toBe('DELIVERED')
  })
})

describe('JourneySection', () => {
  it('tells every step as a titled article in order', () => {
    render(<JourneySection />)

    const list = screen.getByRole('list')
    const titles = within(list)
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent)
    expect(titles).toEqual(HAPPY_PATH.map((step) => step.title))
  })

  it('keeps each log line readable without the side panel', () => {
    render(<JourneySection />)

    for (const step of HAPPY_PATH) {
      expect(screen.getByText(`$ ${step.log.replace(/\s+/g, ' ')}`)).toBeInTheDocument()
    }
  })

  it('starts on the first step, with the trace panel hidden from assistive tech', () => {
    render(<JourneySection />)

    expect(document.querySelector('[data-step="0"]')).toHaveAttribute('data-active', 'true')
    expect(screen.getByTestId('trace-panel')).toHaveAttribute('aria-hidden', 'true')
  })
})
