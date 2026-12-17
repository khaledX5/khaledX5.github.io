import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PROFILE } from '../data/profile.ts'
import { Hero } from './Hero.tsx'

describe('Hero', () => {
  it('reads the headline as one sentence', () => {
    render(<Hero />)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Every request, traced.')
  })

  it('sends the first call to action to the request story', () => {
    render(<Hero />)

    expect(screen.getByRole('link', { name: 'Trace a request' })).toHaveAttribute(
      'href',
      '#journey',
    )
  })

  it('offers the CV as a PDF download', () => {
    render(<Hero />)

    const cv = screen.getByRole('link', { name: 'Download CV' })
    expect(cv).toHaveAttribute('href', PROFILE.cvPath)
    expect(cv).toHaveAttribute('download')
    expect(cv).toHaveAttribute('type', 'application/pdf')
  })

  it('shows the owner as a 3D portrait', () => {
    render(<Hero />)

    expect(
      screen.getByRole('img', { name: new RegExp(`^${PROFILE.name} as a 3D character`) }),
    ).toBeInTheDocument()
  })

  it('lists the main stack', () => {
    render(<Hero />)

    const stack = screen.getByRole('list', { name: 'Main stack' })
    expect(stack.children).toHaveLength(PROFILE.stack.length)
  })
})
