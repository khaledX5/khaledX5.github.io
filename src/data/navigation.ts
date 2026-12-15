export interface NavItem {
  readonly id: string
  readonly label: string
}

/** Section anchors, in page order. Each id matches a section added to the page. */
export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'system', label: 'system' },
  { id: 'journey', label: 'journey' },
  { id: 'projects', label: 'projects' },
  { id: 'videos', label: 'videos' },
  { id: 'contact', label: 'contact' },
]
