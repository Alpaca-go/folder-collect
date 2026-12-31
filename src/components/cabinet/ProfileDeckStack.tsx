import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type AnimationEvent,
  type CSSProperties,
} from 'react'
import folderBottomUrl from '../../web-assets/profile/folder-bottom.webp'
import innerCard01Url from '../../web-assets/profile/inner-card-01.webp'
import innerCard02Url from '../../web-assets/profile/inner-card-02.webp'
import folderFaceUrl from '../../web-assets/profile/folder-face.webp'
import WechatContact from './WechatContact'
import {
  PROFILE_DECK_FOLDER_BOTTOM_ORIGIN,
  PROFILE_DECK_LAYER_ORDER,
  PROFILE_DECK_LAYERS,
  PROFILE_DECK_PSD_DOC,
  type ProfileDeckLayerRect,
} from '../../config/profileDeckImageLayout'

const LAYER_SRC: Record<(typeof PROFILE_DECK_LAYER_ORDER)[number], string> = {
  folderBottom: folderBottomUrl,
  innerCard02: innerCard02Url,
  innerCard01: innerCard01Url,
  folderFace: folderFaceUrl,
}

const LAYER_TILT_MINUS_2 = new Set<(typeof PROFILE_DECK_LAYER_ORDER)[number]>(['folderBottom'])

const LAYER_TILT_MINUS_1 = new Set<(typeof PROFILE_DECK_LAYER_ORDER)[number]>(['innerCard01'])

const LAYER_TILT_PLUS_1 = new Set<(typeof PROFILE_DECK_LAYER_ORDER)[number]>(['innerCard02'])

function layerCssVars(rect: ProfileDeckLayerRect): CSSProperties {
  return {
    '--layer-x': String(rect.x),
    '--layer-y': String(rect.y),
    '--layer-w': String(rect.w),
    '--layer-h': String(rect.h),
  } as CSSProperties
}

const INNER_CARD_KEYS = new Set<(typeof PROFILE_DECK_LAYER_ORDER)[number]>([
  'innerCard01',
  'innerCard02',
])

/** Snap shut, then pause, then dive — sync with cabinet.css face-close vars. */
const PROFILE_DECK_FACE_CLOSE_DURATION_MS = 300
const PROFILE_DECK_FACE_CLOSE_PAUSE_MS = 280
const PROFILE_DECK_FACE_CLOSE_BEFORE_DOCK_MS =
  PROFILE_DECK_FACE_CLOSE_DURATION_MS + PROFILE_DECK_FACE_CLOSE_PAUSE_MS
/** Sync with --profile-deck-move-duration / --profile-deck-face-flip-duration in cabinet.css */
const PROFILE_DECK_UNDOCK_MOVE_MS = 560
const PROFILE_DECK_FACE_FLIP_MS = 1400
/** Start inner card 01 before folder face fully settles; then 02 follows 01. */
const PROFILE_DECK_INNER_CARD_01_FLOAT_LEAD_MS = 920
const PROFILE_DECK_INNER_CARD_02_AFTER_01_MS = 220

interface ProfileDeckStackProps {
  docked?: boolean
  /** Bump after load / cabinet door fully closed to replay dock CCW + inner card 01 intro. */
  homeIntroKey?: number
  onUndock?: () => void
}

export default function ProfileDeckStack({
  docked = false,
  homeIntroKey = 1,
  onUndock,
}: ProfileDeckStackProps) {
  const { w: docW, h: docH } = PROFILE_DECK_PSD_DOC
  const [folderFaceOpen, setFolderFaceOpen] = useState(!docked)
  const [motionDocked, setMotionDocked] = useState(docked)
  const [faceClosingForDock, setFaceClosingForDock] = useState(false)
  const [innerCard01Settled, setInnerCard01Settled] = useState(false)
  const [innerCard01FloatReady, setInnerCard01FloatReady] = useState(false)
  const [innerCard02FloatReady, setInnerCard02FloatReady] = useState(false)
  const [deckDockReveal, setDeckDockReveal] = useState(true)
  const prevDockedRef = useRef(docked)

  const runDeckDockRotateReveal = () => {
    setDeckDockReveal(true)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setDeckDockReveal(false))
    })
  }

  useLayoutEffect(() => {
    setInnerCard01Settled(false)
    setDeckDockReveal(true)
  }, [homeIntroKey])

  useEffect(() => {
    if (homeIntroKey < 1) return
    let inner = 0
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        setDeckDockReveal(false)
      })
    })
    return () => {
      cancelAnimationFrame(outer)
      cancelAnimationFrame(inner)
    }
  }, [homeIntroKey])

  const finishInnerCard01Intro = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return
    if (event.animationName !== 'profile-deck-inner-card-01-intro-props') return
    const img = event.currentTarget
    img.style.setProperty('--profile-deck-ic01-rotate', '0deg')
    img.style.setProperty('--profile-deck-ic01-tx', '0px')
    img.style.setProperty('--profile-deck-ic01-ty', '0px')
    setInnerCard01Settled(true)
  }

  useEffect(() => {
    const wasDocked = prevDockedRef.current
    prevDockedRef.current = docked

    if (!docked) {
      setMotionDocked(false)
      setFaceClosingForDock(false)
      setFolderFaceOpen(false)
      setInnerCard01FloatReady(false)
      setInnerCard02FloatReady(false)

      const openFaceTimer = window.setTimeout(
        () => setFolderFaceOpen(true),
        PROFILE_DECK_UNDOCK_MOVE_MS,
      )
      const innerCard01Timer = window.setTimeout(
        () => setInnerCard01FloatReady(true),
        PROFILE_DECK_UNDOCK_MOVE_MS +
          PROFILE_DECK_FACE_FLIP_MS -
          PROFILE_DECK_INNER_CARD_01_FLOAT_LEAD_MS,
      )
      const innerCard02Timer = window.setTimeout(
        () => setInnerCard02FloatReady(true),
        PROFILE_DECK_UNDOCK_MOVE_MS +
          PROFILE_DECK_FACE_FLIP_MS -
          PROFILE_DECK_INNER_CARD_01_FLOAT_LEAD_MS +
          PROFILE_DECK_INNER_CARD_02_AFTER_01_MS,
      )
      return () => {
        window.clearTimeout(openFaceTimer)
        window.clearTimeout(innerCard01Timer)
        window.clearTimeout(innerCard02Timer)
      }
    }

    setFolderFaceOpen(false)
    setInnerCard01FloatReady(false)
    setInnerCard02FloatReady(false)

    if (!wasDocked) {
      setFaceClosingForDock(true)
      setMotionDocked(false)
      const id = window.setTimeout(() => {
        setMotionDocked(true)
        setFaceClosingForDock(false)
        runDeckDockRotateReveal()
      }, PROFILE_DECK_FACE_CLOSE_BEFORE_DOCK_MS)
      return () => window.clearTimeout(id)
    }

    setMotionDocked(true)
    setFaceClosingForDock(false)
  }, [docked])

  return (
    <div
      className="profile-deck-wrap"
      style={
        {
          '--psd-doc-w': String(docW),
          '--psd-doc-h': String(docH),
          '--profile-deck-rotate-origin-x': `${PROFILE_DECK_FOLDER_BOTTOM_ORIGIN.xPct}%`,
          '--profile-deck-rotate-origin-y': `${PROFILE_DECK_FOLDER_BOTTOM_ORIGIN.yPct}%`,
        } as CSSProperties
      }
    >
      <div
        className={`profile-deck-motion${motionDocked ? ' profile-deck-motion--docked' : ''}`}
      >
        <div
          className={`profile-deck-stage${motionDocked ? ' profile-deck-stage--docked' : ''}${motionDocked && deckDockReveal ? ' profile-deck-stage--dock-reveal' : ''}${motionDocked && !innerCard01Settled ? ' profile-deck-stage--inner-card-01-intro' : ''}${innerCard01Settled ? ' profile-deck-stage--inner-card-01-settled' : ''}${innerCard01FloatReady ? ' profile-deck-stage--inner-card-01-float-ready' : ''}${innerCard02FloatReady ? ' profile-deck-stage--inner-card-02-float-ready' : ''}${folderFaceOpen ? ' profile-deck-stage--folder-face-open' : ''}${faceClosingForDock ? ' profile-deck-stage--folder-face-closing' : ''}`}
          onPointerDown={(event) => {
            if (!motionDocked) event.stopPropagation()
          }}
        >
          {PROFILE_DECK_LAYER_ORDER.map((key, index) => {
            const isInnerCard = INNER_CARD_KEYS.has(key)
            const layerStyle = {
              ...layerCssVars(PROFILE_DECK_LAYERS[key]),
              zIndex: index + 1,
            }

            if (key === 'folderFace') {
              return (
                <div
                  key={key}
                  className="profile-deck-layer profile-deck-layer--tilt-minus-2 profile-deck-layer--folder-face-slot"
                  style={layerStyle}
                >
                  <div
                    className={`profile-deck-layer__raster profile-deck-layer--folder-face${folderFaceOpen ? ' profile-deck-layer--folder-face--open' : ''}`}
                  >
                    <img className="profile-deck-cover" src={LAYER_SRC.folderFace} alt="" draggable={false} />
                    <img className="profile-deck-lining" src={folderBottomUrl} alt="" draggable={false} />
                  </div>
                </div>
              )
            }

            return (
              <div
                key={key === 'innerCard01' ? `innerCard01-${homeIntroKey}` : key}
                className={`profile-deck-layer${key === 'innerCard01' ? ' profile-deck-layer--inner-card-01' : ''}${LAYER_TILT_MINUS_2.has(key) ? ' profile-deck-layer--tilt-minus-2' : ''}${LAYER_TILT_MINUS_1.has(key) ? ' profile-deck-layer--tilt-minus-1' : ''}${LAYER_TILT_PLUS_1.has(key) ? ' profile-deck-layer--tilt-plus-1' : ''}${isInnerCard ? ' profile-deck-layer--inner-card' : ''}`}
                style={layerStyle}
                onAnimationEnd={key === 'innerCard01' ? finishInnerCard01Intro : undefined}
                role={motionDocked && isInnerCard ? 'button' : undefined}
                tabIndex={motionDocked && isInnerCard ? 0 : undefined}
                aria-label={motionDocked && isInnerCard ? 'Expand profile folder' : undefined}
                onClick={() => {
                  if (motionDocked && isInnerCard) onUndock?.()
                }}
                onKeyDown={(event) => {
                  if (!motionDocked || !isInnerCard) return
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onUndock?.()
                  }
                }}
              >
                <img
                  className="profile-deck-layer__raster pointer-events-none"
                  src={LAYER_SRC[key]}
                  alt=""
                  draggable={false}
                />
                {key === 'innerCard01' && !docked && innerCard01FloatReady && <WechatContact />}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
