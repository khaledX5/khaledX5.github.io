import { SystemMap } from '../system-map/SystemMap.tsx'
import { Container } from '../ui/Container.tsx'

export function SystemSection() {
  return (
    <section id="system" aria-labelledby="system-heading" className="scroll-mt-20 py-16 md:py-24">
      <Container className="flex flex-col gap-10">
        <header data-reveal className="flex max-w-160 flex-col gap-3">
          <p className="font-mono text-label tracking-label text-accent-hi">/system</p>
          <h2 id="system-heading" className="text-h2 font-semibold tracking-tight">
            One request, five services.
          </h2>
          <p className="text-body text-text-muted">
            Every project on this site lives somewhere on this path. Follow one notification from
            the client to the provider that delivers it.
          </p>
        </header>

        <figure data-reveal className="rounded-panel border border-line bg-surface p-4 md:p-8">
          <div className="mx-auto max-w-80 md:max-w-96 xl:hidden">
            <SystemMap orientation="vertical" />
          </div>
          <div className="hidden xl:block">
            <SystemMap />
          </div>
          <figcaption className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-mono text-label tracking-label text-text-muted">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="h-px w-6 bg-line-strong" />
              sync call
            </span>
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="w-6 border-t border-dashed border-line-strong" />
              async event
            </span>
          </figcaption>
        </figure>
      </Container>
    </section>
  )
}
