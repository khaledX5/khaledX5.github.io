import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { App } from './App.tsx'

describe('App', () => {
  it('renders a single main landmark with the page heading', () => {
    render(<App />)

    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Every request, traced.')
  })

  it('introduces who the site belongs to', () => {
    render(<App />)

    expect(screen.getByText(/Khaled Karam, senior backend engineer/)).toBeInTheDocument()
  })
})
