import { useRef } from 'react'
import { HERO_PORTRAIT } from '../data/portraits.ts'
import { PROFILE } from '../data/profile.ts'
import { usePointerTilt } from '../motion/usePointerTilt.ts'
import { PortraitPicture } from '../ui/PortraitPicture.tsx'

const SIZES =
  '(min-width: 1280px) 400px, (min-width: 1024px) 352px, (min-width: 640px) 256px, 208px'

interface HeroPortraitProps {
  readonly className?: string
}

/**
 * The owner as a 3D character, standing out of a monitoring panel. With a mouse, the whole
 * piece turns to face the pointer, and its layers sit at different depths, so it reads as 3D.
 */
export function HeroPortrait({ className = '' }: HeroPortraitProps) {
  const ref = useRef<HTMLElement>(null)
  usePointerTilt(ref)

  return (
    <figure
      ref={ref}
      className={`hero-portrait mx-auto w-52 sm:w-64 lg:w-88 xl:w-100 ${className}`}
    >
      <div className="hero-portrait-stage">
        <div aria-hidden="true" className="hero-portrait-panel" />
        <PortraitPicture
          image={HERO_PORTRAIT}
          alt={`${PROFILE.name} as a 3D character: glasses, a short beard and a beige sweater, arms crossed`}
          sizes={SIZES}
          className="hero-portrait-image"
        />
        <figcaption className="hero-portrait-tag flex items-center gap-2 rounded-chip border border-line bg-surface px-2.5 py-1 font-mono text-label tracking-label text-text-muted">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
          {PROFILE.location}
        </figcaption>
      </div>
    </figure>
  )
}
