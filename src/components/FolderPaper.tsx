import { useId } from 'react'
import type { FolderPsdLayerRect } from '../config/folderImageLayout'

const PAPER_TINT_OPACITY = 0.06

interface FolderPaperProps {
  src: string
  layer: FolderPsdLayerRect
  accent: string
  flipped?: boolean
}

/** Tint only the paper pixels, preserving the original alpha and separate print layers. */
export default function FolderPaper({ src, layer, accent, flipped }: FolderPaperProps) {
  const id = useId()
  return (
    <>
      <defs>
        <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feFlood floodColor={accent} floodOpacity={PAPER_TINT_OPACITY} />
          <feComposite in2="SourceGraphic" operator="atop" />
        </filter>
      </defs>
      <image
        href={src}
        width={layer.w}
        height={layer.h}
        filter={`url(#${id})`}
        transform={flipped ? `translate(${layer.w} 0) scale(-1 1)` : undefined}
      />
    </>
  )
}
