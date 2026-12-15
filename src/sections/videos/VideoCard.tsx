import { useEffect, useRef, useState } from 'react'
import { embedUrl, posterPath, type Video } from '../../data/videos.ts'
import { PlayIcon } from '../../ui/icons.tsx'

interface VideoCardProps {
  readonly video: Video
}

/**
 * Shows a local poster first. The YouTube player (and its requests) only
 * loads after the visitor presses play.
 */
export function VideoCard({ video }: VideoCardProps) {
  const [playing, setPlaying] = useState(false)
  const playerRef = useRef<HTMLIFrameElement>(null)

  // The play button unmounts when pressed; hand focus to the player that
  // replaced it so keyboard users keep their place.
  useEffect(() => {
    if (playing) playerRef.current?.focus()
  }, [playing])

  return (
    <figure className="flex flex-col gap-3">
      <div className="relative aspect-9/16 overflow-hidden rounded-node border border-line bg-panel">
        {playing ? (
          <iframe
            ref={playerRef}
            src={embedUrl(video)}
            title={video.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 size-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setPlaying(true)
            }}
            className="group absolute inset-0 size-full cursor-pointer"
          >
            <img
              src={posterPath(video)}
              alt=""
              width={360}
              height={640}
              loading="lazy"
              decoding="async"
              className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
            <span className="absolute inset-0 bg-linear-to-t from-bg/70 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-4 grid size-12 place-items-center rounded-full border border-accent bg-accent text-surface transition-colors duration-200 group-hover:bg-bg/80 group-hover:text-accent-hi group-focus-visible:bg-bg/80 group-focus-visible:text-accent-hi">
              <PlayIcon />
            </span>
            <span className="sr-only">Play video: {video.title}</span>
          </button>
        )}
      </div>
      <figcaption className="flex flex-col gap-1">
        <span className="font-mono text-label tracking-label text-accent-hi">{video.topic}</span>
        <span className="text-small font-medium">{video.title}</span>
      </figcaption>
    </figure>
  )
}
