import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FAILURE_PATH, HAPPY_PATH, statusAt, stepAnchor } from '../../data/journey.ts'
import { SYSTEM_NODES } from '../../data/system.ts'
import { stubIntersectionObserver } from '../../test/browser-stubs.ts'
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

describe('JourneySection failure path', () => {
  it('switches to retries and the dead-letter topic when the provider is down', async () => {
    const user = userEvent.setup()
    render(<JourneySection />)
    const toggle = screen.getByRole('button', { name: 'Simulate a provider outage' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('heading', { name: 'Retry topics with a growing delay' })).toBeVisible()
    expect(
      screen.getByRole('heading', { name: 'The dead-letter topic keeps the evidence' }),
    ).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'The message goes out' })).toBeNull()
    expect(screen.getByText(/Showing the failure path/)).toBeInTheDocument()
  })

  it('shares the steps before the send and ends FAILED', () => {
    expect(FAILURE_PATH.slice(0, 4)).toEqual(HAPPY_PATH.slice(0, 4))
    expect(statusAt(FAILURE_PATH, FAILURE_PATH.length - 1)).toBe('FAILED')
    expect(FAILURE_PATH.slice(4).every((step) => step.failure === true)).toBe(true)
  })

  it('goes back to the happy path on a second press', async () => {
    const user = userEvent.setup()
    render(<JourneySection />)
    const toggle = screen.getByRole('button', { name: 'Simulate a provider outage' })

    await user.click(toggle)
    await user.click(toggle)

    expect(screen.getByRole('heading', { name: 'The message goes out' })).toBeVisible()
  })
})

describe('JourneySection anchors', () => {
  it('marks the first step at every service, in both paths, so the map can link to it', async () => {
    const user = userEvent.setup()
    const { container } = render(<JourneySection />)
    const anchoredSteps = () =>
      SYSTEM_NODES.map((node) =>
        container.querySelector(`#${stepAnchor(node.id)}`)?.getAttribute('data-step'),
      )

    expect(anchoredSteps()).toEqual(['0', '1', '2', '3', '4'])

    await user.click(screen.getByRole('button', { name: 'Simulate a provider outage' }))

    expect(anchoredSteps()).toEqual(['0', '1', '2', '3', '4'])
    expect(container.querySelector(`#${stepAnchor('provider')} h3`)).toHaveTextContent(
      'The provider is down',
    )
  })
})

describe('JourneySection while scrolling', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('lights up the step that crosses the middle of the screen', () => {
    const observers = stubIntersectionObserver()
    render(<JourneySection />)
    const [observer] = observers
    const steps = observer?.targets ?? []
    const [first, second, , fourth] = steps
    if (first === undefined || second === undefined || fourth === undefined)
      throw new Error('no steps')
    expect(steps).toHaveLength(HAPPY_PATH.length)

    act(() => {
      observer?.report([
        { isIntersecting: false, target: second },
        { isIntersecting: true, target: fourth },
      ])
    })

    expect(fourth).toHaveAttribute('data-active', 'true')
    expect(first).toHaveAttribute('data-active', 'false')
  })
})
