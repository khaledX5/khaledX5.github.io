import { CHANNEL_URL, VIDEOS } from '../../data/videos.ts'
import { ButtonLink } from '../../ui/ButtonLink.tsx'
import { Container } from '../../ui/Container.tsx'
import { ArrowUpRightIcon } from '../../ui/icons.tsx'
import { VideoCard } from './VideoCard.tsx'

export function VideosSection() {
  return (
    <section id="videos" aria-labelledby="videos-heading" className="scroll-mt-20 py-16 md:py-24">
      <Container className="flex flex-col gap-12">
        <header
          data-reveal
          className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
        >
          <div className="flex max-w-160 flex-col gap-3">
            <p className="font-mono text-label tracking-label text-accent-hi">/videos</p>
            <h2 id="videos-heading" className="text-h2 font-semibold tracking-tight">
              I teach what I learn.
            </h2>
            <p className="text-body text-text-muted">
              Codenta is my YouTube channel: short videos in Egyptian Arabic about TypeScript,
              design patterns and coding with AI tools.
            </p>
          </div>
          <ButtonLink
            href={CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            icon={<ArrowUpRightIcon />}
            className="w-fit shrink-0"
          >
            Visit the channel
            <span className="sr-only"> (opens in a new tab)</span>
          </ButtonLink>
        </header>

        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-6">
          {VIDEOS.map((video) => (
            <li key={video.id} data-reveal>
              <VideoCard video={video} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
