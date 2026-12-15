import { expect, test } from '@playwright/test'

test('preloads the fonts the first screen paints with', async ({ page, request }) => {
  await page.goto('/')

  const preloaded = await page
    .locator('link[rel="preload"][as="font"]')
    .evaluateAll((links) => links.map((link) => (link as HTMLLinkElement).href))
  expect(preloaded).toHaveLength(2)

  const used = await page.evaluate(async () => {
    await document.fonts.ready
    return performance
      .getEntriesByType('resource')
      .filter((entry) => entry.name.endsWith('.woff2'))
      .map((entry) => entry.name)
  })
  for (const href of preloaded) {
    expect(used).toContain(href)
    const response = await request.get(href)
    expect(response.status()).toBe(200)
  }
})
