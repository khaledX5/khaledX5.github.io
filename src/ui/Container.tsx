import type { ReactNode } from 'react'

interface ContainerProps {
  readonly children: ReactNode
  readonly className?: string
}

/** Centres content on the 4 / 8 / 12-column grid: 16 px margins on phones, 32 on tablets, 64 on desktop. */
export function Container({ children, className = '' }: ContainerProps) {
  return (
    <div className={`mx-auto w-full max-w-(--content-max) px-4 md:px-8 lg:px-16 ${className}`}>
      {children}
    </div>
  )
}
