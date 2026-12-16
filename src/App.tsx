import { useEffect } from 'react'
import { scrollToHash } from './layout/scrollToHash.ts'
import { SiteHeader } from './layout/SiteHeader.tsx'
import { Hero } from './sections/Hero.tsx'
import { AboutSection } from './sections/about/AboutSection.tsx'
import { JourneySection } from './sections/journey/JourneySection.tsx'
import { ProjectsSection } from './sections/projects/ProjectsSection.tsx'
import { VideosSection } from './sections/videos/VideosSection.tsx'
import { ContactSection } from './sections/contact/ContactSection.tsx'
import { SiteFooter } from './layout/SiteFooter.tsx'

export function App() {
  // A shared link like /#projects: jump there once the sections exist.
  useEffect(() => {
    scrollToHash(window.location.hash)
  }, [])

  return (
    <>
      <a
        href="#main"
        className="sr-only rounded-button bg-accent px-4 py-3 font-medium text-surface focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <AboutSection />
        <JourneySection />
        <ProjectsSection />
        <VideosSection />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  )
}
