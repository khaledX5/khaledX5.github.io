import { Container } from '../../ui/Container.tsx'
import { CareerTrace } from './CareerTrace.tsx'
import { WhoamiTerminal } from './WhoamiTerminal.tsx'

export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-heading" className="scroll-mt-20 py-16 md:py-24">
      <Container className="flex flex-col gap-10">
        <div data-reveal className="flex max-w-160 flex-col gap-3">
          <p className="font-mono text-label tracking-label text-accent-hi">/about</p>
          <h2 id="about-heading" className="text-h2 font-semibold tracking-tight">
            The engineer behind the trace.
          </h2>
          <p className="text-body text-text-muted">
            Ten years of backend work, from PHP agencies to Kafka microservices, plus a YouTube
            channel on the side. Open a span to see what I did there.
          </p>
        </div>

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="xl:sticky xl:top-24">
            <WhoamiTerminal />
          </div>
          <CareerTrace />
        </div>
      </Container>
    </section>
  )
}
