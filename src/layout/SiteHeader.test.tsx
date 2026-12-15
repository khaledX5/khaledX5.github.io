import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { NAV_ITEMS } from '../data/navigation.ts'
import { SiteHeader } from './SiteHeader.tsx'

describe('SiteHeader', () => {
  it('links every section in page order inside a labelled nav', () => {
    render(<SiteHeader />)

    const nav = screen.getByRole('navigation', { name: 'Sections' })
    const links = within(nav).getAllByRole('link')

    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      NAV_ITEMS.map((item) => `#${item.id}`),
    )
  })

  it('uses the visible label as the accessible name of each link', () => {
    render(<SiteHeader />)

    for (const item of NAV_ITEMS) {
      expect(screen.getByRole('link', { name: item.label })).toBeInTheDocument()
    }
  })

  it('brings visitors home from the wordmark', () => {
    render(<SiteHeader />)

    expect(screen.getByRole('link', { name: 'khaled-karam' })).toHaveAttribute('href', '#main')
  })
})
