import { expect, test } from '@playwright/test'

test.describe('about', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('opens from the header and shows a span when it is clicked', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('link', { name: 'about' }).click()

    await expect(
      page.getByRole('heading', { name: 'The engineer behind the trace.' }),
    ).toBeInViewport()
    const solera = page.getByRole('button', { name: /Solera/ })
    await solera.click()
    await expect(solera).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByRole('list', { name: 'Stack at Solera' })).toBeVisible()
  })
})

test.describe('journey', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('moves the trace panel along as the visitor scrolls the story', async ({ page }) => {
    await page.goto('/#journey')
    const panel = page.getByTestId('trace-panel')

    await page.locator('[data-step="1"]').scrollIntoViewIfNeeded()
    await expect(page.locator('[data-step="1"]')).toHaveAttribute('data-active', 'true')
    await expect(panel.locator('[data-status]')).toHaveText('QUEUED')

    await page.locator('[data-step="5"]').scrollIntoViewIfNeeded()
    await expect(page.locator('[data-step="5"]')).toHaveAttribute('data-active', 'true')
    await expect(panel.locator('[data-status]')).toHaveText('DELIVERED')
  })

  test('tells the failure path when the provider is down', async ({ page }) => {
    await page.goto('/#journey')

    await page.getByRole('button', { name: 'Simulate a provider outage' }).click()

    await expect(
      page.getByRole('heading', { name: 'Retry topics with a growing delay' }),
    ).toBeVisible()
    await page.locator('[data-step="7"]').scrollIntoViewIfNeeded()
    await expect(page.getByTestId('trace-panel').locator('[data-status]')).toHaveText('FAILED')
  })
})

test.describe('case studies', () => {
  test('open in a modal, close on Escape and give focus back', async ({ page }) => {
    await page.goto('/#projects')
    const opener = page.getByRole('button', { name: 'Open case study: Notification platform' })

    await opener.click()
    const dialog = page.getByRole('dialog', { name: 'Notification platform' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('link', { name: /Source on GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com/khaledX5/java-notification-platform',
    )

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(opener).toBeFocused()
  })
})

test.describe('videos', () => {
  test('load no YouTube request until a video is played', async ({ page }) => {
    const youtube: string[] = []
    // Keep CI off the network: record and stop every request to YouTube.
    await page.route(/youtube(-nocookie)?\.com|ytimg\.com|googlevideo\.com/, async (route) => {
      youtube.push(route.request().url())
      await route.abort()
    })

    await page.goto('/#videos')
    await page.locator('#videos img').first().scrollIntoViewIfNeeded()
    expect(youtube).toEqual([])

    await page
      .getByRole('button', { name: /^Play video:/ })
      .first()
      .click()
    await expect(page.locator('#videos iframe')).toHaveCount(1)
    await expect
      .poll(() => youtube.some((url) => url.includes('youtube-nocookie.com/embed/')))
      .toBe(true)
  })

  test('serve every poster from this site', async ({ page, request }) => {
    await page.goto('/#videos')
    const sources = await page
      .locator('#videos img')
      .evaluateAll((images) => images.map((image) => image.getAttribute('src') ?? ''))

    expect(sources).toHaveLength(6)
    for (const source of sources) {
      const response = await request.get(source)
      expect(response.status()).toBe(200)
      expect(response.headers()['content-type']).toContain('image/webp')
    }
  })
})

test('the contact section offers the email and the phone', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('link', { name: 'contact' }).click()

  await expect(
    page.getByRole('heading', { name: 'Have a system that needs to stay up?' }),
  ).toBeInViewport()
  await expect(page.getByRole('link', { name: 'Send an email' })).toHaveAttribute(
    'href',
    /^mailto:/,
  )
  await expect(page.getByRole('link', { name: 'Call me' })).toHaveAttribute('href', /^tel:\+20/)
})
