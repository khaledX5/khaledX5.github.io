import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { PROJECTS } from '../../data/projects.ts'
import { ProjectsSection } from './ProjectsSection.tsx'

const [first] = PROJECTS
if (first === undefined) throw new Error('PROJECTS is empty')

describe('ProjectsSection', () => {
  it('shows a card with a case study button for every project', () => {
    render(<ProjectsSection />)

    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(
      PROJECTS.map((project) => project.name),
    )
    expect(screen.getAllByRole('button', { name: /Open case study/ })).toHaveLength(PROJECTS.length)
  })

  it('opens the case study of the chosen project in a modal dialog', async () => {
    const user = userEvent.setup()
    render(<ProjectsSection />)

    await user.click(screen.getByRole('button', { name: `Open case study: ${first.name}` }))

    const dialog = screen.getByRole('dialog', { name: first.name })
    expect(within(dialog).getByText(first.problem)).toBeInTheDocument()
    expect(within(dialog).getAllByRole('listitem').length).toBeGreaterThan(0)
  })

  it('opens external links in a new tab without leaking the opener', async () => {
    const user = userEvent.setup()
    render(<ProjectsSection />)

    await user.click(screen.getByRole('button', { name: `Open case study: ${first.name}` }))

    const link = within(screen.getByRole('dialog')).getAllByRole('link')[0]
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('closes from the close button', async () => {
    const user = userEvent.setup()
    render(<ProjectsSection />)
    await user.click(screen.getByRole('button', { name: `Open case study: ${first.name}` }))

    await user.click(screen.getByRole('button', { name: 'Close case study' }))

    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
