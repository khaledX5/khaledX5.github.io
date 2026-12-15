import { expect, test } from '@playwright/test'

const VIEWPORTS = [
  { name: 'phone', width: 375, height: 812 },
  { name: 'desktop', width: 1440, height: 900 },
] as const

for (const viewport of VIEWPORTS) {
  test.describe(`home page on ${viewport.name} (${String(viewport.width)}px)`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } })

    test('shows the heading without horizontal scrolling', async ({ page }) => {
      await page.goto('/')

      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow).toBe(0)
    })

    test('opens a shared section link at that section', async ({ page }) => {
      await page.goto('/#projects')

      await expect(
        page.getByRole('heading', { level: 2, name: 'Systems I have built.' }),
      ).toBeInViewport()
    })
  })
}

test.describe('system map text', () => {
  for (const width of [375, 768, 1024, 1280, 1440, 1920]) {
    test(`stays readable at ${String(width)}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/#system')

      // The drawing scales with its box; work out what 12 px text in it renders at.
      const renderedPx = await page.locator('#system svg:visible').evaluate((svg) => {
        const viewBoxWidth = (svg as SVGSVGElement).viewBox.baseVal.width
        return (12 * svg.getBoundingClientRect().width) / viewBoxWidth
      })
      expect(renderedPx).toBeGreaterThanOrEqual(10.5)
    })
  }
})
