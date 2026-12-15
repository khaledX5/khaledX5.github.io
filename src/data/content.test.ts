import { describe, expect, it } from 'vitest'
import { PROFILE } from './profile.ts'
import { PROJECTS } from './projects.ts'
import { embedUrl, posterPath, VIDEOS } from './videos.ts'

const isHttps = (href: string) => new URL(href).protocol === 'https:'

describe('projects', () => {
  it('gives every project a unique id', () => {
    const ids = PROJECTS.map((project) => project.id)

    expect(new Set(ids).size).toBe(ids.length)
  })

  it('backs every project with at least one public https link', () => {
    for (const project of PROJECTS) {
      expect(project.links.length).toBeGreaterThan(0)
      expect(project.links.every((link) => isHttps(link.href))).toBe(true)
    }
  })

  it('explains each project with a problem and concrete highlights', () => {
    for (const project of PROJECTS) {
      expect(project.problem.length).toBeGreaterThan(40)
      expect(project.highlights.length).toBeGreaterThanOrEqual(3)
    }
  })
})

describe('videos', () => {
  it('lists six unique YouTube ids', () => {
    const ids = VIDEOS.map((video) => video.id)

    expect(ids).toHaveLength(6)
    expect(new Set(ids).size).toBe(6)
    expect(ids.every((id) => /^[\w-]{11}$/.test(id))).toBe(true)
  })

  it('features mostly videos filmed on camera', () => {
    const onCamera = VIDEOS.filter((video) => video.onCamera).length

    expect(onCamera).toBeGreaterThan(VIDEOS.length / 2)
  })

  it('loads posters locally and plays through the privacy-enhanced player', () => {
    const [first] = VIDEOS
    if (first === undefined) throw new Error('no videos')

    expect(posterPath(first)).toBe(`/videos/${first.id}.webp`)
    expect(new URL(embedUrl(first)).hostname).toBe('www.youtube-nocookie.com')
  })
})

describe('profile', () => {
  it('links only to https profiles', () => {
    expect(PROFILE.links.every((link) => isHttps(link.href))).toBe(true)
  })
})
