import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { VIDEOS } from '../../data/videos.ts'
import { VideosSection } from './VideosSection.tsx'

const [first] = VIDEOS
if (first === undefined) throw new Error('VIDEOS is empty')

describe('VideosSection', () => {
  it('shows a poster and a play button for every video, with no player loaded', () => {
    const { container } = render(<VideosSection />)

    expect(screen.getAllByRole('button', { name: /^Play video:/ })).toHaveLength(VIDEOS.length)
    expect(container.querySelectorAll('img[loading="lazy"]')).toHaveLength(VIDEOS.length)
    expect(container.querySelector('iframe')).toBeNull()
  })

  it('loads the privacy-enhanced player only for the video that was played', async () => {
    const user = userEvent.setup()
    const { container } = render(<VideosSection />)

    await user.click(screen.getByRole('button', { name: `Play video: ${first.title}` }))

    const frames = container.querySelectorAll('iframe')
    expect(frames).toHaveLength(1)
    expect(frames[0]).toHaveAttribute('title', first.title)
    expect(frames[0]?.getAttribute('src')).toContain('youtube-nocookie.com/embed/')
  })

  it('moves keyboard focus to the player that replaced the play button', async () => {
    const user = userEvent.setup()
    const { container } = render(<VideosSection />)

    screen.getByRole('button', { name: `Play video: ${first.title}` }).focus()
    await user.keyboard('{Enter}')

    expect(container.querySelector('iframe')).toHaveFocus()
  })

  it('links to the channel in a new tab', () => {
    render(<VideosSection />)

    const link = screen.getByRole('link', { name: /Visit the channel/ })
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })
})
