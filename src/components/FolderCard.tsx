import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  FOLDER_DESIGN,
  centerSpinFanForProjectId,
  folderHeightRatio,
  INNER_CARDS,
  INNER_CARD_INTRO,
  innerCardPocketFlapStartMs,
  innerPocketTrioCount,
  SPREAD_PROMOTE,
  type InnerPocketCardDef,
} from '../config/folderDesign'
import { FOLDER_ASPECT_RATIO } from '../config/folderImageLayout'
import FolderInnerCards from './FolderInnerCards'
import FolderStackLabel from './FolderStackLabel'
import { FolderPanelBack, FolderPanelFront } from './FolderPanelLayers'
import { stackLayerHorizontallyFlipped, stackZIndexForIndex } from '../utils/folderMorph'
import type { InnerPocketCardArt } from '../config/folderInnerCardArt'
import type { PileFocusScrimState } from './FolderInnerCards'
import type { SpreadCardLayout } from '../utils/innerCardSpread'

type PocketSpreadPhase = 'hold' | 'centerSpin' | 'gather' | 'settled' | 'retract'

const FOLDER_ROTATE_X = -40
const FOLDER_PERSPECTIVE = 1200
export const INACTIVE_DIVE_Y = 200
const STACK_SCALE = 0.965
const ACTIVE_SCALE = 0.9
const ACTIVE_ROTATE_X = -6
const ACTIVE_FLAP_ROTATE_X = -36

export type FolderMode = 'default' | 'active' | 'inactive' | 'offscreen' | 'closing' | 'returning' | 'revealing'

interface FolderCardProps {
  projectId: string
  volumeNumber: number
  name: string
  stackIndex: number
  isLast?: boolean
  mode: FolderMode
  centerOffsetY?: number
  revealDelay?: number
  shouldSuppressActivate?: () => boolean
  onActivate: (element: HTMLElement) => void
  /** The three-card preview has finished. */
  onDockFolder?: (element: HTMLElement) => void
  onSpinComplete: () => void
  folderDocked?: boolean
  /** centerOffsetY at dock start — pocket cards counter-translate to stay on screen. */
  dockPinBaselineY?: number | null
  spreadPhase?: PocketSpreadPhase | null
  spreadPromoteStyle?: 'centerSpin' | 'scatter' | null
  spreadLayouts?: SpreadCardLayout[] | null
  spreadOrigin?: { x: number; y: number } | null
  spreadPortalRoot?: HTMLElement | null
  /** Close path: keep hidden siblings in stack slots (no inactive dive). */
  stackSiblingCollapsed?: boolean
  pocketInnerCards?: boolean
  centerYSyncUndock?: boolean
  dockSinkPx?: number
  spreadRetractUndock?: boolean
  innerCardArt?: readonly InnerPocketCardArt[]
  innerCards?: readonly InnerPocketCardDef[]
  onPileCardFocusChange?: (scrim: PileFocusScrimState) => void
  onSettledSpreadBackdropClick?: () => void
}

export default function FolderCard({
  projectId,
  volumeNumber,
  name,
  stackIndex,
  isLast = false,
  mode,
  centerOffsetY = 0,
  revealDelay = 0,
  shouldSuppressActivate,
  onActivate,
  onDockFolder,
  onSpinComplete,
  folderDocked = false,
  dockPinBaselineY = null,
  spreadPhase = null,
  spreadPromoteStyle = null,
  spreadLayouts = null,
  spreadOrigin = null,
  spreadPortalRoot = null,
  stackSiblingCollapsed = false,
  pocketInnerCards = true,
  centerYSyncUndock = false,
  dockSinkPx = 0,
  spreadRetractUndock = false,
  innerCardArt,
  innerCards: innerCardsProp,
  onPileCardFocusChange,
  onSettledSpreadBackdropClick,
}: FolderCardProps) {
  const pocketLayout = innerCardsProp ?? INNER_CARDS
  const rootRef = useRef<HTMLDivElement>(null)
  const [flapHeldOpenForPocket, setFlapHeldOpenForPocket] = useState(false)
  /** Back trim stays open until the front flap finishes closing (avoids clip vs hinge mismatch). */
  const [backFlapClipOpen, setBackFlapClipOpen] = useState(false)
  const isCentered = mode === 'active' || mode === 'closing'
  const isPocketClosing = mode === 'closing'
  const frontFlapOpen = mode === 'active' || flapHeldOpenForPocket
  const showInnerCards = mode === 'active' || mode === 'closing'

  useEffect(() => {
    if (mode !== 'active' || folderDocked || !onDockFolder) return
    // A layout change can finish a card's position tween before its rotation.
    // Count the preview from the last card's staggered rotation instead.
    const { rotateDelayBase, rotateStaggerSec, rotateDurationSec } = INNER_CARD_INTRO
    const lastDelay = rotateDelayBase + (innerPocketTrioCount(pocketLayout) - 1) * rotateStaggerSec
    const previewMs = (lastDelay + rotateDurationSec) * 1000 + SPREAD_PROMOTE.previewHoldMs
    const timer = window.setTimeout(() => {
      if (rootRef.current) onDockFolder(rootRef.current)
    }, previewMs)
    return () => window.clearTimeout(timer)
  }, [mode, folderDocked, onDockFolder, pocketLayout])

  useEffect(() => {
    if (mode !== 'closing') {
      setFlapHeldOpenForPocket(false)
      return
    }
    setFlapHeldOpenForPocket(true)
    const pocketCloseMs = innerCardPocketFlapStartMs(innerPocketTrioCount(pocketLayout))
    const timer = window.setTimeout(() => setFlapHeldOpenForPocket(false), pocketCloseMs)
    return () => window.clearTimeout(timer)
  }, [mode, pocketLayout])

  useEffect(() => {
    if (frontFlapOpen) {
      setBackFlapClipOpen(true)
    } else if (mode !== 'closing') {
      setBackFlapClipOpen(false)
    }
  }, [frontFlapOpen, mode])
  const revealDelaySec = revealDelay / 1000
  // Keep opacity's final value in CSS throughout the transition. Handing it
  // back from a finished Web Animation can expose the old value for a frame.
  const faded = mode === 'inactive' || mode === 'offscreen'
  const fadeMs = mode === 'inactive' ? 480 : mode === 'revealing' ? 320 : mode === 'default' ? 420 : 350
  const folderLifted = isCentered || folderDocked
  const useStackShadow = (folderLifted || !frontFlapOpen) && (!isLast || folderLifted)
  const stackFlipped = stackLayerHorizontallyFlipped(stackIndex)
  const stackScale =
    isCentered ? ACTIVE_SCALE : faded ? STACK_SCALE * 0.92 : STACK_SCALE
  const canOpenFromStack = mode === 'default' || mode === 'revealing'
  const pocketViewportPinY =
    folderDocked && dockPinBaselineY != null ? -(centerOffsetY - dockPinBaselineY) : 0
  const folderYOffsetTransition = centerYSyncUndock
    ? {
        type: 'tween' as const,
        duration: SPREAD_PROMOTE.undockDurationMs / 1000,
        ease: [0.33, 0, 0.18, 1] as const,
      }
    : {
        type: 'spring' as const,
        stiffness: mode === 'inactive' ? 260 : mode === 'active' ? 260 : 320,
        damping: mode === 'inactive' ? 30 : mode === 'active' ? 28 : 32,
        delay: 0,
      }

  const handleTap = () => {
    if (rootRef.current && canOpenFromStack) onActivate(rootRef.current)
  }

  return (
    <motion.div
      ref={rootRef}
      className="relative w-full shrink-0 select-none [container-type:inline-size]"
      data-purpose="contact-card"
      data-project-id={projectId}
      data-stack-index={stackIndex}
      data-folder-lifted={folderLifted || undefined}
      data-folder-docked={folderDocked || undefined}
      initial={false}
      animate={{
        y: isCentered
          ? centerOffsetY
          : mode === 'inactive'
            ? stackSiblingCollapsed
              ? 0
              : INACTIVE_DIVE_Y
            : 0,
        rotateX: isCentered ? ACTIVE_ROTATE_X : FOLDER_ROTATE_X,
        scaleX: stackScale,
        scaleY: stackScale,
      }}
      transition={mode === 'offscreen' ? { duration: 0 } : {
        y: centerYSyncUndock
          ? {
              type: 'tween',
              duration: SPREAD_PROMOTE.undockDurationMs / 1000,
              ease: [0.33, 0, 0.18, 1],
            }
          : {
              type: 'spring',
              stiffness:
                mode === 'revealing' ? 360 : mode === 'inactive' ? 260 : mode === 'returning' ? 280 : mode === 'active' ? 260 : 320,
              damping:
                mode === 'revealing' ? 24 : mode === 'inactive' ? 30 : mode === 'returning' ? 32 : mode === 'active' ? 28 : 32,
              delay: mode === 'revealing' ? revealDelaySec : 0,
            },
        rotateX: {
          type: 'spring',
          stiffness: mode === 'returning' ? 280 : mode === 'closing' ? 300 : mode === 'active' ? 260 : 320,
          damping: mode === 'returning' ? 32 : mode === 'closing' ? 30 : mode === 'active' ? 28 : 32,
        },
        scaleX: {
          type: 'spring',
          stiffness: mode === 'returning' ? 280 : mode === 'revealing' ? 360 : mode === 'active' ? 260 : 320,
          damping: mode === 'returning' ? 32 : mode === 'revealing' ? 24 : mode === 'active' ? 28 : 32,
          delay: mode === 'revealing' ? revealDelaySec : 0,
        },
        scaleY: {
          type: 'spring',
          stiffness: mode === 'returning' ? 280 : mode === 'revealing' ? 360 : mode === 'active' ? 260 : 320,
          damping: mode === 'returning' ? 32 : mode === 'revealing' ? 24 : mode === 'active' ? 28 : 32,
          delay: mode === 'revealing' ? revealDelaySec : 0,
        },
      }}
      style={{
        opacity: faded ? 0 : 1,
        transition: mode === 'offscreen'
          ? 'none'
          : `opacity ${fadeMs}ms ease-out ${mode === 'revealing' ? revealDelay : 0}ms`,
        zIndex: isCentered || mode === 'returning' ? 100 : stackZIndexForIndex(stackIndex),
        transformPerspective: FOLDER_PERSPECTIVE,
        transformOrigin: '50% 0%',
        overflow: mode === 'active' || mode === 'closing' ? 'visible' : undefined,
        pointerEvents:
          faded || mode === 'closing' || mode === 'returning' ? 'none' : 'auto',
        aspectRatio: FOLDER_ASPECT_RATIO,
      }}
    >
      {canOpenFromStack && (
        <button
          type="button"
          aria-label={`Open ${name}`}
          className={`absolute inset-x-0 z-30 cursor-pointer border-0 bg-transparent p-0 ${
            isLast ? 'inset-y-0' : 'top-0'
          }`}
          style={isLast ? undefined : { height: folderHeightRatio(FOLDER_DESIGN.tabHitHeight) }}
          onClick={(e) => {
            e.stopPropagation()
            if (shouldSuppressActivate?.()) return
            handleTap()
          }}
        />
      )}

      <div className="folder-panel-back absolute inset-0 z-10 pointer-events-none">
        <FolderPanelBack
          projectId={projectId}
          flapOpen={backFlapClipOpen}
          flipped={stackFlipped}
        />
        <FolderStackLabel name={name} flipped={stackFlipped} />
      </div>

      {showInnerCards && (
        <motion.div
          className="folder-focus-glow"
          aria-hidden
          initial={false}
          animate={{ opacity: mode === 'closing' ? 0 : 1 }}
          transition={{
            opacity: {
              duration: mode === 'closing' ? 0.28 : 0.5,
              delay: mode === 'closing' ? 0 : 0.08,
              ease: [0.22, 0, 0.15, 1],
            },
          }}
        />
      )}

      {showInnerCards && pocketInnerCards && (
        <FolderInnerCards
          closing={isPocketClosing}
          viewportPinY={pocketViewportPinY}
          viewportPinTransition={folderYOffsetTransition}
          holdPocketPose={folderDocked && spreadPhase === 'hold' && !isPocketClosing}
          spreadPhase={spreadPhase}
          spreadPromoteStyle={spreadPromoteStyle}
          spreadLayouts={spreadLayouts}
          spreadOrigin={spreadOrigin}
          spreadPortalRoot={spreadPortalRoot}
          folderDocked={folderDocked}
          dockSinkPx={dockSinkPx}
          retractUndocksFolder={spreadRetractUndock}
          mirrored={stackFlipped}
          innerCardArt={innerCardArt}
          innerCards={pocketLayout}
          centerSpinFan={centerSpinFanForProjectId(projectId)}
          projectId={projectId}
          onSpinComplete={onSpinComplete}
          onPileCardFocusChange={onPileCardFocusChange}
          onSettledSpreadBackdropClick={onSettledSpreadBackdropClick}
        />
      )}

      <motion.div
        className="folder-panel-front pointer-events-none absolute inset-0 z-20"
        style={{
          transformPerspective: folderLifted ? FOLDER_PERSPECTIVE : undefined,
          transformOrigin: '50% 100%',
        }}
        animate={{ rotateX: frontFlapOpen ? ACTIVE_FLAP_ROTATE_X : 0 }}
        transition={
          frontFlapOpen
            ? {
                type: 'spring',
                stiffness: 240,
                damping: 26,
                delay: mode === 'active' ? 0.1 : 0,
              }
            : {
                type: 'tween',
                duration: 0.46,
                ease: [0.42, 0, 0.18, 1],
              }
        }
        onAnimationComplete={() => {
          if (!frontFlapOpen) setBackFlapClipOpen(false)
        }}
      >
        <FolderPanelFront
          shadow={useStackShadow}
          projectId={projectId}
          volumeNumber={volumeNumber}
        />
      </motion.div>
    </motion.div>
  )
}
