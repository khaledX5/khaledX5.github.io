const EXACT_VERSION = /^\d+\.\d+\.\d+$/

/** The official Playwright Docker image (Ubuntu 24.04) for an exact Playwright version. */
export function playwrightImage(version: string): string {
  if (!EXACT_VERSION.test(version)) {
    throw new Error(`Expected an exact Playwright version such as 1.66.0, got "${version}"`)
  }
  return `mcr.microsoft.com/playwright:v${version}-noble`
}
