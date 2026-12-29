export const FOLDER_DESIGN = {
  width: 352,
  height: 232,
  tabHitHeight: 72,
  labelTop: 14,
  labelLeft: 18,
  labelFontSize: 14.5,
  stackOverlap: 160,
  stackBottomTrim: 170,
  /** Card width = folder width × ratio; height = width × heightPerWidth (2:3 portrait). */
  innerCardWidthOfFolder: 0.52,
  innerCardHeightPerWidth: 1.5,
  /** Visible strip above pocket floor when folder is open (design px @ folder width). */
  innerCardPeekVisibleHeight: 200,
  /** Bottom-right fan pivot: offset right from folder center (design px @ folder width). */
  innerCardPocketAnchorX: 115,
  /** Nudge pocket fan down from floor line (design px @ folder width; positive = lower). */
  innerCardPocketAnchorY: 295,
  /** Portrait card laid horizontal in pocket (deg); fan offsets in INNER_CARDS.rotate are added. */
  innerCardPocketBaseRotate: -90,
  /** Extra tuck (deg) on top of base before fan-in. */
  innerCardIntroRotateTuck: -34,
  innerCardInsetX: 8,
  innerCardRadius: 0,
  innerCardShadowY: 4,
  innerCardShadowBlur: 5,
  innerCardSkeletonPad: 14,
  innerCardSkeletonLinePrimary: 10,
  innerCardSkeletonLineSecondary: 8,
  innerCardSkeletonGap: 8,
  innerCardSkeletonBlockGap: 12,
  spreadCardHiddenY: 48,
  /** Extra slide into pocket on folder close (design px @ folder width). */
  innerCardCloseBuryExtra: 36,
} as const

/**
 * Pocket stack, painted back → front (fan offsets in design px @ folder width).
 *
 * Pivot: visual bottom-right at rest → element `transformOrigin: 0% 100%` (bottom-left).
 * `y` pushes a card deeper into the pocket, `dockOnly` cards stay tucked while the
 * folder is open and slide out behind the trio once it docks — so the spread leaves
 * with a loose nine-card stack instead of a tidy three-card fan.
 */
export const INNER_CARDS = [
  { rotate: -5, x: -11, y: 51, dockOnly: true },
  { rotate: -4, x: -4, y: 44, dockOnly: true },
  { rotate: 6, x: 3, y: 36, dockOnly: true },
  { rotate: 1, x: 10, y: 29, dockOnly: true },
  { rotate: 9, x: 17, y: 22, dockOnly: true },
  { rotate: 3, x: 23, y: 15, dockOnly: true },
  { rotate: 0, x: 0, y: 0 },
  { rotate: 5, x: 14, y: 0 },
  { rotate: 10, x: 28, y: 0 },
] as const

export type InnerPocketCardDef = {
  readonly rotate: number
  readonly x: number
  readonly y: number
  readonly dockOnly?: true
}

/** Second stack folder: nine pocket slots like folder 1; trio keeps mirrored-stack x nudge. */
export const SECOND_FOLDER_INNER_CARDS: readonly InnerPocketCardDef[] = [
  ...INNER_CARDS.slice(0, 6),
  { rotate: 0, x: -8, y: 0 },
  { rotate: 5, x: 6, y: 0 },
  { rotate: 10, x: 20, y: 0 },
]

/**
 * Fourth stack folder (fengtangtang, mirrored): eight pocket slots — drops deepest
 * dock-only card. The visible trio keeps the first folder's fan angles so all
 * three open-pocket cards stay equally exposed.
 */
export const FOURTH_FOLDER_INNER_CARDS: readonly InnerPocketCardDef[] = [
  { rotate: -6, x: -4, y: 44, dockOnly: true },
  { rotate: -4, x: 3, y: 36, dockOnly: true },
  { rotate: -2, x: 10, y: 29, dockOnly: true },
  { rotate: 0, x: 17, y: 22, dockOnly: true },
  { rotate: 2, x: 23, y: 15, dockOnly: true },
  { rotate: 0, x: 0, y: 0 },
  { rotate: 5, x: 14, y: 0 },
  { rotate: 10, x: 28, y: 0 },
]

/** Sixth stack folder (668, mirrored): same eight-pocket layout as fengtangtang. */
export const SIXTH_FOLDER_INNER_CARDS: readonly InnerPocketCardDef[] = FOURTH_FOLDER_INNER_CARDS

/** Six pocket slots (three dock-only + trio), e.g. zhongqiu 2026. */
export const SIX_FOLDER_INNER_CARDS: readonly InnerPocketCardDef[] =
  FOURTH_FOLDER_INNER_CARDS.slice(2)

/** Seven pocket slots (four dock-only + trio), e.g. yinyang zhima / laicai. */
export const SEVEN_FOLDER_INNER_CARDS: readonly InnerPocketCardDef[] =
  FOURTH_FOLDER_INNER_CARDS.slice(1)

/** Post-dive center pile tilts for eight-pocket folders (balanced CCW/CW). */
export const EIGHT_POCKET_CENTER_SPIN_FAN = [
  { x: -5, y: -4, rotate: 5 },
  { x: -1, y: -3, rotate: -5 },
  { x: 4, y: -2, rotate: 5.5 },
  { x: -3, y: -1, rotate: -5.5 },
  { x: 3, y: -2, rotate: 5 },
  { x: -1, y: 0, rotate: -5 },
  { x: 5, y: 1, rotate: 5.5 },
  { x: 1, y: 2, rotate: -5 },
] as const

export type CenterSpinFanSlot = {
  readonly x: number
  readonly y: number
  readonly rotate: number
}

export const SIX_POCKET_CENTER_SPIN_FAN: readonly CenterSpinFanSlot[] =
  EIGHT_POCKET_CENTER_SPIN_FAN.slice(0, 6)

export const SEVEN_POCKET_CENTER_SPIN_FAN: readonly CenterSpinFanSlot[] =
  EIGHT_POCKET_CENTER_SPIN_FAN.slice(0, 7)

/** @deprecated Use {@link EIGHT_POCKET_CENTER_SPIN_FAN}. */
export const FOURTH_FOLDER_CENTER_SPIN_FAN = EIGHT_POCKET_CENTER_SPIN_FAN

const EIGHT_POCKET_FOLDER_INDICES = new Set([3, 5, 7, 8, 10, 11, 14, 15, 16, 17, 18, 19])

export function centerSpinFanForFolderIndex(index: number): readonly CenterSpinFanSlot[] {
  if (index === 9) return SIX_POCKET_CENTER_SPIN_FAN
  if (index === 12 || index === 13) return SEVEN_POCKET_CENTER_SPIN_FAN
  if (EIGHT_POCKET_FOLDER_INDICES.has(index)) return EIGHT_POCKET_CENTER_SPIN_FAN
  return SPREAD_PROMOTE.centerSpinFan
}

export function innerCardsForFolderIndex(index: number): readonly InnerPocketCardDef[] {
  if (index === 1) return SECOND_FOLDER_INNER_CARDS
  if (index === 9) return SIX_FOLDER_INNER_CARDS
  if (EIGHT_POCKET_FOLDER_INDICES.has(index)) return FOURTH_FOLDER_INNER_CARDS
  if (index === 5) return SIXTH_FOLDER_INNER_CARDS
  if (index === 12 || index === 13) return SEVEN_FOLDER_INNER_CARDS
  return INNER_CARDS
}

/**
 * Open-pocket peek pose only. This is the sole scale-down for these folders —
 * artwork layout boxes keep their real PNG dimensions.
 */
const FOLDER_INNER_POCKET_PEEK_SCALE: Partial<Record<number, number>> = {
  4: 0.9,
  5: 0.9,
}

export function innerPocketPeekScaleForFolderIndex(index: number): number {
  return FOLDER_INNER_POCKET_PEEK_SCALE[index] ?? 1
}

/**
 * Per-layer height matching for the three cards that rotate out of the pocket.
 * Relative to the folder's base peek scale; pocket indices run back → front and
 * match the rendered heights of the first folder (Alex m.).
 */
const FOLDER_INNER_POCKET_PEEK_HEIGHT_FACTOR: Partial<
  Record<number, Readonly<Record<number, number>>>
> = {
  1: { 6: 1.03891, 7: 1.066, 8: 1.08782 },
  2: { 6: 0.97845, 7: 1.01018, 8: 1.04118 },
  3: { 5: 0.88961, 6: 0.92294, 7: 0.95519 },
  4: { 6: 0.97869, 7: 0.9998, 8: 1.02172 },
  5: { 5: 0.97129, 6: 0.99214, 7: 1.01393 },
}

export function innerPocketPeekScaleForCard(folderIndex: number, pocketIndex: number): number {
  const layerFactor = FOLDER_INNER_POCKET_PEEK_HEIGHT_FACTOR[folderIndex]?.[pocketIndex] ?? 1
  return innerPocketPeekScaleForFolderIndex(folderIndex) * layerFactor
}

export function innerPocketDockOnlyCount(cards: readonly InnerPocketCardDef[]): number {
  return cards.filter((card) => 'dockOnly' in card).length
}

export function innerPocketTrioCount(
  cards: readonly InnerPocketCardDef[] = INNER_CARDS,
): number {
  return cards.length - innerPocketDockOnlyCount(cards)
}

export function innerPocketSpreadCount(
  cards: readonly InnerPocketCardDef[] = INNER_CARDS,
): number {
  return cards.length + INNER_SPREAD_EXTRA_CARD_COUNT
}

/** Deeper cards revealed only while the folder is docked. */
export const INNER_DOCK_ONLY_COUNT = INNER_CARDS.filter((card) => 'dockOnly' in card).length

/** Deeper cards sliding out of the pocket once the folder starts its dock dive. */
export const INNER_DOCK_REVEAL = {
  delayBaseSec: 0.06,
  delayStepSec: 0.032,
  durationSec: 0.36,
  opacityDurationSec: 0.28,
  /** Close: deeper cards sink ahead of the trio so the tuck keeps its old length. */
  closeStaggerSec: 0.02,
} as const

/** Pocket cards rotate in one-by-one (seconds). */
export const INNER_CARD_INTRO = {
  rotateDelayBase: 0.1,
  rotateStaggerSec: 0.07,
  rotateDurationSec: 0.58,
  /** Punchy ease-out with a shorter tail so the whole move finishes quicker (open). */
  rotateEaseOpen: [0.1, 0.96, 0.48, 1] as const,
  rotateEaseClose: [0.42, 0, 0.16, 1] as const,
  rotateCloseDurationSec: 1.02,
  rotateCloseStaggerSec: 0.07,
  /** Fade / bury tail after the slowest card starts tucking. */
  rotateCloseTailSec: 0.32,
  /** Visible trio scale while the flap is open (1 = pocket layout size). */
  pocketOpenScale: 1.1,
} as const

/** When the slowest pocket tuck (rotate / bury) finishes — flap may close immediately after. */
export function innerCardPocketTuckDoneMs(
  cardCount: number = INNER_POCKET_TRIO_COUNT,
): number {
  const { rotateCloseDurationSec, rotateCloseStaggerSec } = INNER_CARD_INTRO
  const lastStartSec = Math.max(0, cardCount - 1) * rotateCloseStaggerSec
  return (lastStartSec + rotateCloseDurationSec) * 1000
}

/** Full pocket-out including opacity tail (not used to delay the flap). */
export function innerCardPocketCloseSpanMs(
  cardCount: number = INNER_POCKET_TRIO_COUNT,
): number {
  const tuckMs = innerCardPocketTuckDoneMs(cardCount)
  return tuckMs + INNER_CARD_INTRO.rotateCloseTailSec * 1000
}

/** Front flap tween (0.46s) + small settle before stack return. */
export const FLAP_CLOSE_SETTLE_MS = 480

/** Start closing the flap before the slowest tuck fully ends (overlap ms). */
export const INNER_CARD_FLAP_CLOSE_LEAD_MS = 720

export function innerCardPocketFlapStartMs(
  cardCount: number = INNER_POCKET_TRIO_COUNT,
): number {
  return Math.max(0, innerCardPocketTuckDoneMs(cardCount) - INNER_CARD_FLAP_CLOSE_LEAD_MS)
}

/** Every card living in the pocket — trio plus the deeper dock-only stack. */
export const INNER_POCKET_CARD_COUNT = INNER_CARDS.length

/** Cards in the visible front fan; deeper ones tuck first so the close keeps its timing. */
export const INNER_POCKET_TRIO_COUNT = INNER_POCKET_CARD_COUNT - INNER_DOCK_ONLY_COUNT

/** Extra stack revealed behind the pocket trio on dock. */
export const INNER_SPREAD_EXTRA_CARD_COUNT = 0

/** Pocket + extra cards animated into the spread fan. */
export const INNER_CARD_SPREAD_COUNT = INNER_POCKET_CARD_COUNT + INNER_SPREAD_EXTRA_CARD_COUNT

export const INNER_CARD_SPREAD = {
  rotateMin: -6,
  rotateMax: 6,
  offsetX: 12,
  offsetY: 10,
  delayBase: 0.22,
  delayStep: 0.05,
  delayJitter: 0.05,
  gatherDelayBase: 0,
  gatherDelayStep: 0.03,
  /** Front card in the fan (higher index) stays closer to stage center. */
  gatherCenterPullPerStep: 0.18,
  /** Symmetric horizontal cap (left/right of center). */
  gatherLeftReachRatio: 0.5,
  /** Rear stack card (index 0): tiny center bias. Design px @ card face scale. */
  stackRearNudgeX: 4,
  stackRearNudgeY: -4,
} as const

/** Spread promote: dock settle → pocket cards gather. */
export const SPREAD_PROMOTE = {
  /** Pause after the last preview card has turned out of the pocket. */
  previewHoldMs: 200,
  /** Let the pocket spring settle and the deepest cards clear the flap. */
  folderDockSettleMs: 600,
  /** Pocket cards rotate + center on page after dock settle (deg added to each card). */
  centerRotateDeg: 90,
  centerRotateDurationMs: 560,
  centerSpinStaggerSec: 0.02,
  /** Scale the cards settle at once they reach the page-center pile (1 = pocket size). */
  centerScale: 1.52,
  /**
   * After dock spin: how much each card keeps its pocket fan angle in the pile (0 = uniform upright).
   */
  centerSpinPocketRotateRetain: 0.12,
  /** Vertical drag (px) that flips the top card under the center pile. */
  pileSwitchDragPx: 48,
  /** How far above the pile the previous card starts before a down-swipe drops it in (px). */
  pilePrevDropPx: 150,
  /** How long that drop takes (ms) — time-driven so the beat stays the same at any drag speed. */
  pilePrevDropMs: 460,
  /** Docked center pile: darken cards under the top (brightness multiplier per layer). */
  pileStackDimStep: 0.028,
  pileStackDimMin: 0.84,
  /** Tap a pile card in `settled` → single-card focus at viewport center. */
  centerFocusScale: 1.88,
  centerFocusDurationSec: 0.48,
  pileFocusTapPx: 10,
  /** Black scrim over page + pile peers while one card is focused (0–1). */
  pileFocusMaskOpacity: 0.25,
  /**
   * Loose stack at page center after the spin (design px @ card face scale),
   * index-aligned with INNER_CARDS. `rotate` nudges the settled angle so no two
   * cards share an even fan step — the pocket fan itself stays untouched.
   */
  centerSpinFan: [
    { x: -5, y: -4, rotate: 5.5 },
    { x: -1, y: -3, rotate: -6 },
    { x: 4, y: -2, rotate: 5 },
    { x: -3, y: -1, rotate: -5.5 },
    { x: 3, y: -2, rotate: 6.5 },
    { x: -1, y: 0, rotate: -5 },
    { x: 5, y: 1, rotate: 4.5 },
    { x: 1, y: 2, rotate: -7 },
    { x: 6, y: 3, rotate: 6 },
  ] as const,
  extraInDurationMs: 420,
  /** Per-card delay step while extra cards animate in. */
  extraInStaggerMs: 80,
  /** Extra cards intro: start tighter, spring out to spread layout (0–1). */
  extraInClusterPull: 0.2,
  gatherDurationMs: 720,
  /** Spread retract + folder undock before stack close (matches gather). */
  undockDurationMs: 720,
} as const

export const designPx = (value: number, scale: number) => value * scale

export function innerCardSize(scale: number) {
  const width = designPx(FOLDER_DESIGN.width * FOLDER_DESIGN.innerCardWidthOfFolder, scale)
  const height = width * FOLDER_DESIGN.innerCardHeightPerWidth
  return { width, height }
}

export function innerCardPocketRestRotate(fanDeg: number) {
  return FOLDER_DESIGN.innerCardPocketBaseRotate + fanDeg
}

export function innerCardPocketIntroRotate() {
  return FOLDER_DESIGN.innerCardPocketBaseRotate + FOLDER_DESIGN.innerCardIntroRotateTuck
}

/** Skeleton / radius scale for a rendered card width (matches pocket `offsetWidth`). */
export function innerCardFaceScaleFromWidth(cardWidthPx: number) {
  return cardWidthPx / (FOLDER_DESIGN.width * FOLDER_DESIGN.innerCardWidthOfFolder)
}

/** Corner offsets (px) from bottom-left pivot (`transformOrigin: 0% 100%`). */
export function innerCardRotateBoundsBottomLeft(
  cardWidth: number,
  cardHeight: number,
  rotateDeg: number,
) {
  const rad = (rotateDeg * Math.PI) / 180
  const sin = Math.sin(rad)
  const cos = Math.cos(rad)
  const corners: [number, number][] = [
    [cardWidth, 0],
    [0, -cardHeight],
    [cardWidth, -cardHeight],
  ]
  let minY = 0
  let maxY = 0
  for (const [x, y] of corners) {
    const yp = -x * sin + y * cos
    minY = Math.min(minY, yp)
    maxY = Math.max(maxY, yp)
  }
  return { minY, maxY }
}

/**
 * Pocket cards use `bottom` on the floor line; positive `y` moves down.
 * Peek: only `innerCardPeekVisibleHeight` remains above the floor line.
 */
export function innerCardPeekY(cardHeight: number, scale: number) {
  const peekVisible = designPx(FOLDER_DESIGN.innerCardPeekVisibleHeight, scale)
  return Math.max(0, cardHeight - peekVisible)
}

export function innerCardPeekYForPose(
  cardWidth: number,
  cardHeight: number,
  rotateDeg: number,
  scale: number,
) {
  if (rotateDeg === 0) return innerCardPeekY(cardHeight, scale)
  const peekVisible = designPx(FOLDER_DESIGN.innerCardPeekVisibleHeight, scale)
  const rad = (rotateDeg * Math.PI) / 180
  const sideways = Math.abs(Math.cos(rad)) < 0.35
  const { minY } = innerCardRotateBoundsBottomLeft(cardWidth, cardHeight, rotateDeg)
  const extentAbove = -minY
  let peekY = extentAbove - peekVisible
  if (sideways) {
    peekY -= cardHeight * 0.45
  }
  return peekY
}

export function innerCardHiddenY(cardHeight: number, scale: number) {
  return innerCardPeekY(cardHeight, scale) + designPx(48, scale)
}

export function innerCardHiddenYForPose(
  cardWidth: number,
  cardHeight: number,
  rotateDeg: number,
  scale: number,
) {
  const { maxY } = innerCardRotateBoundsBottomLeft(cardWidth, cardHeight, rotateDeg)
  return innerCardPeekYForPose(cardWidth, cardHeight, rotateDeg, scale) + maxY + designPx(48, scale)
}

export const folderWidthRatio = (value: number) => `${(value / FOLDER_DESIGN.width) * 100}%`

export const folderHeightRatio = (value: number) => `${(value / FOLDER_DESIGN.height) * 100}%`

export const folderFontSize = (value: number) => `calc(100cqw * ${value / FOLDER_DESIGN.width})`

/**
 * Label inset for a mirrored folder — only the panel artwork is mirrored, so the label
 * simply moves to the opposite tab and keeps reading left-to-right.
 */
/** Portfolio folders (stack indices 0–13) use 15.5 design px labels (base + 2). */
const FOLDER_LABEL_FONT_SIZE_PORTFOLIO_COUNT = 14
const FOLDER_LABEL_FONT_SIZE_PORTFOLIO_EXTRA = 2

export function folderLabelFontSizeDesignPx(folderIndex: number): number {
  const extra =
    folderIndex < FOLDER_LABEL_FONT_SIZE_PORTFOLIO_COUNT
      ? FOLDER_LABEL_FONT_SIZE_PORTFOLIO_EXTRA
      : 0
  return FOLDER_DESIGN.labelFontSize + extra
}

export function folderStackLabelInset(flipped: boolean) {
  const inset = folderWidthRatio(FOLDER_DESIGN.labelLeft)
  if (!flipped) {
    return { left: inset, right: undefined, transform: undefined, transformOrigin: undefined }
  }
  return { left: undefined, right: inset, transform: undefined, transformOrigin: undefined }
}
