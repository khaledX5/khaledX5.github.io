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

test.describe('a page that does not exist', () => {
  test('gets a 404 page in the site style that leads back home', async ({ page }) => {
    // GitHub Pages answers every unknown path with this file.
    await page.goto('/404.html')

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('This request went nowhere.')
    await expect(page.getByText('/404.html')).toBeVisible()
    await page.getByRole('link', { name: 'Back to the home page' }).click()
    await expect(page.getByRole('heading', { name: 'Every request, traced.' })).toBeVisible()
  })
})
