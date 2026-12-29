import { animate, cubicBezier } from 'framer-motion'
import { FOLDER_DESIGN } from '../config/folderDesign'

export const CABINET_EXIT_DURATION_MS = 600
/** Match cabinet fade so float + gather finish together. */
export const CABINET_EXIT_EASE = [0.22, 0, 0.15, 1] as const
/** Move drawer pile to viewport center as one group. */
export const FOLDER_CENTER_GATHER_DURATION_MS = CABINET_EXIT_DURATION_MS
/**
 * Max size multiplier at viewport center on wide screens.
 * Actual mult is clamped by {@link computeResponsiveCenterGatherSizeMult}.
 */
export const FOLDER_CENTER_GATHER_SIZE_MULT_MAX = 1.3

const GATHER_VIEWPORT_PAD_X = 16
const GATHER_VIEWPORT_PAD_Y = 20
/** Bias gathered pile downward so it clears the home hero / years line. */
const GATHER_CENTER_OFFSET_Y = 44
/** Brief pause between the group motion and the staggered motion, in both directions. */
export const FOLDER_CENTER_HOLD_AFTER_GATHER_MS = 48
/** Keep the brisk initial cadence and spend the extra time on the last few landings. */
const MORPH_FOLDER_STAGGER_MS = 40
const MORPH_FOLDER_ITEM_MS = 200
const MORPH_EASE_OUT_MS = 200
/** Number of folders shared by the drawer and the list transition. */
export const MORPH_FOLDER_COUNT = 16

export const DRAWER_MORPH_LAYOUT = {
  rotateX: -40,
  scale: 0.98,
  perspective: 500,
  transformOriginY: 100,
  liftY: -10,
} as const

export const STACK_MORPH_LAYOUT = {
  rotateX: -40,
  scale: 0.965,
  perspective: 1200,
  transformOriginY: 0,
  liftY: 0,
} as const

export interface FolderLayoutSnapshot {
  left: number
  top: number
  width: number
  height: number
  rotateX: number
  scale: number
  perspective: number
  transformOriginY: number
  liftY: number
}

export function smoothstep(t: number) {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

export function computeViewportGatherShift(targets: FolderLayoutSnapshot[]) {
  const cluster = folderClusterCenter(targets)
  const { x: midX, y: midY } = viewportCenter()
  return { dx: midX - cluster.x, dy: midY - cluster.y + GATHER_CENTER_OFFSET_Y }
}

export function folderClusterBounds(targets: FolderLayoutSnapshot[]) {
  if (targets.length === 0) {
    return { left: 0, top: 0, width: 0, height: 0 }
  }

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  for (const target of targets) {
    minX = Math.min(minX, target.left)
    minY = Math.min(minY, target.top)
    maxX = Math.max(maxX, target.left + target.width)
    maxY = Math.max(maxY, target.top + target.height)
  }

  return {
    left: minX,
    top: minY,
    width: maxX - minX,
    height: maxY - minY,
  }
}

export function folderClusterBoundsAfterSizeMult(
  targets: FolderLayoutSnapshot[],
  sizeMult: number,
) {
  const scaled = targets.map((target) => scaleFolderSnapshotFromCenter(target, sizeMult))
  return folderClusterBounds(scaled)
}

export function viewportGatherAvailSize() {
  const viewport = window.visualViewport
  const width = viewport?.width ?? window.innerWidth
  const height = viewport?.height ?? window.innerHeight

  return {
    width: width - GATHER_VIEWPORT_PAD_X * 2,
    height: height - GATHER_VIEWPORT_PAD_Y * 2,
  }
}

/** Fit centered pile inside the viewport; never exceeds FOLDER_CENTER_GATHER_SIZE_MULT_MAX. */
export function computeResponsiveCenterGatherSizeMult(
  targets: FolderLayoutSnapshot[],
  maxMult = FOLDER_CENTER_GATHER_SIZE_MULT_MAX,
) {
  if (targets.length === 0 || maxMult <= 1) return 1

  const shift = computeViewportGatherShift(targets)
  const centered = translateFolderTargets(targets, shift.dx, shift.dy)
  const avail = viewportGatherAvailSize()

  const fits = (mult: number) => {
    const bounds = folderClusterBoundsAfterSizeMult(centered, mult)
    return bounds.width <= avail.width && bounds.height <= avail.height
  }

  if (fits(maxMult)) return maxMult

  let lo = 1
  let hi = maxMult
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2
    if (fits(mid)) lo = mid
    else hi = mid
  }

  return lo
}

/** Grow layout box from its center (keeps DRAWER_MORPH_LAYOUT.scale for 3D only). */
export function scaleFolderSnapshotFromCenter(
  snapshot: FolderLayoutSnapshot,
  sizeMult: number,
): FolderLayoutSnapshot {
  if (sizeMult === 1) return snapshot

  const cx = snapshot.left + snapshot.width / 2
  const cy = snapshot.top + snapshot.height / 2
  const width = snapshot.width * sizeMult
  const height = snapshot.height * sizeMult

  return {
    ...snapshot,
    left: cx - width / 2,
    top: cy - height / 2,
    width,
    height,
  }
}

/** Rigid group translate toward viewport center (single dx/dy for every folder). */
export function lerpFolderGatherShift(
  from: FolderLayoutSnapshot,
  dx: number,
  dy: number,
  t: number,
  sizeMult = FOLDER_CENTER_GATHER_SIZE_MULT_MAX,
) {
  // The shared timeline already applies the easing curve.
  const mul = lerp(1, sizeMult, t)
  const cx = from.left + from.width / 2 + dx * t
  const cy = from.top + from.height / 2 + dy * t
  const width = from.width * mul
  const height = from.height * mul

  return {
    ...from,
    left: cx - width / 2,
    top: cy - height / 2,
    width,
    height,
  }
}

/** A cubic delay spaces out later arrivals without an idle pause at the end. */
export function morphProgressForIndex(stackMs: number, index: number, count: number) {
  const orderFromBottom = count - 1 - index
  const rank = count > 1 ? orderFromBottom / (count - 1) : 1
  const extraMs = MORPH_EASE_OUT_MS * rank ** 3
  // Split the slowdown between a later start and a longer glide. The pose eases once.
  const startMs = orderFromBottom * MORPH_FOLDER_STAGGER_MS + (count > 1 ? extraMs / 2 : 0)
  const endMs = orderFromBottom * MORPH_FOLDER_STAGGER_MS + MORPH_FOLDER_ITEM_MS + extraMs
  return Math.min(1, Math.max(0, (stackMs - startMs) / (endMs - startMs)))
}

/** Stack tab order: lower folders sit in front of the ones above. */
export function stackZIndexForIndex(index: number) {
  return index + 1
}

/** 1-based stack layer: odd layers normal, even layers mirrored horizontally. */
export function stackLayerHorizontallyFlipped(index: number) {
  return index % 2 === 1
}

/** Stack tab order throughout morph — no in-flight z-index boost. */
export function morphZIndexForIndex(index: number, _count: number, _localT: number, base = 300) {
  return base + stackZIndexForIndex(index)
}

/** Apply morph layout on overlay clones (imperative — avoids per-frame React renders). */
export function applyMorphCloneFrame(
  cloneEl: HTMLElement,
  folderEl: HTMLElement,
  layout: FolderLayoutSnapshot,
) {
  // Keep the artwork at design size. Resizing its CSS box would reflow every SVG and label.
  const sx = layout.width / FOLDER_DESIGN.width
  const sy = layout.height / FOLDER_DESIGN.height
  cloneEl.style.transform = `translate3d(${layout.left}px, ${layout.top}px, 0) scale(${sx}, ${sy})`

  // Compensate the local perspective for the outer Y scale so the projected corners still match.
  folderEl.style.transform = `translateY(${layout.liftY}%) perspective(${layout.perspective / sy}px) rotateX(${layout.rotateX}deg) scale(${layout.scale})`
  folderEl.style.transformOrigin = `50% ${layout.transformOriginY}%`
}

export function folderClusterCenter(targets: FolderLayoutSnapshot[]) {
  if (targets.length === 0) return { x: 0, y: 0 }

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  for (const target of targets) {
    minX = Math.min(minX, target.left)
    minY = Math.min(minY, target.top)
    maxX = Math.max(maxX, target.left + target.width)
    maxY = Math.max(maxY, target.top + target.height)
  }

  return { x: (minX + maxX) / 2, y: (minY + maxY) / 2 }
}

export function translateFolderTargets(
  targets: FolderLayoutSnapshot[],
  dx: number,
  dy: number,
): FolderLayoutSnapshot[] {
  return targets.map((target) => ({
    ...target,
    left: target.left + dx,
    top: target.top + dy,
  }))
}

export function viewportCenter() {
  const viewport = window.visualViewport
  if (!viewport) {
    return { x: window.innerWidth / 2, y: window.innerHeight / 2 }
  }

  return {
    x: viewport.offsetLeft + viewport.width / 2,
    y: viewport.offsetTop + viewport.height / 2,
  }
}

export function lerpFolderLayout(from: FolderLayoutSnapshot, to: FolderLayoutSnapshot, t: number) {
  const u = smoothstep(t)
  const originU = smoothstep(t * 2.2)

  const fromCx = from.left + from.width / 2
  const fromCy = from.top + from.height / 2
  const toCx = to.left + to.width / 2
  const toCy = to.top + to.height / 2

  const width = lerp(from.width, to.width, u)
  const height = lerp(from.height, to.height, u)
  const cx = lerp(fromCx, toCx, u)
  const cy = lerp(fromCy, toCy, u)

  return {
    left: cx - width / 2,
    top: cy - height / 2,
    width,
    height,
    rotateX: lerp(from.rotateX, to.rotateX, u),
    scale: lerp(from.scale, to.scale, u),
    perspective: lerp(from.perspective, to.perspective, u),
    transformOriginY: lerp(from.transformOriginY, to.transformOriginY, originU),
    liftY: lerp(from.liftY, to.liftY, u),
  }
}

export function measureStackFolderTargets(count: number): FolderLayoutSnapshot[] {
  const wrappers = document.querySelectorAll<HTMLElement>('#cards-stack .elastic-folder-wrapper')
  const targets: FolderLayoutSnapshot[] = []

  for (const wrapper of Array.from(wrappers).slice(0, count)) {
    const card = wrapper.querySelector<HTMLElement>('[data-purpose="contact-card"]')
    if (!card) continue

    const rect = wrapper.getBoundingClientRect()

    targets.push({
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      ...STACK_MORPH_LAYOUT,
    })
  }

  return targets
}

const gatherEase = cubicBezier(...CABINET_EXIT_EASE)
const stackStartMs = FOLDER_CENTER_GATHER_DURATION_MS + FOLDER_CENTER_HOLD_AFTER_GATHER_MS

/** One clock drives the cabinet fade, group motion and individual folder poses. */
export function runFolderMorph(
  count: number,
  returning: boolean,
  draw: (gather: number, stackMs: number, elapsedMs: number) => void,
  onComplete: () => void,
) {
  const stackDurationMs = Math.max(0, count - 1) * MORPH_FOLDER_STAGGER_MS
    + MORPH_FOLDER_ITEM_MS + MORPH_EASE_OUT_MS
  const endMs = stackStartMs + stackDurationMs
  const render = (ms: number) => {
    const gather = gatherEase(Math.min(1, ms / FOLDER_CENTER_GATHER_DURATION_MS))
    draw(gather, Math.max(0, ms - stackStartMs), Math.abs(ms - start))
  }

  const start = returning ? endMs : 0
  const end = returning ? 0 : endMs
  render(start)
  return animate(start, end, {
    duration: endMs / 1000,
    ease: 'linear',
    onUpdate: render,
    onComplete,
  })
}
