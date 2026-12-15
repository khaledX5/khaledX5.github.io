import { PROFILE } from '../data/profile.ts'
import { ButtonLink } from '../ui/ButtonLink.tsx'
import { Container } from '../ui/Container.tsx'
import { ArrowDownIcon, DownloadIcon } from '../ui/icons.tsx'

export function Hero() {
  return (
    <section aria-labelledby="hero-heading">
      <Container className="flex min-h-[calc(100dvh-4rem)] flex-col justify-center gap-8 py-16">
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
          build event-driven services with Java, Spring Boot and Kafka, and I teach what I learn on
          my YouTube channel, Codenta.
        </p>

        <div className="flex flex-wrap gap-3">
          <ButtonLink href="#system" icon={<ArrowDownIcon />}>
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
      </Container>
    </section>
  )
}
