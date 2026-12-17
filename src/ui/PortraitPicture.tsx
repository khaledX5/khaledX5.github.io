import { portraitPath, type PortraitFormat, type PortraitImage } from '../data/portraits.ts'

interface PortraitPictureProps {
  readonly image: PortraitImage
  readonly alt: string
  /** How wide the picture is drawn, for the browser to pick a file: the `sizes` attribute. */
  readonly sizes: string
  readonly loading?: 'eager' | 'lazy'
  readonly className?: string
}

function srcSet(image: PortraitImage, format: PortraitFormat): string {
  return image.widths
    .map((width) => `${portraitPath(image, width, format)} ${String(width)}w`)
    .join(', ')
}

/** AVIF first, WebP for browsers without it; the small WebP is the plain `src`. */
export function PortraitPicture({
  image,
  alt,
  sizes,
  loading = 'eager',
  className = '',
}: PortraitPictureProps) {
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={srcSet(image, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(image, 'webp')} sizes={sizes} />
      <img
        src={portraitPath(image, image.widths[0], 'webp')}
        alt={alt}
        width={image.width}
        height={image.height}
        loading={loading}
        decoding="async"
        className="block h-auto w-full"
      />
    </picture>
  )
}
