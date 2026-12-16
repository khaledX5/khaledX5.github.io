import { describe, expect, it } from 'vitest'
import {
  CAREER,
  CAREER_AS_OF,
  formatDuration,
  formatPeriod,
  monthIndex,
  spanBox,
  traceRange,
  yearTicks,
  type CareerSpan,
} from './career.ts'

const span = (overrides: Partial<CareerSpan>): CareerSpan => ({
  id: 'test',
  kind: 'work',
  role: 'Engineer',
  org: 'Org',
  where: 'Cairo',
  start: { year: 2020, month: 1 },
  end: { year: 2020, month: 12 },
  summary: 'Built things.',
  stack: [],
  ...overrides,
})

describe('career data', () => {
  it('gives every span a unique id', () => {
    const ids = CAREER.map((item) => item.id)

    expect(new Set(ids).size).toBe(ids.length)
  })

  it('lists the spans in start order, like a trace', () => {
    const starts = CAREER.map((item) => monthIndex(item.start))

    expect(starts).toEqual([...starts].sort((a, b) => a - b))
  })

  it('never ends a span before it starts, or after the trace was captured', () => {
    for (const item of CAREER) {
      const end = item.end ?? CAREER_AS_OF
      expect(monthIndex(end, 'end')).toBeGreaterThanOrEqual(monthIndex(item.start))
      expect(monthIndex(end, 'end')).toBeLessThanOrEqual(monthIndex(CAREER_AS_OF, 'end'))
    }
  })

  it('keeps exactly one job running: the current one', () => {
    const running = CAREER.filter((item) => item.kind === 'work' && item.end === null)

    expect(running.map((item) => item.org)).toEqual(['Miovision'])
  })
})

describe('spanBox', () => {
  const range = {
    from: monthIndex({ year: 2020, month: 1 }),
    to: monthIndex({ year: 2023, month: 12 }),
  }

  it('places a span by its months on the trace', () => {
    const box = spanBox(
      span({ start: { year: 2021, month: 1 }, end: { year: 2021, month: 12 } }),
      range,
    )

    expect(box.offset).toBe(25)
    expect(box.width).toBe(25)
  })

  it('runs an open span to the end of the trace', () => {
    const box = spanBox(span({ start: { year: 2022, month: 1 }, end: null }), range)

    expect(box.offset + box.width).toBe(100)
  })

  it('draws a year-only span from January to December', () => {
    const box = spanBox(span({ start: { year: 2020 }, end: { year: 2020 } }), range)

    expect(box.offset).toBe(0)
    expect(box.width).toBe(25)
  })
})

describe('traceRange', () => {
  it('starts at the earliest span and ends with the month it was captured', () => {
    const range = traceRange(
      [span({ start: { year: 2019, month: 3 } }), span({ start: { year: 2017 } })],
      { year: 2020, month: 6 },
    )

    expect(range).toEqual({
      from: monthIndex({ year: 2017, month: 1 }),
      to: monthIndex({ year: 2020, month: 6 }),
    })
  })

  it('refuses an empty trace', () => {
    expect(() => traceRange([], CAREER_AS_OF)).toThrow('at least one span')
  })
})

describe('formatting', () => {
  it('writes periods the way the CV does', () => {
    expect(
      formatPeriod(span({ start: { year: 2016, month: 11 }, end: { year: 2018, month: 1 } })),
    ).toBe('Nov 2016 – Jan 2018')
    expect(formatPeriod(span({ start: { year: 2011 }, end: { year: 2015 } }))).toBe('2011 – 2015')
    expect(formatPeriod(span({ start: { year: 2023, month: 10 }, end: null }))).toBe(
      'Oct 2023 – now',
    )
  })

  it('writes durations like a trace view', () => {
    const asOf = { year: 2026, month: 12 }

    expect(
      formatDuration(
        span({ start: { year: 2016, month: 11 }, end: { year: 2018, month: 1 } }),
        asOf,
      ),
    ).toBe('1y 2m')
    expect(formatDuration(span({ start: { year: 2023, month: 10 }, end: null }), asOf)).toBe(
      '3y 2m',
    )
    expect(
      formatDuration(
        span({ start: { year: 2020, month: 1 }, end: { year: 2020, month: 9 } }),
        asOf,
      ),
    ).toBe('8m')
    expect(formatDuration(span({ start: { year: 2011 }, end: { year: 2015 } }), asOf)).toBe('4y')
  })
})

describe('yearTicks', () => {
  it('labels every step-th year from the start of the trace', () => {
    const range = { from: monthIndex({ year: 2011 }), to: monthIndex({ year: 2026, month: 12 }) }

    expect(yearTicks(range, 3)).toEqual([2011, 2014, 2017, 2020, 2023, 2026])
  })
})
