/**
 * Draws the link-preview image and the home-screen icon from the pages in build/social,
 * with the site's own fonts and colours. Run it after changing either design:
 *
 *   npm run social:images
 */
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from '@playwright/test'

const IMAGES = [
  { page: 'build/social/og-image.html', out: 'public/og-image.png', width: 1200, height: 630 },
  {
    page: 'build/social/touch-icon.html',
    out: 'public/apple-touch-icon.png',
    width: 180,
    height: 180,
  },
] as const

const browser = await chromium.launch()
try {
  for (const image of IMAGES) {
    const page = await browser.newPage({ viewport: { width: image.width, height: image.height } })
    await page.goto(pathToFileURL(resolve(image.page)).href)
    // Wait for the web fonts, or the image is drawn in the fallback font.
    await page.evaluate('document.fonts.ready.then(() => true)')
    await page.screenshot({ path: image.out })
    await page.close()
  }
} finally {
  await browser.close()
}
