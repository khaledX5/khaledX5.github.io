import type { HtmlTagDescriptor, Plugin } from 'vite'

/**
 * The font files the first screen paints with: Geist and Geist Mono, latin subset.
 * Other subsets load only if a page ever shows those characters.
 */
const FIRST_SCREEN_FONTS = /^assets\/geist(?:-mono)?-latin-wght-normal-[\w-]+\.woff2$/

/**
 * Preload tags for the first-screen fonts among the built files. `crossorigin`
 * must be set even on the same origin, or the browser downloads the font twice.
 */
export function fontPreloadTags(fileNames: readonly string[], base: string): HtmlTagDescriptor[] {
  return fileNames
    .filter((fileName) => FIRST_SCREEN_FONTS.test(fileName))
    .sort()
    .map((fileName) => ({
      tag: 'link',
      attrs: {
        rel: 'preload',
        as: 'font',
        type: 'font/woff2',
        href: `${base}${fileName}`,
        crossorigin: '',
      },
      injectTo: 'head',
    }))
}

/**
 * Without this the fonts are found only after the script has rendered the page,
 * so they download one after the other instead of alongside the script.
 */
export function preloadFonts(): Plugin {
  let base = '/'
  return {
    name: 'preload-first-screen-fonts',
    apply: 'build',
    configResolved(config) {
      base = config.base
    },
    transformIndexHtml: {
      order: 'post',
      handler(_html, context) {
        return fontPreloadTags(Object.keys(context.bundle ?? {}), base)
      },
    },
  }
}
