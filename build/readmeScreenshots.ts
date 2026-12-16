/**
 * Takes the README screenshots from the production build, so they always show the
 * site as it ships. Stop any other `vite preview` first (Vite allows one per project).
 *
 *   npm run build && npm run docs:screenshots
 */
import { chromium, type Page } from '@playwright/test'
import { preview } from 'vite'

interface Shot {
  readonly file: string
  readonly width: number
  readonly height: number
  /** Device pixel ratio; phones are taken at 2x so the text stays sharp. */
  readonly scale?: number
  readonly hash?: string
  /** Height to keep from the top of the viewport, to crop empty space below the subject. */
  readonly clipHeight?: number
  readonly prepare?: (page: Page) => Promise<void>
}

/** The one DOM method used here: build scripts compile without the DOM types. */
interface Scrollable {
  scrollIntoView(options: { readonly block: 'center' }): void
}

const OUT_DIR = 'docs/screenshots'
/** Long enough for section reveals and the journey to reach a resting frame. */
const SETTLE_MS = 1500

const SHOTS: readonly Shot[] = [
  { file: 'home-desktop.png', width: 1440, height: 900 },
  { file: 'home-mobile.png', width: 375, height: 812, scale: 2 },
  {
    file: 'about.png',
    width: 1440,
    height: 1240,
    hash: '#about',
    // The finished drawing: every span at full length, the whole terminal session.
    prepare: async (page) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
    },
  },
  {
    file: 'journey-failure.png',
    width: 1440,
    height: 900,
    hash: '#journey',
    clipHeight: 680,
    prepare: async (page) => {
      await page.waitForTimeout(SETTLE_MS)
      await page.getByRole('button', { name: 'Simulate a provider outage' }).click()
      await page.locator('#step-dead-letter').evaluate((step: Scrollable) => {
        step.scrollIntoView({ block: 'center' })
      })
    },
  },
  {
    file: 'case-study.png',
    width: 1440,
    height: 900,
    hash: '#projects',
    prepare: async (page) => {
      await page.waitForTimeout(SETTLE_MS)
      await page.getByRole('button', { name: 'Open case study: Notification platform' }).click()
    },
  },
]

async function take(page: Page, baseUrl: string, shot: Shot): Promise<void> {
  await page.goto(new URL(`/${shot.hash ?? ''}`, baseUrl).href)
  await page.evaluate('document.fonts.ready.then(() => true)')
  await shot.prepare?.(page)
  await page.waitForTimeout(SETTLE_MS)
  await page.screenshot({
    path: `${OUT_DIR}/${shot.file}`,
    clip: { x: 0, y: 0, width: shot.width, height: shot.clipHeight ?? shot.height },
  })
}

const server = await preview({ logLevel: 'error', preview: { host: '127.0.0.1', port: 4190 } })
const browser = await chromium.launch()
try {
  const baseUrl = server.resolvedUrls?.local[0]
  if (baseUrl === undefined) {
    throw new Error('vite preview did not report a local URL')
  }
  for (const shot of SHOTS) {
    const page = await browser.newPage({
      viewport: { width: shot.width, height: shot.height },
      deviceScaleFactor: shot.scale ?? 1,
    })
    await take(page, baseUrl, shot)
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
