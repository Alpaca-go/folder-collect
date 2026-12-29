import type { CSSProperties, ReactNode } from 'react'
import folderPanelBackUrl from '../assets/folder type/folder-panel-back.png'
import folderPanelFrontUrl from '../assets/folder type/folder-panel-front.png'
import FolderFrontCapArt from './FolderFrontCapArt'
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

// Tint the stock before compositing the shadow so all folders share the same light.
function paperFilter(shadow?: string) {
  return shadow ? `var(--folder-paper-tint,) ${shadow}` : 'var(--folder-paper-tint, none)'
}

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
  flapOpen?: boolean
  panelShadow?: FolderPanelShadow
  /** Mirrored stack layer: flip the artwork only, never the folder's contents. */
  flipped?: boolean
}

export function FolderPanelBack({
  flapOpen = false,
  panelShadow = 'off',
  flipped = false,
}: FolderPanelBackProps) {
  return (
    <div
      className="folder-panel-stage"
      style={{ transform: flipped ? 'scaleX(-1)' : undefined }}
    >
      <img
        src={folderPanelBackUrl}
        alt=""
        draggable={false}
        className="folder-panel-layer"
        style={{
          ...layerCssVars(FOLDER_PSD_LAYERS.back),
          filter: paperFilter(backPanelFilter(panelShadow)),
          clipPath: flapOpen ? `inset(0 0 ${FOLDER_BACK_FLAP_OPEN_BOTTOM_INSET} 0)` : undefined,
        }}
      />
    </div>
  )
}

interface FolderPanelFrontProps {
  stackShadow?: FolderPanelShadow
  /** Mirrored stack layer: flip the artwork only, never the folder's contents. */
  flipped?: boolean
  /** Illustrator cap artwork on the front flap (template; customize per folder later). */
  frontCapArt?: boolean
  folderStackIndex?: number
  capOverlay?: ReactNode
}

export function FolderPanelFront({
  stackShadow = 'off',
  flipped = false,
  frontCapArt = false,
  folderStackIndex = 0,
  capOverlay,
}: FolderPanelFrontProps) {
  const capNode = frontCapArt
    ? capOverlay ?? (
        <FolderFrontCapArt folderStackIndex={folderStackIndex} mirrored={flipped} />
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
            filter: paperFilter(frontStackFilter(stackShadow)),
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
