const EMPTY_ROOT = '<div id="root"></div>'

/** Fills the page's empty `#root` with the prerendered app markup. */
export function injectApp(html: string, appHtml: string): string {
  if (!html.includes(EMPTY_ROOT)) {
    throw new Error(`Expected ${EMPTY_ROOT} in index.html to prerender into #root`)
  }
  // A replacer function, so `$&` or `$1` in the markup is copied, not expanded.
  return html.replace(EMPTY_ROOT, () => `<div id="root">${appHtml}</div>`)
}
