import { WAVING_PORTRAIT } from '../../data/portraits.ts'
import { PROFILE } from '../../data/profile.ts'
import { ButtonLink } from '../../ui/ButtonLink.tsx'
import { Container } from '../../ui/Container.tsx'
import type { ReactNode } from 'react'
import { ArrowUpRightIcon, MailIcon, PhoneIcon } from '../../ui/icons.tsx'
import { PortraitPicture } from '../../ui/PortraitPicture.tsx'
import { CopyButton } from './CopyButton.tsx'

interface Channel {
  /** Short mono label above the value. */
  readonly label: string
  /** What the visitor sees and copies. */
  readonly value: string
  readonly href: string
  readonly action: string
  readonly icon: ReactNode
  /** The value's name in the copy button: "Copy email". */
  readonly what: string
}

const CHANNELS: readonly Channel[] = [
  {
    label: 'email',
    value: PROFILE.email,
    href: `mailto:${PROFILE.email}`,
    action: 'Send an email',
    icon: <MailIcon />,
    what: 'email',
  },
  {
    label: 'phone',
    value: PROFILE.phone.display,
    href: `tel:${PROFILE.phone.tel}`,
    action: 'Call me',
    icon: <PhoneIcon />,
    what: 'phone number',
  },
]

export function ContactSection() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="scroll-mt-20 py-16 md:py-24">
      <Container>
        <div
          data-reveal
          className="grid gap-8 overflow-hidden rounded-panel border border-line bg-surface p-6 md:p-12 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-x-12"
        >
          <div className="flex flex-col gap-8">
            <div className="flex max-w-160 flex-col gap-3">
              <p className="font-mono text-label tracking-label text-accent-hi">/contact</p>
              <h2 id="contact-heading" className="text-h2 font-semibold tracking-tight">
                Have a system that needs to stay up?
              </h2>
              <p className="text-body text-text-muted">
                I am open to senior backend roles, remote or in Europe. Email or call, whichever is
                quicker for you.
              </p>
            </div>

            <ul aria-label="Direct contact" className="grid gap-8 md:grid-cols-2">
              {CHANNELS.map((channel) => (
                <li key={channel.label} className="flex flex-col gap-4">
                  <p className="font-mono text-label tracking-label text-text-muted">
                    {channel.label}
                  </p>
                  <p className="font-mono text-lead break-all">
                    <a
                      href={channel.href}
                      className="text-text underline decoration-line-strong underline-offset-8 transition-colors duration-200 hover:text-accent-hi hover:decoration-accent-hi"
                    >
                      {channel.value}
                    </a>
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <ButtonLink href={channel.href} icon={channel.icon}>
                      {channel.action}
                    </ButtonLink>
                    <CopyButton value={channel.value} what={channel.what} />
                  </div>
                </li>
              ))}
            </ul>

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

          {/* Phones: a small portrait above the heading, fading out. Desktop: standing on the panel's bottom edge. */}
          <PortraitPicture
            image={WAVING_PORTRAIT}
            alt={`${PROFILE.name} as a 3D character, waving hello`}
            sizes="(min-width: 1024px) 320px, 176px"
            loading="lazy"
            className="order-first mx-auto w-44 [mask-image:linear-gradient(to_bottom,#000_70%,transparent)] lg:order-none lg:-mr-12 lg:-mb-12 lg:w-auto lg:self-end lg:[mask-image:none]"
          />
        </div>
      </Container>
    </section>
  )
}
