import AxeBuilder from '@axe-core/playwright'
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

    test('has no detectable accessibility violations', async ({ page }) => {
      // Check the settled page: a section half way through its scroll reveal is see-through.
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('/')

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(results.violations).toEqual([])
    })
  })
}
