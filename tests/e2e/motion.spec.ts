import { expect, test, type Locator, type Page } from '@playwright/test'

const opacityOf = (locator: Locator) =>
  locator.evaluate((element) => Number(getComputedStyle(element).opacity))

/** How far the trace bar has grown, from 0 (top of the page) to 1 (bottom). */
const traceProgress = (page: Page) =>
  page.getByTestId('trace-bar').evaluate((element) => {
    const { a } = new DOMMatrix(getComputedStyle(element).transform)
    return a
  })

test.describe('scroll motion', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('reveals a section as it scrolls into view', async ({ page }) => {
    await page.goto('/')
    const firstCard = page.locator('#projects li[data-reveal]').first()

    // Scroll timelines start on the first rendered frame, so wait for it.
    await expect.poll(() => opacityOf(firstCard)).toBeLessThan(0.1)

    await page.locator('#projects').scrollIntoViewIfNeeded()
    await expect.poll(() => opacityOf(firstCard)).toBe(1)
  })

  test('grows the trace bar as the visitor reads down the page', async ({ page }) => {
    await page.goto('/')

    await expect.poll(() => traceProgress(page)).toBeLessThan(0.05)

    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight)
    })
    await expect.poll(() => traceProgress(page)).toBeGreaterThan(0.95)
  })
})

test.describe('scroll motion with reduced motion', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })

  test('shows every section and the finished trace without scrolling', async ({ page }) => {
    await page.goto('/')

    expect(await opacityOf(page.locator('#contact [data-reveal]').first())).toBe(1)
    expect(await traceProgress(page)).toBe(1)
  })
})
