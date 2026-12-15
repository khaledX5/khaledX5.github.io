import { SiteHeader } from './layout/SiteHeader.tsx'
import { SystemSection } from './sections/SystemSection.tsx'
import { Container } from './ui/Container.tsx'

export function App() {
  return (
    <>
      <a
        href="#main"
        className="sr-only rounded-button bg-accent px-4 py-3 font-medium text-surface focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        <Container className="flex min-h-[calc(100dvh-4rem)] flex-col justify-center gap-6">
          <p className="font-mono text-label tracking-label text-signal">following one request</p>
          <h1 className="text-display font-semibold tracking-display">Every request, traced.</h1>
          <p className="max-w-160 text-lead text-text-muted">
            Khaled Karam, senior backend engineer. Java, Spring Boot, Kafka and TypeScript.
          </p>
        </Container>
        <SystemSection />
      </main>
    </>
  )
}
