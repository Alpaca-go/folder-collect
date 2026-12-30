import { memo, type Ref } from 'react'
import {
  FOLDER_DESIGN,
  folderFontSize,
} from '../../config/folderDesign'
import { stackLayerHorizontallyFlipped } from '../../utils/folderMorph'
import FolderStackLabel from '../FolderStackLabel'
import { FolderPanelBack, FolderPanelFront } from '../FolderPanelLayers'

interface DrawerMiniFolderProps {
  name: string
  projectId: string
  volumeNumber: number
  stackIndex: number
  width: number
  rotateX: number
  scale?: number
  perspective?: number
  transformOriginY?: number
  liftY?: number
  isLast?: boolean
  /** Morph overlay: container-sized labels. */
  morphOverlay?: boolean
  /** Morph overlay: 3D transform is driven on the root via rAF (not React state). */
  folderRootRef?: Ref<HTMLDivElement>
}

function DrawerMiniFolder({
  name,
  projectId,
  volumeNumber,
  stackIndex,
  width,
  rotateX,
  scale = 1,
  perspective = 500,
  transformOriginY = 100,
  liftY = -10,
  isLast = false,
  morphOverlay = false,
  folderRootRef,
}: DrawerMiniFolderProps) {
  const labelDesignPx = FOLDER_DESIGN.labelFontSize
  const labelFontSizePx = (width / FOLDER_DESIGN.width) * labelDesignPx
  const stackFlipped = stackLayerHorizontallyFlipped(stackIndex)

  const labelFontSize = morphOverlay
    ? folderFontSize(labelDesignPx)
    : `${labelFontSizePx}px`

  return (
    <div
      ref={folderRootRef}
      className="drawer-mini-folder"
      style={{
        width: '100%',
        height: '100%',
        transform: `translateY(${liftY}%) perspective(${perspective}px) rotateX(${rotateX}deg) scale(${scale}, ${scale})`,
        transformOrigin: `50% ${transformOriginY}%`,
      }}
    >
      <div className="drawer-mini-folder-back">
        <FolderPanelBack projectId={projectId} flipped={stackFlipped} />
      </div>
      <div className="drawer-mini-folder-front">
        <FolderPanelFront
          shadow={!isLast}
          projectId={projectId}
          volumeNumber={volumeNumber}
        />
      </div>
      <div className="drawer-mini-folder-label-layer">
        <FolderStackLabel name={name} flipped={stackFlipped} fontSize={labelFontSize} />
      </div>
    </div>
  )
}

export default memo(DrawerMiniFolder)
