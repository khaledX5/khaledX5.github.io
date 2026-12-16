import type { HtmlTagDescriptor, Plugin } from 'vite'
import { PROFILE } from '../src/data/profile.ts'

/** The facts about the site owner that search engines read. */
export interface SiteOwner {
  readonly name: string
  readonly role: string
  readonly siteUrl: string
  readonly stack: readonly string[]
  readonly links: readonly { readonly href: string }[]
}

/**
 * A schema.org Person as JSON, ready to sit inside a script tag: `<` is escaped,
 * so no text in it can close the tag early.
 */
export function personJsonLd(owner: SiteOwner): string {
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: owner.name,
    jobTitle: owner.role,
    url: owner.siteUrl,
    knowsAbout: owner.stack,
    sameAs: owner.links.map((link) => link.href),
  }
  return JSON.stringify(person).replaceAll('<', '\\u003c')
}

/** Adds the owner's structured data to the page head, built from the same profile the page shows. */
export function structuredData(owner: SiteOwner = PROFILE): Plugin {
  const tag: HtmlTagDescriptor = {
    tag: 'script',
    attrs: { type: 'application/ld+json' },
    children: personJsonLd(owner),
    injectTo: 'head',
  }
  return {
    name: 'person-structured-data',
    transformIndexHtml: () => [tag],
  }
}
