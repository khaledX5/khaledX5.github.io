import { describe, expect, it } from 'vitest'
import { PROFILE } from '../src/data/profile.ts'
import { personJsonLd, type SiteOwner } from './structuredData.ts'

const OWNER: SiteOwner = {
  name: 'Khaled Karam',
  role: 'Senior backend engineer',
  siteUrl: 'https://khaledx5.github.io/',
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
    const sameAs = (JSON.parse(personJsonLd(PROFILE)) as { sameAs: string[] }).sameAs

    expect(sameAs).toEqual(PROFILE.links.map((link) => link.href))
  })
})
