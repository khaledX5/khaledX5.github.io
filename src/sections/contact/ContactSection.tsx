import { PROFILE } from '../../data/profile.ts'
import { ButtonLink } from '../../ui/ButtonLink.tsx'
import { Container } from '../../ui/Container.tsx'
import { ArrowUpRightIcon, MailIcon } from '../../ui/icons.tsx'
import { CopyEmailButton } from './CopyEmailButton.tsx'

export function ContactSection() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="scroll-mt-20 py-16 md:py-24">
      <Container>
        <div
          data-reveal
          className="flex flex-col gap-8 rounded-panel border border-line bg-surface p-6 md:p-12"
        >
          <div className="flex max-w-160 flex-col gap-3">
            <p className="font-mono text-label tracking-label text-accent-hi">/contact</p>
            <h2 id="contact-heading" className="text-h2 font-semibold tracking-tight">
              Have a system that needs to stay up?
            </h2>
            <p className="text-body text-text-muted">
              I am open to senior backend roles, remote or in Europe. The fastest way to reach me is
              email.
            </p>
          </div>

          <p className="font-mono text-lead break-all">
            <a
              href={`mailto:${PROFILE.email}`}
              className="text-text underline decoration-line-strong underline-offset-8 transition-colors duration-200 hover:text-accent-hi hover:decoration-accent-hi"
            >
              {PROFILE.email}
            </a>
          </p>

          <div className="flex flex-wrap gap-3">
            <ButtonLink href={`mailto:${PROFILE.email}`} icon={<MailIcon />}>
              Send an email
            </ButtonLink>
            <CopyEmailButton email={PROFILE.email} />
          </div>

          <ul
            aria-label="Profiles"
            className="flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-6"
          >
            {PROFILE.links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 font-mono text-small text-text-muted transition-colors duration-200 hover:text-accent-hi"
                >
                  {link.label}
                  <ArrowUpRightIcon width={16} height={16} />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  )
}
