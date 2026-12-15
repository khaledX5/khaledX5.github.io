import type { JourneyStep, NotificationStatus } from '../../data/journey.ts'
import { SYSTEM_NODES } from '../../data/system.ts'

interface TracePanelProps {
  readonly steps: readonly JourneyStep[]
  readonly active: number
  readonly status: NotificationStatus | null
}

const STATUS_STYLE: Record<NotificationStatus, string> = {
  QUEUED: 'border-signal/40 text-signal',
  DELIVERED: 'border-ok/40 text-ok',
  FAILED: 'border-fail/40 text-fail',
}

/**
 * The sticky "debugger" beside the story: where the request is, its status and
 * the log so far. It repeats what the steps say, so it is hidden from assistive tech.
 */
export function TracePanel({ steps, active, status }: TracePanelProps) {
  const current = steps[active]

  return (
    <div
      aria-hidden="true"
      data-testid="trace-panel"
      className="flex flex-col gap-6 rounded-panel border border-line bg-surface p-6"
    >
      <div className="flex items-center justify-between gap-4 font-mono text-label tracking-label">
        <span className="text-text-muted">trace 7f3a91c2</span>
        <span
          data-status={status ?? 'none'}
          className={`rounded-chip border px-2 py-1 ${status === null ? 'border-line text-text-muted' : STATUS_STYLE[status]}`}
        >
          {status ?? 'NO STATUS'}
        </span>
      </div>

      <ol className="relative flex flex-col gap-3">
        <span className="absolute top-2 bottom-2 left-[5px] w-px bg-line" />
        {SYSTEM_NODES.map((node) => {
          const here = current?.at === node.id
          return (
            <li key={node.id} data-here={here} className="relative flex items-center gap-4">
              <span
                className={`relative size-[11px] rounded-full border transition-colors duration-200 ${here ? 'border-signal bg-signal shadow-packet' : 'border-line-strong bg-bg'}`}
              />
              <span className={`text-small font-medium ${here ? 'text-text' : 'text-text-muted'}`}>
                {node.label}
              </span>
              <span className="font-mono text-label text-text-muted">{node.tech}</span>
            </li>
          )
        })}
      </ol>

      <div className="min-h-44 rounded-node border border-line bg-bg p-4 font-mono text-label leading-relaxed">
        {steps.slice(0, active + 1).map((step, index) => (
          <p
            key={step.id}
            className={`break-words ${index === active ? 'text-text' : 'text-text-muted'}`}
          >
            <span className="text-accent-hi">$ </span>
            {step.log}
          </p>
        ))}
      </div>
    </div>
  )
}
