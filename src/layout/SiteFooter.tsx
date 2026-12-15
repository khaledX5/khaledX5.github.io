import { PROFILE } from '../data/profile.ts'
import { Container } from '../ui/Container.tsx'

export function SiteFooter() {
  return (
    <footer className="border-t border-line py-8">
      <Container className="flex flex-col gap-2 font-mono text-label tracking-label text-text-muted sm:flex-row sm:items-center sm:justify-between">
        {/* The page is prerendered at build time; the year may turn before the next build. */}
        <p suppressHydrationWarning>
          © {new Date().getFullYear()} {PROFILE.name} · {PROFILE.location}
        </p>
        <p className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2 rounded-full bg-ok" />
          built with React, TypeScript and a lot of Kafka diagrams
        </p>
      </Container>
    </footer>
  )
}
