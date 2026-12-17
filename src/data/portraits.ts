/** A portrait exported to public/portrait as `<name>-<width>.avif` and `.webp`, small and large. */
export interface PortraitImage {
  readonly name: string
  readonly widths: readonly [small: number, large: number]
  /** Size of the large file, so the browser reserves the right space before it loads. */
  readonly width: number
  readonly height: number
}

/** The owner as a 3D character, arms crossed: the hero, and the face search engines show. */
export const HERO_PORTRAIT: PortraitImage = {
  name: 'khaled',
  widths: [400, 796],
  width: 796,
  height: 1092,
}

/** The same character waving hello, beside the contact details. */
export const WAVING_PORTRAIT: PortraitImage = {
  name: 'khaled-waving',
  widths: [320, 640],
  width: 640,
  height: 794,
}

export type PortraitFormat = 'avif' | 'webp'

/** Site path of one file of a portrait: `/portrait/khaled-796.webp`. */
export function portraitPath(image: PortraitImage, width: number, format: PortraitFormat): string {
  return `/portrait/${image.name}-${String(width)}.${format}`
}
