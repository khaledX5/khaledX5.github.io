import { describe, expect, it } from 'vitest'
import type { HtmlTagDescriptor, ResolvedConfig } from 'vite'
import { fontPreloadTags, preloadFonts } from './preloadFonts.ts'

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

describe('preloadFonts', () => {
  interface PostTransform {
    readonly handler: (
      html: string,
      context: { bundle?: Record<string, unknown> },
    ) => HtmlTagDescriptor[]
  }

  it('preloads the fonts from the built bundle under the site base', () => {
    const plugin = preloadFonts()
    const configResolved = plugin.configResolved as (config: Pick<ResolvedConfig, 'base'>) => void
    configResolved({ base: '/site/' })

    const transform = plugin.transformIndexHtml as unknown as PostTransform
    const tags = transform.handler('', {
      bundle: Object.fromEntries(BUNDLE.map((file) => [file, {}])),
    })

    expect(tags.map((tag) => tag.attrs?.href)).toEqual([
      '/site/assets/geist-latin-wght-normal-BgDaEnEv.woff2',
      '/site/assets/geist-mono-latin-wght-normal-XN7g48iV.woff2',
    ])
  })

  it('adds nothing when there is no bundle, as in the dev server', () => {
    const transform = preloadFonts().transformIndexHtml as unknown as PostTransform

    expect(transform.handler('', {})).toEqual([])
  })
})
