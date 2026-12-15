import { describe, expect, it } from 'vitest'
import { fontPreloadTags } from './preloadFonts.ts'

const BUNDLE = [
  'assets/index-DNks66GW.js',
  'assets/geist-latin-wght-normal-BgDaEnEv.woff2',
  'assets/geist-latin-ext-wght-normal-DC-KSUi6.woff2',
  'assets/geist-mono-latin-wght-normal-XN7g48iV.woff2',
  'assets/geist-mono-cyrillic-wght-normal-DiZS0aHC.woff2',
]

describe('fontPreloadTags', () => {
  it('preloads only the latin Geist and Geist Mono files the first screen uses', () => {
    const hrefs = fontPreloadTags(BUNDLE, '/').map((tag) => tag.attrs?.href)

    expect(hrefs).toEqual([
      '/assets/geist-latin-wght-normal-BgDaEnEv.woff2',
      '/assets/geist-mono-latin-wght-normal-XN7g48iV.woff2',
    ])
  })

  it('writes tags the browser will reuse for the @font-face request', () => {
    const [tag] = fontPreloadTags(BUNDLE, '/')

    expect(tag).toMatchObject({
      tag: 'link',
      injectTo: 'head',
      attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: '' },
    })
  })

  it('respects the base path the site is served from', () => {
    const [tag] = fontPreloadTags(BUNDLE, '/portfolio/')

    expect(tag.attrs?.href).toBe('/portfolio/assets/geist-latin-wght-normal-BgDaEnEv.woff2')
  })

  it('adds nothing when the fonts are missing from the bundle', () => {
    expect(fontPreloadTags(['assets/index.js'], '/')).toEqual([])
  })
})
