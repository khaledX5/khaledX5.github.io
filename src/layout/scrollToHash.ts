/**
 * Scrolls the element named by a URL hash (`#projects`) into view.
 *
 * The browser jumps to the hash before React has rendered the sections, so a
 * shared link such as `/#projects` would otherwise open at the top of the page.
 * The hash is looked up with `getElementById`, never as a CSS selector.
 *
 * @returns whether a matching element was found and scrolled to
 */
export function scrollToHash(hash: string): boolean {
  const encodedId = hash.startsWith('#') ? hash.slice(1) : hash
  if (encodedId === '') return false

  let id: string
  try {
    id = decodeURIComponent(encodedId)
  } catch {
    return false
  }

  const target = document.getElementById(id)
  if (target === null) return false

  target.scrollIntoView({ behavior: 'instant', block: 'start' })
  return true
}
