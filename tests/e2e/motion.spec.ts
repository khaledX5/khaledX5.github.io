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

test.describe('about terminal', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('types the session once the visitor scrolls to it', async ({ page }) => {
    await page.goto('/')
    const terminal = page.getByTestId('whoami')
    await expect(terminal).toHaveAttribute('data-phase', 'waiting')
    const heightBefore = (await terminal.boundingBox())?.height

    await terminal.scrollIntoViewIfNeeded()

    await expect(terminal).toHaveAttribute('data-phase', 'typing')
    // The box keeps its final height while it types, so nothing below it jumps.
    expect((await terminal.boundingBox())?.height).toBe(heightBefore)
    await expect(terminal).toHaveAttribute('data-phase', 'done', { timeout: 15_000 })
    await expect(terminal).toContainText('senior backend roles')
  })

  test('leaves the session as it is when it is already on screen', async ({ page }) => {
    await page.goto('/#about')

    await page.waitForTimeout(300)
    await expect(page.getByTestId('whoami')).toHaveAttribute('data-phase', 'done')
  })
})

test.describe('about terminal with reduced motion', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })

  test('shows the whole session without typing', async ({ page }) => {
    await page.goto('/')
    const terminal = page.getByTestId('whoami')

    await terminal.scrollIntoViewIfNeeded()

    await expect(terminal).toHaveAttribute('data-phase', 'done')
    await expect(terminal).toContainText('senior backend roles')
  })
})

/** How far the hero portrait has turned left or right, in degrees, from its CSS property. */
const portraitTurn = (page: Page) =>
  page
    .getByRole('figure')
    .filter({ has: page.getByRole('img', { name: /as a 3D character: glasses/ }) })
    .evaluate((element) =>
      parseFloat((element as HTMLElement).style.getPropertyValue('--tilt-y') || '0'),
    )

test.describe('hero portrait', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('loads the picture in a modern format', async ({ page }) => {
    await page.goto('/')
    const image = page.getByRole('img', { name: /as a 3D character: glasses/ })

    await expect(image).toBeVisible()
    await expect
      .poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0)
    expect(await image.evaluate((element) => (element as HTMLImageElement).currentSrc)).toMatch(
      /\/portrait\/khaled-\d+\.(avif|webp)$/,
    )
  })

  test('turns to face the mouse and back when it leaves', async ({ page }) => {
    await page.goto('/')

    await page.mouse.move(1430, 450)
    await expect.poll(() => portraitTurn(page)).toBeGreaterThan(0)

    await page.mouse.move(10, 450)
    await expect.poll(() => portraitTurn(page)).toBeLessThan(0)
  })
})

test.describe('hero portrait with reduced motion', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })

  test('stays facing the front', async ({ page }) => {
    await page.goto('/')

    await page.mouse.move(1430, 450)
    await page.waitForTimeout(200)

    expect(await portraitTurn(page)).toBe(0)
  })
})
