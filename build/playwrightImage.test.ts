import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { playwrightImage } from './playwrightImage.ts'

interface PackageJson {
  readonly devDependencies: Record<string, string>
}

describe('playwrightImage', () => {
  it('names the official image for a Playwright version', () => {
    expect(playwrightImage('1.66.0')).toBe('mcr.microsoft.com/playwright:v1.66.0-noble')
  })

  it('rejects a version range, which has no image', () => {
    expect(() => playwrightImage('^1.66.0')).toThrow(/exact/)
  })

  it('is the image CI takes the screenshots in', () => {
    // Baselines only match when CI renders with the Playwright that is installed.
    const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as PackageJson
    const version = pkg.devDependencies['@playwright/test'] ?? ''
    const workflow = readFileSync('.github/workflows/ci.yml', 'utf8')

    expect(workflow).toContain(`image: ${playwrightImage(version)}`)
  })
})
