import { useEffect, useRef, useState } from 'react'
import { designPx, FOLDER_DESIGN } from '../config/folderDesign'
import {
  innerPocketArtDropShadow,
  type InnerPocketCardArt,
} from '../config/folderInnerCardArt'

interface FolderInnerCardFaceProps {
  scale: number
  art?: Pick<InnerPocketCardArt, 'src' | 'videoSrc'>
  expanded?: boolean
}

function formatVideoDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00'
  const rounded = Math.round(totalSeconds)
  const minutes = Math.floor(rounded / 60)
  const seconds = rounded % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

function VideoDurationBadge({ scale, label }: { scale: number; label: string }) {
  const inset = designPx(8, scale)
  const padX = designPx(7, scale)
  const padY = designPx(3.5, scale)
  const fontSize = designPx(9, scale)
  return (
    <div
      className="pointer-events-none absolute z-[1]"
      style={{ left: inset, top: inset }}
    >
      <span
        className="block font-medium tabular-nums leading-none"
        style={{
          paddingLeft: padX,
          paddingRight: padX,
          paddingTop: padY,
          paddingBottom: padY,
          fontSize,
          borderRadius: designPx(3, scale),
          color: '#41352b',
          backgroundColor: 'rgba(255, 250, 241, 0.9)',
          boxShadow: '0 1px 3px rgb(var(--paper-shadow) / 12%)',
        }}
      >
        {label}
      </span>
    </div>
  )
}

function PlayButtonOverlay({ scale }: { scale: number }) {
  const icon = designPx(25, scale)
  return (
    <div
      className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center"
      aria-hidden
    >
      <svg
        width={icon}
        height={icon}
        viewBox="0 0 24 24"
        fill="currentColor"
        className="rounded-full bg-[rgba(48,40,32,0.56)] text-[#fffcf4] ring-1 ring-white/70"
        style={{ padding: designPx(3, scale) }}
        aria-hidden
      >
        <path d="M8 5v14l11-7z" />
      </svg>
    </div>
  )
}

export default function FolderInnerCardFace({ scale, art, expanded = false }: FolderInnerCardFaceProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const videoSrc = art?.videoSrc
  const posterSrc = art?.src
  const [durationLabel, setDurationLabel] = useState<string | null>(null)

  useEffect(() => {
    setDurationLabel(null)
  }, [videoSrc])

  useEffect(() => {
    const el = videoRef.current
    if (!el || !videoSrc) return
    if (expanded) {
      el.muted = false
      void el.play().catch(() => {
        /** Autoplay may be blocked until user gesture — click already counts. */
      })
    } else {
      el.muted = true
      el.pause()
      el.currentTime = 0
    }
  }, [expanded, videoSrc])

  if (videoSrc) {
    return (
      <div
        className="relative h-full w-full overflow-hidden bg-neutral-900"
        style={{ filter: expanded ? undefined : innerPocketArtDropShadow(scale) }}
      >
        <video
          ref={videoRef}
          src={videoSrc}
          poster={posterSrc}
          preload="metadata"
          playsInline
          controls={expanded}
          className={`block h-full w-full select-none${
            expanded ? ' object-contain' : ' object-cover object-center pointer-events-none'
          }`}
          aria-label={expanded ? 'Brand film playing' : 'Brand film'}
          onLoadedMetadata={() => {
            const duration = videoRef.current?.duration
            if (duration != null && Number.isFinite(duration)) {
              setDurationLabel(formatVideoDuration(duration))
            }
          }}
        />
        {!expanded && durationLabel ? (
          <VideoDurationBadge scale={scale} label={durationLabel} />
        ) : null}
        {!expanded ? <PlayButtonOverlay scale={scale} /> : null}
      </div>
    )
  }

  if (art?.src) {
    return (
      <img
        src={art.src}
        alt=""
        draggable={false}
        className="pointer-events-none block h-full w-full select-none object-contain"
        style={{ filter: innerPocketArtDropShadow(scale) }}
      />
    )
  }

  const skeletonPad = designPx(FOLDER_DESIGN.innerCardSkeletonPad, scale)
  const skeletonLinePrimary = designPx(FOLDER_DESIGN.innerCardSkeletonLinePrimary, scale)
  const skeletonLineSecondary = designPx(FOLDER_DESIGN.innerCardSkeletonLineSecondary, scale)
  const skeletonGap = designPx(FOLDER_DESIGN.innerCardSkeletonGap, scale)
  const skeletonBlockGap = designPx(FOLDER_DESIGN.innerCardSkeletonBlockGap, scale)

  return (
    <div
      className="pointer-events-none select-none"
      style={{
        paddingLeft: skeletonPad,
        paddingRight: skeletonPad,
        paddingTop: skeletonPad,
      }}
    >
      <div
        className="rounded-full bg-neutral-200/90"
        style={{
          marginBottom: skeletonGap,
          height: skeletonLinePrimary,
          width: '38%',
        }}
      />
      <div
        className="rounded-full bg-neutral-100"
        style={{ height: skeletonLineSecondary, width: '58%' }}
      />
      <div
        className="rounded-full bg-neutral-100/80"
        style={{
          marginTop: skeletonBlockGap,
          height: skeletonLineSecondary,
          width: '44%',
        }}
      />
    </div>
  )
}
