import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

const SITE = 'https://khaledx5.github.io/'

interface Size {
  readonly width: number
  readonly height: number
}

/** Width and height from a PNG's IHDR chunk, which always starts at byte 16. */
function pngSize(png: Buffer): Size {
  expect(png.subarray(1, 4).toString('ascii')).toBe('PNG')
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) }
}

async function metaContent(page: Page, selector: string): Promise<string> {
  const content = await page.locator(`head ${selector}`).getAttribute('content')
  expect(content, selector).not.toBeNull()
  return content ?? ''
}

/** Fetches a site URL from the local server and checks its content type. */
async function fetchAsset(
  request: APIRequestContext,
  path: string,
  contentType: string,
): Promise<Buffer> {
  const response = await request.get(path)
  expect(response.status(), path).toBe(200)
  expect(response.headers()['content-type'], path).toContain(contentType)
  return response.body()
}

test.describe('link previews and icons', () => {
  test('describes the page for search engines', async ({ page }) => {
    await page.goto('/')

    await expect(page).toHaveTitle('Khaled Karam · Senior Backend Engineer')
    expect(await metaContent(page, 'meta[name="description"]')).toContain('backend engineer')
    await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute('href', SITE)
  })

  test('points link previews at a 1200 by 630 image on the live site', async ({
    page,
    request,
  }) => {
    await page.goto('/')

    expect(await metaContent(page, 'meta[property="og:url"]')).toBe(SITE)
    expect(await metaContent(page, 'meta[name="twitter:card"]')).toBe('summary_large_image')
    const image = new URL(await metaContent(page, 'meta[property="og:image"]'))
    expect(image.origin).toBe(new URL(SITE).origin)

    const png = await fetchAsset(request, image.pathname, 'image/png')
    expect(pngSize(png)).toEqual({ width: 1200, height: 630 })
    expect(await metaContent(page, 'meta[property="og:image:width"]')).toBe('1200')
    expect(await metaContent(page, 'meta[property="og:image:height"]')).toBe('630')
  })

  test('serves the favicon and the home screen icon', async ({ page, request }) => {
    await page.goto('/')

    const icon = await page.locator('head link[rel="icon"]').getAttribute('href')
    const touchIcon = await page.locator('head link[rel="apple-touch-icon"]').getAttribute('href')

    await fetchAsset(request, icon ?? '', 'image/svg+xml')
    const png = await fetchAsset(request, touchIcon ?? '', 'image/png')
    expect(pngSize(png)).toEqual({ width: 180, height: 180 })
  })

  test('lets crawlers in and lists the page in the sitemap', async ({ request }) => {
    const robots = (await fetchAsset(request, '/robots.txt', 'text/plain')).toString('utf8')
    expect(robots).toContain('Allow: /')
    expect(robots).toContain(`Sitemap: ${SITE}sitemap.xml`)

    const sitemap = (await fetchAsset(request, '/sitemap.xml', 'xml')).toString('utf8')
    expect(sitemap).toContain(`<loc>${SITE}</loc>`)
  })

  test('tells search engines who the site belongs to', async ({ page }) => {
    await page.goto('/')

    const scripts = page.locator('head script[type="application/ld+json"]')
    await expect(scripts).toHaveCount(1)
    const person = JSON.parse((await scripts.textContent()) ?? '') as Record<string, unknown>
    expect(person).toMatchObject({ '@type': 'Person', name: 'Khaled Karam', url: SITE })
  })
})
