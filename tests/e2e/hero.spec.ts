import { expect, test } from '@playwright/test'

test('serves the CV that the hero links to', async ({ page, request }) => {
  await page.goto('/')
  const href = await page.getByRole('link', { name: 'Download CV' }).getAttribute('href')

  const response = await request.get(href ?? '')

  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toContain('application/pdf')
})

test('takes the visitor to the system map from the first call to action', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('link', { name: 'Trace a request' }).click()

  await expect(page).toHaveURL(/#system$/)
  await expect(page.getByRole('heading', { name: 'One request, five services.' })).toBeInViewport()
})
