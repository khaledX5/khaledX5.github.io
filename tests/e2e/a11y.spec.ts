import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

const WIDTHS = [
  { name: 'phone', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'laptop', width: 1024, height: 768 },
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'large screen', width: 1920, height: 1080 },
] as const

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
  return results.violations.map((violation) => ({
    rule: violation.id,
    targets: violation.nodes.map((node) => node.target.join(' ')),
  }))
}

// Check the settled page: a section half way through its scroll reveal is see-through
// and would fail contrast for a moment that no one reads.
test.use({ reducedMotion: 'reduce' })

for (const { name, width, height } of WIDTHS) {
  test.describe(`accessibility on ${name} (${String(width)}px)`, () => {
    test.use({ viewport: { width, height } })

    test('the whole page has no detectable violations', async ({ page }) => {
      await page.goto('/')

      expect(await violations(page)).toEqual([])
    })
  })
}

test.describe('accessibility of interactive states', () => {
  test.use({ viewport: { width: 375, height: 812 } })

  test('an open case study has no detectable violations', async ({ page }) => {
    await page.goto('/#projects')
    await page.getByRole('button', { name: 'Open case study: REEHA RADAR' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()

    expect(await violations(page)).toEqual([])
  })

  test('the failure path has no detectable violations', async ({ page }) => {
    await page.goto('/#journey')
    await page.getByRole('button', { name: 'Simulate a provider outage' }).click()
    await expect(page.getByRole('heading', { name: 'The provider is down' })).toBeVisible()

    expect(await violations(page)).toEqual([])
  })
})
