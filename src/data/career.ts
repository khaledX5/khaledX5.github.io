/**
 * The owner's path, drawn as a trace: one span per job, study or side project.
 * Every date comes from the CV (public/Khaled-Karam-CV.pdf).
 */

/** A month on the timeline. Without `month` the source only gives the year. */
export interface YearMonth {
  readonly year: number
  /** 1 to 12. */
  readonly month?: number
}

/** work: a full-time job. study: a degree or diploma. side: run next to the job. */
export type SpanKind = 'work' | 'study' | 'side'

export interface CareerSpan {
  readonly id: string
  readonly kind: SpanKind
  readonly role: string
  readonly org: string
  readonly where: string
  readonly start: YearMonth
  /** null while the span is still running. */
  readonly end: YearMonth | null
  readonly summary: string
  readonly stack: readonly string[]
}

/**
 * The month the trace was last brought up to date. Running spans end here, so the
 * drawing stays the same between visits; move it when the CV changes.
 */
export const CAREER_AS_OF: YearMonth = { year: 2026, month: 12 }

/** In start order, like the spans of a trace. */
export const CAREER: readonly CareerSpan[] = [
  {
    id: 'ain-shams',
    kind: 'study',
    role: 'BSc, Computer Science and Physics',
    org: 'Ain Shams University',
    where: 'Faculty of Science · Cairo',
    start: { year: 2011 },
    end: { year: 2015 },
    summary: 'Graduation project: a desktop application in C# and SQL Server.',
    stack: ['C#', 'SQL Server'],
  },
  {
    id: 'iti',
    kind: 'study',
    role: 'Professional diploma',
    org: 'ITI',
    where: 'Open Source Applications track · Smart Village',
    start: { year: 2015 },
    end: { year: 2016 },
    summary: 'Nine months of full-time training in building open source web applications.',
    stack: [],
  },
  {
    id: 'fekrety',
    kind: 'work',
    role: 'Full-stack developer',
    org: 'Fekrety Online',
    where: 'Web development agency · Cairo',
    start: { year: 2016, month: 11 },
    end: { year: 2018, month: 1 },
    summary:
      'Insurance-policy systems for Orient Insurance and Misr Insurance, a policy-calculation system for Willis Towers Watson, and a Stripe ticket-payment module.',
    stack: ['Laravel', 'PHP', 'MySQL', 'CakePHP', 'Stripe'],
  },
  {
    id: 'nozol',
    kind: 'work',
    role: 'Software engineer',
    org: 'Nozol',
    where: 'Real-estate CRM · Cairo',
    start: { year: 2018, month: 1 },
    end: { year: 2019, month: 7 },
    summary:
      'Part of the team that built a real-estate CRM on microservices: Node.js services talking over RPC, and a Django module for the dashboard and statistics.',
    stack: ['Node.js', 'Sails.js', 'MongoDB', 'RabbitMQ', 'Redis', 'Django', 'React'],
  },
  {
    id: 'solera',
    kind: 'work',
    role: 'Software engineer',
    org: 'Solera',
    where: 'Electromechanical and solar-energy contractor · Cairo',
    start: { year: 2019, month: 8 },
    end: { year: 2023, month: 10 },
    summary:
      'Node.js and PHP microservices behind REST APIs, IoT messaging over MQTT with Raspberry Pi devices, the central MongoDB design, and deployments to AWS.',
    stack: ['Node.js', 'Express', 'PHP', 'Python', 'MQTT', 'MongoDB', 'RabbitMQ', 'Redis', 'AWS'],
  },
  {
    id: 'codenta',
    kind: 'side',
    role: 'Creator and presenter',
    org: 'Codenta',
    where: 'YouTube channel · Arabic',
    start: { year: 2020, month: 4 },
    end: null,
    summary:
      'Short videos in Arabic on programming and AI-assisted coding, made with a video pipeline I built in Remotion, Python and Whisper.',
    stack: ['Remotion', 'TypeScript', 'Python', 'Whisper'],
  },
  {
    id: 'miovision',
    kind: 'work',
    role: 'Software engineer',
    org: 'Miovision',
    where: 'Canadian technology company · remote from Cairo',
    start: { year: 2023, month: 10 },
    end: null,
    summary:
      'Java and Spring Boot microservices on MongoDB, with Kafka between services and Redis for caching. I redesigned legacy services so they are easier to test and extend.',
    stack: ['Java', 'Spring Boot', 'TypeScript', 'MongoDB', 'Kafka', 'Redis', 'Docker', 'Datadog'],
  },
]

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

/** Months since year 0. A year-only start counts from January, a year-only end to December. */
export function monthIndex(date: YearMonth, edge: 'start' | 'end' = 'start'): number {
  const month = date.month ?? (edge === 'start' ? 1 : 12)
  return date.year * 12 + (month - 1)
}

/** First and last month the trace covers. */
export function traceRange(
  spans: readonly CareerSpan[],
  asOf: YearMonth,
): { readonly from: number; readonly to: number } {
  if (spans.length === 0) throw new Error('A trace needs at least one span')
  return {
    from: Math.min(...spans.map((span) => monthIndex(span.start))),
    to: monthIndex(asOf, 'end'),
  }
}

/** Where a span's bar sits on the timeline, as percentages of its width. */
export function spanBox(
  span: CareerSpan,
  range: { readonly from: number; readonly to: number },
): { readonly offset: number; readonly width: number } {
  const total = range.to - range.from + 1
  const start = monthIndex(span.start)
  const end = span.end === null ? range.to : monthIndex(span.end, 'end')
  return {
    offset: ((start - range.from) / total) * 100,
    width: ((end - start + 1) / total) * 100,
  }
}

function formatDate(date: YearMonth): string {
  const month = date.month === undefined ? undefined : MONTHS[date.month - 1]
  return month === undefined ? String(date.year) : `${month} ${String(date.year)}`
}

/** "Nov 2016 – Jan 2018", "2011 – 2015" or "Oct 2023 – now". */
export function formatPeriod(span: CareerSpan): string {
  return `${formatDate(span.start)} – ${span.end === null ? 'now' : formatDate(span.end)}`
}

/** How long a span ran, Jaeger style: "1y 2m", "4y", "8m". Running spans count to `asOf`. */
export function formatDuration(span: CareerSpan, asOf: YearMonth): string {
  const end = span.end ?? asOf
  if (span.start.month === undefined || end.month === undefined) {
    return `${String(end.year - span.start.year)}y`
  }
  const months = monthIndex(end) - monthIndex(span.start)
  const years = Math.floor(months / 12)
  const rest = months % 12
  const parts = [years > 0 ? `${String(years)}y` : '', rest > 0 ? `${String(rest)}m` : '']
  return parts.filter(Boolean).join(' ') || '0m'
}

/** January of every `step`-th year from the trace start, for the axis labels. */
export function yearTicks(
  range: { readonly from: number; readonly to: number },
  step: number,
): readonly number[] {
  const first = Math.floor(range.from / 12)
  const last = Math.floor(range.to / 12)
  const ticks: number[] = []
  for (let year = first; year <= last; year += step) ticks.push(year)
  return ticks
}
