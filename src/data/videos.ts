/**
 * Codenta shorts picked by views and likes, mostly filmed on camera.
 * View counts change every day, so the site never shows them.
 */

export interface Video {
  /** YouTube video id. */
  readonly id: string
  /** English version of the title; the videos themselves are in Egyptian Arabic. */
  readonly title: string
  readonly topic: string
  readonly onCamera: boolean
}

export const CHANNEL_URL = 'https://www.youtube.com/@codentaforlearn'

export const VIDEOS: readonly Video[] = [
  {
    id: 'NfXbCugLm0Q',
    title: 'Run TypeScript in three steps',
    topic: 'TypeScript',
    onCamera: true,
  },
  {
    id: 'j0uN0x5X6Uw',
    title: 'The Observer pattern, from real life',
    topic: 'Design patterns',
    onCamera: false,
  },
  {
    id: 'xfo30aGR5Cg',
    title: 'I thought my code was clean, until an AI reviewed it',
    topic: 'Code review',
    onCamera: false,
  },
  {
    id: 'cyW1cgf6xI8',
    title: 'Code faster with an AI assistant',
    topic: 'AI coding',
    onCamera: true,
  },
  {
    id: 'MUw_0VXaTog',
    title: 'Why AI gives you generic answers',
    topic: 'Prompting',
    onCamera: true,
  },
  {
    id: 'BCq9F6xtfK8',
    title: 'Being a junior engineer in the AI era',
    topic: 'Career',
    onCamera: true,
  },
]

/** Poster frame served from this site, so no request reaches YouTube until a visitor presses play. */
export function posterPath(video: Video): string {
  return `/videos/${video.id}.webp`
}

/** Privacy-enhanced player: YouTube sets no cookies until the video plays. */
export function embedUrl(video: Video): string {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}?autoplay=1&rel=0`
}
