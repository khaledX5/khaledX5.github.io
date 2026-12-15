import { useCallback, useRef, useState } from 'react'
import { PROJECTS, type Project } from '../../data/projects.ts'
import { morph } from '../../motion/viewTransition.ts'
import { Container } from '../../ui/Container.tsx'
import { ExpandIcon } from '../../ui/icons.tsx'
import { CaseStudyDialog } from './CaseStudyDialog.tsx'

const LINK_STATUS: Record<string, string> = {
  live: 'live',
  store: 'on google play',
  repo: 'open source',
}

/** The card and its case study share this name, so one morphs into the other. */
const CASE_STUDY_MORPH = 'case-study'

const cardId = (projectId: string): string => `card-${projectId}`

function statusOf(project: Project): string {
  const first = project.links[0]
  return first === undefined ? '' : (LINK_STATUS[first.kind] ?? '')
}

export function ProjectsSection() {
  const [openId, setOpenId] = useState<string | null>(null)
  const open = PROJECTS.find((project) => project.id === openId) ?? null
  const dialogRef = useRef<HTMLDialogElement>(null)

  const openCaseStudy = (projectId: string) => {
    morph({
      from: document.getElementById(cardId(projectId)),
      to: () => dialogRef.current,
      update: () => {
        setOpenId(projectId)
      },
      name: CASE_STUDY_MORPH,
    })
  }

  const closeCaseStudy = useCallback(() => {
    const dialog = dialogRef.current
    if (dialog === null) return
    morph({
      from: dialog,
      to: () => (openId === null ? null : document.getElementById(cardId(openId))),
      update: () => {
        dialog.close()
      },
      name: CASE_STUDY_MORPH,
    })
  }, [openId])

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="scroll-mt-20 py-16 md:py-24"
    >
      <Container className="flex flex-col gap-12">
        <header data-reveal className="flex max-w-160 flex-col gap-3">
          <p className="font-mono text-label tracking-label text-accent-hi">/projects</p>
          <h2 id="projects-heading" className="text-h2 font-semibold tracking-tight">
            Systems I have built.
          </h2>
          <p className="text-body text-text-muted">
            Each one is a real repository or a live product. Open one to see the problem it solves
            and the decisions behind it.
          </p>
        </header>

        <ul className="grid gap-4 md:grid-cols-2">
          {PROJECTS.map((project) => (
            <li key={project.id} data-reveal>
              <article
                id={cardId(project.id)}
                aria-labelledby={`project-${project.id}`}
                className="flex h-full flex-col gap-5 rounded-panel border border-line bg-surface p-6 transition-colors duration-200 hover:border-line-strong md:p-8"
              >
                <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-label tracking-label">
                  <span className="whitespace-nowrap text-text-muted">{project.layer}</span>
                  <span className="flex items-center gap-2 whitespace-nowrap text-ok">
                    <span aria-hidden="true" className="size-2 rounded-full bg-ok" />
                    {statusOf(project)}
                  </span>
                </p>
                <div className="flex flex-col gap-2">
                  <h3 id={`project-${project.id}`} className="text-h4 font-semibold">
                    {project.name}
                  </h3>
                  <p className="text-body text-text-muted">{project.tagline}</p>
                </div>
                <ul aria-label="Stack" className="flex flex-wrap gap-2 font-mono text-label">
                  {project.stack.slice(0, 4).map((item) => (
                    <li
                      key={item}
                      className="rounded-chip border border-line px-2.5 py-1 text-text-muted"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-label={`Open case study: ${project.name}`}
                  onClick={() => {
                    openCaseStudy(project.id)
                  }}
                  className="mt-auto inline-flex min-h-12 w-fit items-center gap-2 rounded-button border border-accent bg-accent px-5 font-medium text-surface transition-colors duration-200 hover:border-accent-hi hover:bg-transparent hover:text-accent-hi"
                >
                  <ExpandIcon />
                  Open case study
                </button>
              </article>
            </li>
          ))}
        </ul>
      </Container>

      <CaseStudyDialog
        ref={dialogRef}
        project={open}
        onRequestClose={closeCaseStudy}
        onClose={() => {
          setOpenId(null)
        }}
      />
    </section>
  )
}
