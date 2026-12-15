import { useRef, useState } from 'react'
import { FAILURE_PATH, firstStepAt, HAPPY_PATH, statusAt, stepAnchor } from '../../data/journey.ts'
import { SYSTEM_NODES } from '../../data/system.ts'
import { useActiveStep } from '../../motion/useActiveStep.ts'
import { Container } from '../../ui/Container.tsx'
import { ZapIcon } from '../../ui/icons.tsx'
import { TracePanel } from './TracePanel.tsx'

const labelOf = (id: string) => SYSTEM_NODES.find((node) => node.id === id)?.label ?? id

export function JourneySection() {
  const [providerDown, setProviderDown] = useState(false)
  const steps = providerDown ? FAILURE_PATH : HAPPY_PATH
  const listRef = useRef<HTMLOListElement>(null)
  // The failure path is longer, so keep the index inside whichever path is showing.
  const active = Math.min(useActiveStep(listRef, steps.length), steps.length - 1)

  return (
    <section id="journey" aria-labelledby="journey-heading" className="scroll-mt-20 py-16 md:py-24">
      <Container className="flex flex-col gap-12">
        <header data-reveal className="flex max-w-160 flex-col gap-3">
          <p className="font-mono text-label tracking-label text-accent-hi">/journey</p>
          <h2 id="journey-heading" className="text-h2 font-semibold tracking-tight">
            The life of one notification.
          </h2>
          <p className="text-body text-text-muted">
            Scroll to follow it through the notification platform, and see what the code does when a
            client retries or a service crashes halfway.
          </p>
          <button
            type="button"
            aria-pressed={providerDown}
            onClick={() => {
              setProviderDown((down) => !down)
            }}
            className="mt-3 inline-flex min-h-12 w-fit items-center gap-3 rounded-button border border-line-strong px-5 font-medium text-text transition-colors duration-200 hover:border-fail hover:bg-panel hover:text-fail aria-pressed:border-fail aria-pressed:bg-fail aria-pressed:text-surface aria-pressed:hover:bg-transparent aria-pressed:hover:text-fail"
          >
            <ZapIcon />
            Simulate a provider outage
          </button>
          <p aria-live="polite" className="font-mono text-label tracking-label text-text-muted">
            {providerDown
              ? 'Showing the failure path: retries, then the dead-letter topic.'
              : 'Showing the happy path.'}
          </p>
        </header>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] lg:gap-16">
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <TracePanel steps={steps} active={active} status={statusAt(steps, active)} />
            </div>
          </div>

          <ol ref={listRef} className="flex flex-col gap-4 lg:gap-0">
            {steps.map((step, index) => (
              <li
                key={step.id}
                id={firstStepAt(steps, step.at) === index ? stepAnchor(step.at) : undefined}
                data-step={index}
                data-active={index === active}
                data-failure={step.failure === true}
                className="group scroll-mt-24 lg:flex lg:min-h-[55vh] lg:scroll-mt-[10vh] lg:items-center"
              >
                <article
                  aria-labelledby={`step-${step.id}`}
                  className="flex w-full flex-col gap-3 rounded-panel border border-line bg-surface p-6 transition-colors duration-300 group-data-[failure=true]:border-fail/40 lg:group-data-[active=true]:border-accent-hi lg:group-data-[active=true]:bg-panel lg:group-data-[failure=true]:group-data-[active=true]:border-fail"
                >
                  <p className="flex items-center gap-3 font-mono text-label tracking-label">
                    <span className="text-signal">{String(index + 1).padStart(2, '0')}</span>
                    <span className="text-text-muted">at {labelOf(step.at)}</span>
                  </p>
                  <h3 id={`step-${step.id}`} className="text-h4 font-semibold">
                    {step.title}
                  </h3>
                  <p className="text-body text-text-muted">{step.body}</p>
                  <code className="rounded-chip bg-bg px-3 py-2 font-mono text-label break-words text-text lg:sr-only">
                    $ {step.log}
                  </code>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  )
}
