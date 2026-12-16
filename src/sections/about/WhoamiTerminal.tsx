import { useEffect, useMemo, useRef, useState } from 'react'
import { WHOAMI } from '../../data/whoami.ts'
import { useReducedMotion } from '../../motion/useReducedMotion.ts'
import { typingFrames, visibleEntries, type VisibleEntry } from './typing.ts'

/** Typing starts once this much of the terminal is on screen. */
const START_THRESHOLD = 0.5

type Phase = 'waiting' | 'typing' | 'done'

function Cursor() {
  return (
    <span className="terminal-cursor ml-0.5 inline-block h-[1.1em] w-[0.6em] bg-signal align-[-0.2em]" />
  )
}

interface SessionProps {
  readonly entries: readonly VisibleEntry[]
  readonly className?: string
}

function Session({ entries, className = '' }: SessionProps) {
  return (
    <div className={`flex flex-col gap-4 [grid-area:1/1] ${className}`}>
      {entries.map((entry, index) => (
        <div key={WHOAMI[index]?.command ?? index}>
          <p>
            <span className="text-accent-hi">$ </span>
            <span className="text-text">{entry.command}</span>
            {entry.typing && <Cursor />}
          </p>
          {entry.output.map((line) => (
            <p key={line} className="text-text-muted">
              {line}
            </p>
          ))}
        </div>
      ))}
      {!entries.some((entry) => entry.typing) && (
        <p>
          <span className="text-accent-hi">$ </span>
          <Cursor />
        </p>
      )}
    </div>
  )
}

/**
 * A shell that types who the owner is. The HTML holds the finished text, so it reads
 * without script; it types only for visitors who scroll to it and allow motion.
 */
export function WhoamiTerminal() {
  const frames = useMemo(() => typingFrames(WHOAMI), [])
  const reducedMotion = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<Phase>('done')
  const [frameIndex, setFrameIndex] = useState(0)

  // Arm the typing only when the terminal starts off screen: one already in view stays as it is.
  useEffect(() => {
    const element = ref.current
    if (reducedMotion || element === null || typeof IntersectionObserver === 'undefined') return

    let armed = false
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = (entry?.intersectionRatio ?? 0) >= START_THRESHOLD
        if (!armed) {
          armed = true
          if (visible) {
            observer.disconnect()
            return
          }
          setPhase('waiting')
          return
        }
        if (visible) {
          setPhase('typing')
          observer.disconnect()
        }
      },
      { threshold: [0, START_THRESHOLD] },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [reducedMotion])

  useEffect(() => {
    if (phase !== 'typing') return
    const frame = frames[frameIndex]
    if (frame === undefined) return
    const timer = window.setTimeout(() => {
      if (frameIndex + 1 < frames.length) {
        setFrameIndex(frameIndex + 1)
      } else {
        setPhase('done')
      }
    }, frame.holdMs)
    return () => {
      window.clearTimeout(timer)
    }
  }, [phase, frameIndex, frames])

  const shown =
    phase === 'done'
      ? visibleEntries(WHOAMI, null)
      : phase === 'waiting'
        ? []
        : visibleEntries(WHOAMI, frames[frameIndex] ?? null)

  return (
    <div
      ref={ref}
      data-testid="whoami"
      data-phase={phase}
      className="overflow-hidden rounded-panel border border-line bg-bg"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-3 font-mono text-label text-text-muted">
        <span>~/ khaled-karam</span>
        <span>zsh</span>
      </div>

      {/* Screen readers get the finished session once, not every key. */}
      <dl className="sr-only">
        {WHOAMI.map((entry) => (
          <div key={entry.command}>
            <dt>{entry.command}</dt>
            <dd>{entry.output.join(' ')}</dd>
          </div>
        ))}
      </dl>

      {/*
        The finished session sits under the typed one, invisible, so the box has its
        final height from the start and nothing below it moves while it types.
      */}
      <div
        aria-hidden="true"
        className="grid p-4 font-mono text-label break-words whitespace-pre-wrap md:p-5 md:text-small"
      >
        {phase !== 'done' && (
          <Session entries={visibleEntries(WHOAMI, null)} className="invisible" />
        )}
        <Session entries={shown} />
      </div>
    </div>
  )
}
