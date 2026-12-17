import { PROFILE } from '../data/profile.ts'
import { ButtonLink } from '../ui/ButtonLink.tsx'
import { Container } from '../ui/Container.tsx'
import { ArrowDownIcon, DownloadIcon } from '../ui/icons.tsx'
import { HeroPortrait } from './HeroPortrait.tsx'

export function Hero() {
  return (
    <section aria-labelledby="hero-heading">
      <Container className="grid min-h-[calc(88dvh-4rem)] items-center gap-12 py-16 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex flex-col gap-8">
          <p className="flex items-center gap-3 font-mono text-label tracking-label text-signal">
            <span aria-hidden="true" className="size-2 rounded-full bg-signal shadow-packet" />
            following one request
          </p>

          <h1 id="hero-heading" className="text-display font-semibold tracking-display">
            Every request, <br />
            traced.
          </h1>

          <p className="max-w-160 text-lead text-text-muted">
            I&apos;m <span className="text-text">{PROFILE.name}</span>, a senior backend engineer. I
            build event-driven services with Java, Spring Boot and Kafka, and I teach what I learn
            on my YouTube channel, Codenta.
          </p>

          <div className="flex flex-wrap gap-3">
            <ButtonLink href="#journey" icon={<ArrowDownIcon />}>
              Trace a request
            </ButtonLink>
            <ButtonLink
              href={PROFILE.cvPath}
              download
              variant="secondary"
              icon={<DownloadIcon />}
              type="application/pdf"
            >
              Download CV
            </ButtonLink>
          </div>

          <ul aria-label="Main stack" className="flex flex-wrap gap-2 font-mono text-label">
            {PROFILE.stack.map((item) => (
              <li
                key={item}
                className="rounded-chip border border-line px-2.5 py-1 tracking-label text-text-muted"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* On phones the portrait comes first, so the first screen shows a whole face. */}
        <HeroPortrait className="order-first lg:order-none" />
      </Container>
    </section>
  )
}
