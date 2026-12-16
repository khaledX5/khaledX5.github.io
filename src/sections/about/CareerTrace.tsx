import { useState } from 'react'
import {
  CAREER,
  CAREER_AS_OF,
  formatDuration,
  formatPeriod,
  spanBox,
  traceRange,
  yearTicks,
  type CareerSpan,
  type SpanKind,
} from '../../data/career.ts'

/** Years between axis labels. */
const TICK_STEP = 3

/** The span that opens with the page: the current job. */
const OPEN_FIRST = 'miovision'

/** Labels further right than this would run past the edge on a phone. */
const LAST_TICK_AT = 0.9

const RANGE = traceRange(CAREER, CAREER_AS_OF)
const FIRST_YEAR = Math.floor(RANGE.from / 12)

const fractionOf = (year: number): number => (year * 12 - RANGE.from) / (RANGE.to - RANGE.from + 1)

const TICKS = yearTicks(RANGE, TICK_STEP).filter((year) => fractionOf(year) <= LAST_TICK_AT)

const BAR_STYLE: Record<SpanKind, string> = {
  work: 'bg-accent',
  study: 'bg-line-strong',
  side: 'border border-accent-hi bg-accent/20',
}

const LEGEND: readonly { readonly kind: SpanKind; readonly label: string }[] = [
  { kind: 'work', label: 'job' },
  { kind: 'study', label: 'study' },
  { kind: 'side', label: 'side project' },
]

const tickLeft = (year: number): string => `${String(fractionOf(year) * 100)}%`

function SpanBar({ span }: { readonly span: CareerSpan }) {
  const box = spanBox(span, RANGE)
  return (
    <span aria-hidden="true" className="relative block h-2.5 w-full">
      <span
        data-span-bar
        className={`career-bar absolute inset-y-0 rounded-full ${BAR_STYLE[span.kind]}`}
        style={{ left: `${String(box.offset)}%`, width: `${String(box.width)}%` }}
      />
      {span.end === null && (
        <span
          data-running
          className="career-now absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal shadow-packet"
          style={{ left: `${String(box.offset + box.width)}%` }}
        />
      )}
    </span>
  )
}

function SpanRow({
  span,
  open,
  onToggle,
}: {
  readonly span: CareerSpan
  readonly open: boolean
  readonly onToggle: () => void
}) {
  const detailsId = `span-${span.id}`
  return (
    <li className="border-t border-line first:border-t-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={onToggle}
        className="group flex w-full flex-col gap-3 py-4 text-left transition-colors duration-200 hover:bg-panel/40 focus-visible:bg-panel/40"
      >
        <span className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-4">
          <span className="font-medium text-text transition-colors duration-200 group-hover:text-accent-hi">
            {span.role} <span className="font-normal text-text-muted">· {span.org}</span>
          </span>
          <span className="font-mono text-label text-text-muted">
            {formatPeriod(span)}{' '}
            <span className="text-text">{formatDuration(span, CAREER_AS_OF)}</span>
          </span>
        </span>
        <SpanBar span={span} />
      </button>
      <div id={detailsId} hidden={!open} className="relative flex flex-col gap-3 bg-surface pb-5">
        {/* Solid, so the year lines behind the trace stop at the details. */}
        <p className="font-mono text-label text-text-muted">{span.where}</p>
        <p className="max-w-160 text-small text-text-muted">{span.summary}</p>
        {span.stack.length > 0 && (
          <ul aria-label={`Stack at ${span.org}`} className="flex flex-wrap gap-2">
            {span.stack.map((tech) => (
              <li
                key={tech}
                className="rounded-chip border border-line-strong px-2 py-0.5 font-mono text-label text-text"
              >
                {tech}
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  )
}

/** The owner's path as a trace: one span per job, study or side project, on one time axis. */
export function CareerTrace() {
  const [openId, setOpenId] = useState<string | null>(OPEN_FIRST)

  return (
    <div
      data-testid="career-trace"
      className="rounded-panel border border-line bg-surface p-5 md:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-label">
        <p className="text-text">
          trace <span className="text-accent-hi">khaled-karam</span>
        </p>
        <p className="text-text-muted">
          {CAREER.length} spans · {FIRST_YEAR} → now
        </p>
      </div>

      <ul
        aria-label="Legend"
        className="mt-3 flex flex-wrap gap-x-5 gap-y-2 font-mono text-label text-text-muted"
      >
        {LEGEND.map((item) => (
          <li key={item.kind} className="flex items-center gap-2">
            <span aria-hidden="true" className={`h-2 w-5 rounded-full ${BAR_STYLE[item.kind]}`} />
            {item.label}
          </li>
        ))}
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2 rounded-full bg-signal shadow-packet" />
          still running
        </li>
      </ul>

      <div className="relative mt-5">
        {/* Year lines behind the spans, like the time axis of a trace view. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {TICKS.map((year) => (
            <span
              key={year}
              className="absolute top-0 bottom-0 border-l border-dashed border-line"
              style={{ left: tickLeft(year) }}
            />
          ))}
        </div>
        <div aria-hidden="true" className="relative h-5 font-mono text-label text-text-muted">
          {TICKS.map((year) => (
            <span key={year} className="absolute top-0 pl-1.5" style={{ left: tickLeft(year) }}>
              {year}
            </span>
          ))}
        </div>
        <ol aria-label="Career, oldest first" className="relative">
          {CAREER.map((span) => (
            <SpanRow
              key={span.id}
              span={span}
              open={openId === span.id}
              onToggle={() => {
                setOpenId((current) => (current === span.id ? null : span.id))
              }}
            />
          ))}
        </ol>
      </div>
    </div>
  )
}
