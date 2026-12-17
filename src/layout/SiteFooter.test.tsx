import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PROFILE } from '../data/profile.ts'
import { SiteFooter } from './SiteFooter.tsx'

describe('SiteFooter', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('credits the owner with the current year and the city', () => {
    vi.useFakeTimers({ now: new Date('2031-03-01T12:00:00Z') })
    render(<SiteFooter />)

    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      `© 2031 ${PROFILE.name} · ${PROFILE.location}`,
    )
  })

  it('says what the site is built with', () => {
    render(<SiteFooter />)

    expect(screen.getByRole('contentinfo')).toHaveTextContent('built with React, TypeScript')
  })
})
