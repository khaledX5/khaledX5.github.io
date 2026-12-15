import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { scrollToHash } from './scrollToHash.ts'

describe('scrollToHash', () => {
  const scrollIntoView = vi.fn()

  beforeEach(() => {
    scrollIntoView.mockClear()
    document.body.innerHTML = '<section id="projects"></section><section id="über"></section>'
    for (const section of document.querySelectorAll('section')) {
      section.scrollIntoView = scrollIntoView
    }
  })

  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('scrolls the section named by the hash into view at once', () => {
    expect(scrollToHash('#projects')).toBe(true)

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'instant', block: 'start' })
  })

  it('decodes percent-encoded ids', () => {
    expect(scrollToHash('#%C3%BCber')).toBe(true)
  })

  it('does nothing for an empty hash, an unknown id or a malformed one', () => {
    expect(scrollToHash('')).toBe(false)
    expect(scrollToHash('#')).toBe(false)
    expect(scrollToHash('#missing')).toBe(false)
    expect(scrollToHash('#%E0%A4%A')).toBe(false)

    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  it('treats the hash as an id, never as a selector', () => {
    expect(scrollToHash('#projects, body')).toBe(false)
  })
})
