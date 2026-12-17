import { useRef } from 'react'
import { PROFILE } from '../data/profile.ts'
import { usePointerTilt } from '../motion/usePointerTilt.ts'

const SIZES = '(min-width: 1280px) 400px, (min-width: 1024px) 352px, 288px'

function sources(format: 'avif' | 'webp'): string {
  return `/portrait/khaled-400.${format} 400w, /portrait/khaled-796.${format} 796w`
}

/**
 * The owner as a 3D character, standing out of a monitoring panel. With a mouse, the whole
 * piece turns to face the pointer, and its layers sit at different depths, so it reads as 3D.
 */
export function HeroPortrait() {
  const ref = useRef<HTMLElement>(null)
  usePointerTilt(ref)

  return (
    <figure ref={ref} className="hero-portrait mx-auto w-72 lg:w-88 xl:w-100">
      <div className="hero-portrait-stage">
        <div aria-hidden="true" className="hero-portrait-panel" />
        <picture className="hero-portrait-image">
          <source type="image/avif" srcSet={sources('avif')} sizes={SIZES} />
          <source type="image/webp" srcSet={sources('webp')} sizes={SIZES} />
          <img
            src="/portrait/khaled-400.webp"
            alt={`${PROFILE.name} as a 3D character: glasses, a short beard and a beige sweater, arms crossed`}
            width={796}
            height={1092}
            decoding="async"
            className="block h-auto w-full"
          />
        </picture>
        <figcaption className="hero-portrait-tag flex items-center gap-2 rounded-chip border border-line bg-surface px-2.5 py-1 font-mono text-label tracking-label text-text-muted">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
          {PROFILE.location}
        </figcaption>
      </div>
    </figure>
  )
}
