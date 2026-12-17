import { describe, expect, it } from 'vitest'
import type { IndexHtmlTransformHook } from 'vite'
import { PROFILE } from '../src/data/profile.ts'
import { personJsonLd, SITE_OWNER, structuredData, type SiteOwner } from './structuredData.ts'

const OWNER: SiteOwner = {
  name: 'Khaled Karam',
  role: 'Senior backend engineer',
  siteUrl: 'https://khaledx5.github.io/',
  image: 'https://khaledx5.github.io/portrait/khaled-796.webp',
  stack: ['Java', 'Kafka'],
  links: [{ href: 'https://github.com/khaledX5' }],
}

describe('personJsonLd', () => {
  it('describes the owner as a schema.org Person linked to their profiles', () => {
    expect(JSON.parse(personJsonLd(OWNER))).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Khaled Karam',
      jobTitle: 'Senior backend engineer',
      url: 'https://khaledx5.github.io/',
      image: 'https://khaledx5.github.io/portrait/khaled-796.webp',
      knowsAbout: ['Java', 'Kafka'],
      sameAs: ['https://github.com/khaledX5'],
    })
  })

  it('cannot close its script tag early', () => {
    const json = personJsonLd({ ...OWNER, name: '</script><script>alert(1)</script>' })

    expect(json).not.toContain('<')
    expect((JSON.parse(json) as { name: string }).name).toBe('</script><script>alert(1)</script>')
  })

  it('uses the same profile links the contact section shows', () => {
    const sameAs = (JSON.parse(personJsonLd(SITE_OWNER)) as { sameAs: string[] }).sameAs

    expect(sameAs).toEqual(PROFILE.links.map((link) => link.href))
  })

  it("shows the hero portrait as the owner's picture, at its full address", () => {
    expect(SITE_OWNER.image).toBe('https://khaledx5.github.io/portrait/khaled-796.webp')
  })
})

describe('structuredData', () => {
  it('puts the Person in a JSON-LD script in the page head', () => {
    const transform = structuredData(OWNER)
      .transformIndexHtml as () => ReturnType<IndexHtmlTransformHook>

    expect(transform()).toEqual([
      {
        tag: 'script',
        attrs: { type: 'application/ld+json' },
        children: personJsonLd(OWNER),
        injectTo: 'head',
      },
    ])
  })
})
