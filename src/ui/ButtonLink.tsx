import type { AnchorHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary'

interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  readonly href: string
  readonly icon: ReactNode
  readonly variant?: Variant
  readonly children: ReactNode
}

const BASE =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-button border px-5 font-medium transition-colors duration-200 ease-out'

/** Filled buttons turn to outline on hover; outline buttons pick up the accent. */
const VARIANTS: Record<Variant, string> = {
  primary:
    'border-accent bg-accent text-surface hover:bg-transparent hover:border-accent-hi hover:text-accent-hi',
  secondary:
    'border-line-strong text-text hover:border-accent-hi hover:bg-panel hover:text-accent-hi',
}

export function ButtonLink({
  href,
  icon,
  variant = 'primary',
  children,
  className = '',
  ...rest
}: ButtonLinkProps) {
  return (
    <a href={href} className={`${BASE} ${VARIANTS[variant]} ${className}`} {...rest}>
      {icon}
      {children}
    </a>
  )
}
