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

test('serves the content in the HTML, so it paints before the script runs', async ({ request }) => {
  const html = await (await request.get('/')).text()

  expect(html).toMatch(/<h1[^>]*>Every request, <br\/>traced\.<\/h1>/)
  expect(html).toContain('Systems I have built.')
  expect(html).toContain('khaledkaram113@gmail.com')
})

test('takes over the prerendered page without a hydration mismatch', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))

  // A button still sliding in with its section's reveal can move out from under
  // a click made the instant it scrolls into view; check hydration on a settled page.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Simulate a provider outage' }).click()

  await expect(page.getByRole('heading', { name: 'The provider is down' })).toBeVisible()
  expect(errors).toEqual([])
})
