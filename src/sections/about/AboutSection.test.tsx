import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { CAREER } from '../../data/career.ts'
import { WHOAMI } from '../../data/whoami.ts'
import { AboutSection } from './AboutSection.tsx'

describe('AboutSection', () => {
  it('renders the whole terminal session in the HTML, ready to read without script', () => {
    render(<AboutSection />)

    const terminal = screen.getByTestId('whoami')
    for (const entry of WHOAMI) {
      expect(within(terminal).getByText(entry.command, { selector: 'dt' })).toBeInTheDocument()
      expect(
        within(terminal).getByText(entry.output.join(' '), {
          selector: 'dd',
          normalizer: (text) => text,
        }),
      ).toBeInTheDocument()
    }
  })

  it('lists every career span, oldest first', () => {
    render(<AboutSection />)

    const spans = within(screen.getByRole('list', { name: 'Career, oldest first' })).getAllByRole(
      'button',
    )
    expect(spans).toHaveLength(CAREER.length)
    expect(spans[0]).toHaveTextContent('Ain Shams University')
  })

  it('opens the current job first and one span at a time after that', async () => {
    const user = userEvent.setup()
    render(<AboutSection />)
    const current = screen.getByRole('button', { name: /Miovision/ })
    const solera = screen.getByRole('button', { name: /Solera/ })

    expect(current).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('list', { name: 'Stack at Miovision' })).toBeInTheDocument()

    await user.click(solera)

    expect(solera).toHaveAttribute('aria-expanded', 'true')
    expect(current).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('list', { name: 'Stack at Solera' })).toBeVisible()
  })

  it('closes an open span when it is clicked again', async () => {
    const user = userEvent.setup()
    render(<AboutSection />)
    const current = screen.getByRole('button', { name: /Miovision/ })

    await user.click(current)

    expect(current).toHaveAttribute('aria-expanded', 'false')
  })
})
