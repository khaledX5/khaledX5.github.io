import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PROFILE } from '../../data/profile.ts'
import { ContactSection } from './ContactSection.tsx'

function stubClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ContactSection', () => {
  it('waves hello beside the details, loading the picture only when it is near', () => {
    render(<ContactSection />)

    const portrait = screen.getByRole('img', {
      name: `${PROFILE.name} as a 3D character, waving hello`,
    })
    expect(portrait).toHaveAttribute('loading', 'lazy')
  })

  it('shows the email as a mailto link', () => {
    render(<ContactSection />)

    expect(screen.getByRole('link', { name: PROFILE.email })).toHaveAttribute(
      'href',
      `mailto:${PROFILE.email}`,
    )
  })

  it('shows the phone number as a tel link and a call button', () => {
    render(<ContactSection />)

    expect(screen.getByRole('link', { name: PROFILE.phone.display })).toHaveAttribute(
      'href',
      `tel:${PROFILE.phone.tel}`,
    )
    expect(screen.getByRole('link', { name: 'Call me' })).toHaveAttribute(
      'href',
      `tel:${PROFILE.phone.tel}`,
    )
  })

  it('copies the phone number as it is shown', async () => {
    const user = userEvent.setup()
    render(<ContactSection />)
    const writeText = vi.fn(() => Promise.resolve())
    stubClipboard(writeText)

    await user.click(screen.getByRole('button', { name: 'Copy phone number' }))

    expect(writeText).toHaveBeenCalledWith(PROFILE.phone.display)
  })

  it('links every profile in a new tab without the opener', () => {
    render(<ContactSection />)

    for (const profile of PROFILE.links) {
      const link = screen.getByRole('link', { name: new RegExp(`^${profile.label}`) })
      expect(link).toHaveAttribute('href', profile.href)
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
  })

  it('copies the email and confirms it', async () => {
    const user = userEvent.setup()
    render(<ContactSection />)
    const writeText = vi.fn(() => Promise.resolve())
    stubClipboard(writeText)

    await user.click(screen.getByRole('button', { name: 'Copy email' }))

    expect(writeText).toHaveBeenCalledWith(PROFILE.email)
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument()
  })

  it('says so when the clipboard is blocked', async () => {
    const user = userEvent.setup()
    render(<ContactSection />)
    stubClipboard(() => Promise.reject(new Error('blocked')))

    await user.click(screen.getByRole('button', { name: 'Copy email' }))

    expect(screen.getByRole('button', { name: /Copy failed/ })).toBeInTheDocument()
  })
})
