import {
  designPx,
  FOLDER_DESIGN,
  INNER_CARDS,
  SPREAD_PROMOTE,
  type InnerPocketCardDef,
  innerCardPeekYForPose,
  innerCardPocketRestRotate,
  innerCardSize,
} from '../config/folderDesign'
import type { SpreadCardLayout } from './innerCardSpread'

export type PocketCardMeasure = {
  x: number
  y: number
  rotate: number
  width: number
  height: number
}

/** App/page host center — matches user-facing “页面中心” inside the phone shell. */
export function pageCenterFromElement(el: HTMLElement): { x: number; y: number } {
  const rect = el.getBoundingClientRect()
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  }
}

export function spreadClusterOriginFromHost(hostEl: HTMLElement): { x: number; y: number } {
  const rect = hostEl.getBoundingClientRect()
  const dvh = window.innerHeight * 0.01
  const topInset = Math.min(Math.max(148, 24 * dvh), rect.height * 0.38)
  const bottomInset = Math.min(Math.max(72, 11 * dvh), rect.height * 0.2)
  const bandHeight = Math.max(0, rect.height - topInset - bottomInset)
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + topInset + bandHeight / 2,
  }
}

export function rotationDegFromTransform(transform: string): number {
  if (!transform || transform === 'none') return 0
  const raw = transform.startsWith('matrix3d(')
    ? transform.slice(9, -1).split(',').map((s) => parseFloat(s.trim()))
    : transform.startsWith('matrix(')
      ? transform.slice(7, -1).split(',').map((s) => parseFloat(s.trim()))
      : null
  if (!raw || raw.length < 2) return 0
  const a = raw[0]
  const b = raw.length > 1 ? raw[1] : 0
  return (Math.atan2(b, a) * 180) / Math.PI
}

/** Pocket cards inside an open folder → spread-cluster local coords. */
export function pocketCardsClusterLocal(
  folderEl: HTMLElement,
  clusterOrigin: { x: number; y: number },
  pocketPinOffsetY = 0,
  folderShiftY = 0,
  /** Mirrored folder: same poses rotated 180° (bottom-right pivot, fan to the left). */
  mirrored = false,
  cards: readonly InnerPocketCardDef[] = INNER_CARDS,
): PocketCardMeasure[] {
  const rect = folderEl.getBoundingClientRect()
  const scale = rect.width / FOLDER_DESIGN.width
  const { width: cardWidth, height: cardHeight } = innerCardSize(scale)
  const folderTop = rect.top + folderShiftY
  const pocketBottom = folderTop + rect.height * (1 - 16 / FOLDER_DESIGN.height)
  const pocketCenterX = rect.left + rect.width / 2
  const side = mirrored ? -1 : 1

  return cards.map((card) => {
    /** Peek height is mirror-symmetric, so it always uses the unmirrored angle. */
    const restRotate = innerCardPocketRestRotate(card.rotate)
    const peekY = innerCardPeekYForPose(cardWidth, cardHeight, restRotate, scale)
    const anchorX =
      pocketCenterX + side * designPx(FOLDER_DESIGN.innerCardPocketAnchorX + card.x, scale)
    const pivotY =
      pocketBottom +
      peekY +
      designPx(FOLDER_DESIGN.innerCardPocketAnchorY + card.y, scale)
    const rad = (side * restRotate * Math.PI) / 180
    const sin = Math.sin(rad)
    const cos = Math.cos(rad)
    const offsetX = side * (cardWidth / 2)
    const offsetY = -cardHeight / 2
    const centerX = anchorX + offsetX * cos - offsetY * sin
    const centerY = pivotY + offsetX * sin + offsetY * cos + pocketPinOffsetY
    return {
      x: centerX - clusterOrigin.x,
      y: centerY - clusterOrigin.y,
      rotate: side * restRotate,
      width: cardWidth,
      height: cardHeight,
    }
  })
}

export type ScreenFixedPose = {
  left: number
  top: number
  rotate: number
  /** Painted layout size when lifted to `position: fixed` (includes folder scale). */
  width?: number
  height?: number
}

/** Uniform scale from a CSS transform matrix (handles flipped stack layers). */
export function elementUniformScale(el: HTMLElement): number {
  const transform = getComputedStyle(el).transform
  if (!transform || transform === 'none') return 1
  const raw = transform.startsWith('matrix3d(')
    ? transform.slice(9, -1).split(',').map((s) => parseFloat(s.trim()))
    : transform.startsWith('matrix(')
      ? transform.slice(7, -1).split(',').map((s) => parseFloat(s.trim()))
      : null
  if (!raw || raw.length < 2) return 1
  return Math.hypot(raw[0], raw[1])
}

export function pocketCardVisualBoxSize(el: HTMLElement): { width: number; height: number } {
  const folder = el.closest<HTMLElement>('[data-purpose="contact-card"]')
  const parentU = folder ? elementUniformScale(folder) : 1
  const localU = elementUniformScale(el)
  const u = parentU * localU
  return {
    width: el.offsetWidth * u,
    height: el.offsetHeight * u,
  }
}

/** End pose: card centers on page pivot with a loose, deliberately uneven pile. */
export function centerSpinSettledPoses(
  from: ScreenFixedPose[],
  pivot: { x: number; y: number },
  cardWidth: number,
  cardHeight: number,
  faceScale: number,
  rotateDeg: number = SPREAD_PROMOTE.centerRotateDeg,
  /** Mirrored folder: the pile is the mirror image of the unmirrored one. */
  mirrored = false,
  fan: ReadonlyArray<{ readonly x: number; readonly y: number; readonly rotate: number }> =
    SPREAD_PROMOTE.centerSpinFan,
): ScreenFixedPose[] {
  const side = mirrored ? -1 : 1
  const retain = SPREAD_PROMOTE.centerSpinPocketRotateRetain
  const avgUpright =
    from.length > 0
      ? from.reduce((sum, pose) => sum + pose.rotate + rotateDeg, 0) / from.length
      : rotateDeg

  return from.map((pose, i) => {
    const slot = fan[i] ?? fan[Math.min(i, fan.length - 1)]
    const ox = side * designPx(slot.x, faceScale)
    const oy = designPx(slot.y, faceScale)
    const tilt = side * ('rotate' in slot ? slot.rotate : 0)
    const upright = pose.rotate + rotateDeg
    const blendedUpright = avgUpright + (upright - avgUpright) * retain
    return {
      left: pivot.x + ox - cardWidth / 2,
      top: pivot.y + oy - cardHeight / 2,
      rotate: blendedUpright + tilt,
    }
  })
}

export function spreadLayoutScreenFixed(
  layout: Pick<SpreadCardLayout, 'x' | 'y' | 'rotate'>,
  clusterOrigin: { x: number; y: number },
  cardWidth: number,
  cardHeight: number,
  faceScale: number,
): ScreenFixedPose {
  const cx = clusterOrigin.x + designPx(layout.x, faceScale)
  const cy = clusterOrigin.y + designPx(layout.y, faceScale)
  return {
    left: cx - cardWidth / 2,
    top: cy - cardHeight / 2,
    rotate: layout.rotate,
  }
}

export function pocketScreenFixedPoses(
  folderEl: HTMLElement,
  clusterOrigin: { x: number; y: number },
  pocketPinOffsetY = 0,
  folderShiftY = 0,
  mirrored = false,
  cards: readonly InnerPocketCardDef[] = INNER_CARDS,
): ScreenFixedPose[] {
  return pocketCardsClusterLocal(
    folderEl,
    clusterOrigin,
    pocketPinOffsetY,
    folderShiftY,
    mirrored,
    cards,
  ).map((p) => ({
    left: clusterOrigin.x + p.x - p.width / 2,
    top: clusterOrigin.y + p.y - p.height / 2,
    rotate: p.rotate,
    width: p.width,
    height: p.height,
  }))
}
