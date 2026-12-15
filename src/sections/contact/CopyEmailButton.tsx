import { useEffect, useState } from 'react'
import { CopyIcon } from '../../ui/icons.tsx'

const FEEDBACK_MS = 2000

type CopyState = 'idle' | 'copied' | 'failed'

const LABEL: Record<CopyState, string> = {
  idle: 'Copy email',
  copied: 'Copied',
  failed: 'Copy failed, select the address instead',
}

export function CopyEmailButton({ email }: { readonly email: string }) {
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
      await navigator.clipboard.writeText(email)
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
      <span aria-live="polite">{LABEL[state]}</span>
    </button>
  )
}
