import { useEffect, useLayoutEffect, type RefObject } from 'react'
import type { Project } from '../../data/projects.ts'
import { ButtonLink } from '../../ui/ButtonLink.tsx'
import { ArrowUpRightIcon, CloseIcon } from '../../ui/icons.tsx'

interface CaseStudyDialogProps {
  readonly ref: RefObject<HTMLDialogElement | null>
  readonly project: Project | null
  /** The visitor asked to close it (button, Escape or backdrop); the owner animates it shut. */
  readonly onRequestClose: () => void
  /** The dialog has closed. */
  readonly onClose: () => void
}

/**
 * A native modal dialog: the browser traps focus and returns it to the button
 * that opened it when the dialog closes.
 */
export function CaseStudyDialog({ ref, project, onRequestClose, onClose }: CaseStudyDialogProps) {
  // A layout effect, so the dialog is open in the same frame a view transition snapshots.
  useLayoutEffect(() => {
    const dialog = ref.current
    if (dialog === null) return
    if (project !== null && !dialog.open) dialog.showModal()
    if (project === null && dialog.open) dialog.close()
  }, [ref, project])

  useEffect(() => {
    const dialog = ref.current
    if (dialog === null) return
    // Pointer convenience only: a click on the backdrop lands on the dialog element itself.
    const closeOnBackdrop = (event: MouseEvent) => {
      if (event.target === dialog) onRequestClose()
    }
    // Escape: close the same animated way as the button.
    const closeOnEscape = (event: Event) => {
      event.preventDefault()
      onRequestClose()
    }
    dialog.addEventListener('click', closeOnBackdrop)
    dialog.addEventListener('cancel', closeOnEscape)
    return () => {
      dialog.removeEventListener('click', closeOnBackdrop)
      dialog.removeEventListener('cancel', closeOnEscape)
    }
  }, [ref, onRequestClose])

  const headingId = project === null ? undefined : `case-${project.id}`

  return (
    <dialog
      ref={ref}
      aria-labelledby={headingId}
      onClose={onClose}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-panel border border-line bg-surface p-0 text-text backdrop:bg-bg/80 backdrop:backdrop-blur-sm"
    >
      {project !== null && (
        <article className="flex flex-col gap-8 p-6 md:p-10">
          <header className="flex items-start justify-between gap-6">
            <div className="flex flex-col gap-2">
              <p className="font-mono text-label tracking-label text-accent-hi">
                case study · {project.layer}
              </p>
              <h2 id={headingId} className="text-h3 font-semibold tracking-tight">
                {project.name}
              </h2>
              <p className="text-lead text-text-muted">{project.tagline}</p>
            </div>
            <button
              type="button"
              aria-label="Close case study"
              onClick={onRequestClose}
              className="grid size-11 shrink-0 place-items-center rounded-button border border-line-strong text-text-muted transition-colors duration-200 hover:border-accent-hi hover:text-accent-hi"
            >
              <CloseIcon />
            </button>
          </header>

          <p className="text-body">{project.summary}</p>

          <section aria-labelledby={`${project.id}-problem`} className="flex flex-col gap-2">
            <h3
              id={`${project.id}-problem`}
              className="font-mono text-label tracking-label text-signal"
            >
              the problem
            </h3>
            <p className="text-body text-text-muted">{project.problem}</p>
          </section>

          <section aria-labelledby={`${project.id}-built`} className="flex flex-col gap-3">
            <h3
              id={`${project.id}-built`}
              className="font-mono text-label tracking-label text-signal"
            >
              what I built
            </h3>
            <ul className="flex flex-col gap-3">
              {project.highlights.map((highlight) => (
                <li key={highlight} className="flex gap-3 text-body">
                  <span
                    aria-hidden="true"
                    className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent-hi"
                  />
                  {highlight}
                </li>
              ))}
            </ul>
          </section>

          <ul aria-label="Stack" className="flex flex-wrap gap-2 font-mono text-label">
            {project.stack.map((item) => (
              <li
                key={item}
                className="rounded-chip border border-line px-2.5 py-1 text-text-muted"
              >
                {item}
              </li>
            ))}
          </ul>

          {project.note !== undefined && (
            <p className="text-small text-text-muted">{project.note}</p>
          )}

          <div className="flex flex-wrap gap-3">
            {project.links.map((link, index) => (
              <ButtonLink
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                variant={index === 0 ? 'primary' : 'secondary'}
                icon={<ArrowUpRightIcon />}
              >
                {link.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </ButtonLink>
            ))}
          </div>
        </article>
      )}
    </dialog>
  )
}
