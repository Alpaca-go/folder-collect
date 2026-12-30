import type { CSSProperties, ReactNode } from 'react'
import folderPanelBackUrl from '../web-assets/folder type/folder-panel-back.webp'
import folderPanelFrontUrl from '../web-assets/folder type/folder-panel-front.webp'
import FolderFrontCapArt from './FolderFrontCapArt'
import FolderPaper from './FolderPaper'
import { categoryAccentFill } from '../config/folderFrontCap'
import { projectCategoryForId } from '../data/portfolioProjects'
import {
  FOLDER_BACK_FLAP_OPEN_BOTTOM_INSET,
  FOLDER_PSD_DOC,
  FOLDER_PSD_LAYERS,
  type FolderPsdLayerRect,
} from '../config/folderImageLayout'

function layerCssVars(rect: FolderPsdLayerRect): CSSProperties {
  return {
    '--layer-x': String(rect.x),
    '--layer-y': String(rect.y),
    '--layer-w': String(rect.w),
    '--layer-h': String(rect.h),
    '--psd-doc-w': String(FOLDER_PSD_DOC.w),
    '--psd-doc-h': String(FOLDER_PSD_DOC.h),
  } as CSSProperties
}

const BACK_PANEL_SHADOW = 'drop-shadow(1px 3px 3px rgb(var(--paper-shadow) / 13%))'
const BACK_PANEL_SHADOW_SOFT = 'drop-shadow(1px 3px 3px rgb(var(--paper-shadow) / 10%))'
const FRONT_STACK_SHADOW =
  'drop-shadow(0 1px 1px rgb(var(--paper-shadow) / 10%)) drop-shadow(3px 6px 8px rgb(var(--paper-shadow) / 14%))'
/** Single filter — morph overlay; close to stack look without double drop-shadow cost. */
const FRONT_STACK_SHADOW_SOFT = 'drop-shadow(2px 5px 7px rgb(var(--paper-shadow) / 13%))'

export type FolderPanelShadow = 'off' | 'default' | 'soft'

function backPanelFilter(shadow: FolderPanelShadow) {
  if (shadow === 'default') return BACK_PANEL_SHADOW
  if (shadow === 'soft') return BACK_PANEL_SHADOW_SOFT
  return undefined
}

function frontStackFilter(shadow: FolderPanelShadow) {
  if (shadow === 'default') return FRONT_STACK_SHADOW
  if (shadow === 'soft') return FRONT_STACK_SHADOW_SOFT
  return undefined
}

interface FolderPanelBackProps {
  projectId: string
  flapOpen?: boolean
  panelShadow?: FolderPanelShadow
  /** Mirrored stack layer: flip the artwork only, never the folder's contents. */
  flipped?: boolean
}

export function FolderPanelBack({
  projectId,
  flapOpen = false,
  panelShadow = 'off',
  flipped = false,
}: FolderPanelBackProps) {
  return (
    <div
      className="folder-panel-stage"
      style={{ transform: flipped ? 'scaleX(-1)' : undefined }}
    >
      <svg
        aria-hidden
        viewBox={`0 0 ${FOLDER_PSD_LAYERS.back.w} ${FOLDER_PSD_LAYERS.back.h}`}
        preserveAspectRatio="none"
        className="folder-panel-layer"
        style={{
          ...layerCssVars(FOLDER_PSD_LAYERS.back),
          filter: backPanelFilter(panelShadow),
          clipPath: flapOpen ? `inset(0 0 ${FOLDER_BACK_FLAP_OPEN_BOTTOM_INSET} 0)` : undefined,
        }}
      >
        <FolderPaper
          src={folderPanelBackUrl}
          layer={FOLDER_PSD_LAYERS.back}
          accent={categoryAccentFill(projectCategoryForId(projectId))}
        />
      </svg>
    </div>
  )
}

interface FolderPanelFrontProps {
  stackShadow?: FolderPanelShadow
  /** Mirrored stack layer: flip the artwork only, never the folder's contents. */
  flipped?: boolean
  /** Illustrator cap artwork on the front flap (template; customize per folder later). */
  frontCapArt?: boolean
  projectId?: string
  volumeNumber?: number
  capOverlay?: ReactNode
}

export function FolderPanelFront({
  stackShadow = 'off',
  flipped = false,
  frontCapArt = false,
  projectId = '1',
  volumeNumber = 1,
  capOverlay,
}: FolderPanelFrontProps) {
  const capNode = frontCapArt
    ? capOverlay ?? (
        <FolderFrontCapArt projectId={projectId} volumeNumber={volumeNumber} />
      )
    : null
  const flipStage = flipped && !frontCapArt

  return (
    <div
      className="folder-panel-stage"
      style={{ transform: flipStage ? 'scaleX(-1)' : undefined }}
    >
      {frontCapArt ? null : (
        <img
          src={folderPanelFrontUrl}
          alt=""
          draggable={false}
          className="folder-panel-layer"
          style={{
            ...layerCssVars(FOLDER_PSD_LAYERS.front),
            filter: frontStackFilter(stackShadow),
          }}
        />
      )}
      {capNode ? (
        <div
          className="folder-front-cap-wrap"
          style={{
            filter: frontStackFilter(stackShadow),
          }}
        >
          {capNode}
        </div>
      ) : null}
    </div>
  )
}
