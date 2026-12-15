import { expect, test, type Page } from '@playwright/test'

// Runs only in the Playwright Linux image (see build/visualInDocker.ts and CI),
// where fonts render the same on every machine.

const WIDTHS = [
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
] as const

// Motion is checked by motion.spec.ts; screenshots need a still page.
test.use({ reducedMotion: 'reduce' })

/** Loads lazy posters and fonts, so the shot does not catch the page half drawn. */
async function settle(page: Page) {
  await page.locator('img[loading="lazy"]').evaluateAll((images) => {
    for (const image of images) (image as HTMLImageElement).loading = 'eager'
  })
  await page.waitForFunction(() =>
    Array.from(document.images).every((image) => image.complete && image.naturalWidth > 0),
  )
  await page.evaluate(() => document.fonts.ready)
}

for (const { width, height } of WIDTHS) {
  test(`the page looks as designed at ${String(width)}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await settle(page)

    await expect(page).toHaveScreenshot(`page-${String(width)}.png`, {
      fullPage: true,
      // The copyright year changes on its own every January.
      mask: [page.getByText(/^© \d{4}/)],
    })
  })
}

for (const { width, height } of [WIDTHS[0], WIDTHS[3]]) {
  test(`an open case study looks as designed at ${String(width)}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/#projects')
    await page.getByRole('button', { name: 'Open case study: Notification platform' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await settle(page)

    await expect(page).toHaveScreenshot(`case-study-${String(width)}.png`)
  })
}
