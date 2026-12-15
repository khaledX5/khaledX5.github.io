import { NAV_ITEMS } from '../data/navigation.ts'
import { Container } from '../ui/Container.tsx'

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <Container className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
        <a
          href="#main"
          className="group flex items-center gap-2 rounded-chip font-mono text-small text-text"
        >
          <span aria-hidden="true" className="text-accent-hi">
            ~/
          </span>
          khaled-karam
          <span
            aria-hidden="true"
            className="inline-block h-4 w-2 animate-pulse bg-signal group-hover:bg-accent-hi"
          />
        </a>

        <nav aria-label="Sections" className="-mx-1.5 w-[calc(100%+0.75rem)] sm:mx-0 sm:w-auto">
          <ul className="flex items-center justify-between font-mono text-label sm:gap-1 sm:text-small">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="block rounded-chip px-1.5 py-2 whitespace-nowrap sm:px-2 text-text-muted transition-colors duration-200 hover:bg-panel hover:text-text"
                >
                  <span aria-hidden="true" className="hidden text-line-strong sm:inline">
                    /
                  </span>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <p className="hidden items-center gap-2 font-mono text-label tracking-label text-text-muted lg:flex">
          <span aria-hidden="true" className="size-2 rounded-full bg-ok" />
          all systems normal
        </p>
      </Container>
      <span aria-hidden="true" data-testid="trace-bar" className="trace-bar" />
    </header>
  )
}
