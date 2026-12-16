import { useEffect, useState } from 'react'
import { CopyIcon } from '../../ui/icons.tsx'

const FEEDBACK_MS = 2000

type CopyState = 'idle' | 'copied' | 'failed'

interface CopyButtonProps {
  /** The text that goes to the clipboard. */
  readonly value: string
  /** What the value is, as the label says it: "email", "phone number". */
  readonly what: string
}

function label(state: CopyState, what: string): string {
  switch (state) {
    case 'idle':
      return `Copy ${what}`
    case 'copied':
      return 'Copied'
    case 'failed':
      return `Copy failed, select the ${what} instead`
  }
}

export function CopyButton({ value, what }: CopyButtonProps) {
  const [state, setState] = useState<CopyState>('idle')

  useEffect(() => {
    if (state === 'idle') return
    const timer = window.setTimeout(() => {
      setState('idle')
    }, FEEDBACK_MS)
    return () => {
      window.clearTimeout(timer)
    }
  }, [state])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setState('copied')
    } catch {
      // Clipboard access can be blocked (insecure context, permissions); say so instead of failing silently.
      setState('failed')
    }
  }

  return (
    <button
      type="button"
      onClick={() => {
        void copy()
      }}
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button border border-line-strong px-5 font-medium text-text transition-colors duration-200 hover:border-accent-hi hover:bg-panel hover:text-accent-hi"
    >
      <CopyIcon />
      <span aria-live="polite">{label(state, what)}</span>
    </button>
  )
}
