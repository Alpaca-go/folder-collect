import { FOLDER_DESIGN } from '../../config/folderDesign'
import { contacts, type Contact } from '../../data/contacts'
import { lerp, MORPH_FOLDER_COUNT, smoothstep } from '../../utils/folderMorph'
import { DRAWER_BOTTOM } from './cabinet2Layout'

const FOLDER_ASPECT = FOLDER_DESIGN.height / FOLDER_DESIGN.width
const DRAWER_STACK_OVERLAP_RATIO = 178 / FOLDER_DESIGN.width
/** Extra overlap between tabs while keeping the front folder anchored at the drawer lip. */
const DRAWER_STACK_TIGHTEN_PX = 12
const DRAWER_FOLDER_WIDTH_RATIO = 0.88
/** Side inset vs drawer floor width — baked into layout so size never jumps with door state. */
const WIDTH_PADDING = DRAWER_FOLDER_WIDTH_RATIO * 0.95
const FOLDER_SCALE = 0.98
const FOLDER_ROTATE_X = -40
const DRAWER_TOP_PAD = -6
const DRAWER_BOTTOM_PAD = 46
/** Extra shift toward drawer back (smaller y = up / deeper inside). */
const STACK_VERTICAL_NUDGE = -238
/** The lift starts once the drawer stops, then holds at the exact morph origin. */
const LIFT_OFFSET = 28
const LIFT_ITEM_MS = 150
const LIFT_STAGGER_MS = 30
export const DRAWER_FOLDER_HOLD_MS = 120
const SINK_OFFSET = 36
const SINK_ITEM_MS = 165
const SINK_STAGGER_MS = 16

function drawerWidthAtDepth(t: number) {
  const backW = DRAWER_BOTTOM[3].x - DRAWER_BOTTOM[0].x
  const frontW = DRAWER_BOTTOM[2].x - DRAWER_BOTTOM[1].x
  return lerp(backW, frontW, t)
}

function drawerCenterXAtDepth(t: number) {
  const backL = DRAWER_BOTTOM[0].x
  const backR = DRAWER_BOTTOM[3].x
  const frontL = DRAWER_BOTTOM[1].x
  const frontR = DRAWER_BOTTOM[2].x
  return lerp((backL + backR) / 2, (frontL + frontR) / 2, t)
}

export interface DrawerFolderSlot {
  id: string
  name: string
  x: number
  /** Target Y on drawer-bottom plane (local 13 → back, 276 → front). */
  y: number
  width: number
  height: number
  rotateX: number
  scale: number
  zIndex: number
}

/** Vertical stack filling drawer floor from back (top) to front (door). */
function layoutDrawerFolders(contacts: Contact[]): DrawerFolderSlot[] {
  const count = Math.min(contacts.length, MORPH_FOLDER_COUNT)
  if (count === 0) return []

  const floorBackY = DRAWER_BOTTOM[0].y
  const drawerTop = floorBackY + DRAWER_TOP_PAD
  const drawerBottom = DRAWER_BOTTOM[1].y - DRAWER_BOTTOM_PAD
  const backDepth = 0.35
  const frontDepth = 0.86

  const slots: DrawerFolderSlot[] = []

  for (let i = 0; i < count; i++) {
    const depth = count === 1 ? 0.75 : backDepth + ((frontDepth - backDepth) * i) / (count - 1)
    const slotWidth = drawerWidthAtDepth(depth) * WIDTH_PADDING
    const slotHeight = slotWidth * FOLDER_ASPECT
    const centerX = drawerCenterXAtDepth(depth)

    slots.push({
      id: contacts[i].id,
      name: contacts[i].name,
      x: centerX - slotWidth / 2,
      y: drawerTop,
      width: slotWidth,
      height: slotHeight,
      rotateX: FOLDER_ROTATE_X,
      scale: FOLDER_SCALE,
      zIndex: i + 1,
    })
  }

  if (count === 1) {
    slots[0].y = drawerTop
    return slots
  }

  const lastHeight = slots[count - 1].height
  const spanNeeded = drawerBottom - drawerTop - lastHeight
  const sumExceptLast = slots.slice(0, -1).reduce((sum, slot) => sum + slot.height, 0)
  const defaultOverlap = slots[0].width * DRAWER_STACK_OVERLAP_RATIO
  const avgHeight = sumExceptLast / (count - 1)
  let overlap = (sumExceptLast - spanNeeded) / (count - 1)
  overlap = Math.max(avgHeight * 0.32, Math.min(defaultOverlap * 1.1, overlap))

  const tighten = Math.min(
    DRAWER_STACK_TIGHTEN_PX,
    Math.max(0, avgHeight - overlap - 10),
  )
  overlap += tighten

  let currentY = drawerTop
  for (let i = 0; i < count; i++) {
    slots[i].y = currentY
    if (i < count - 1) {
      currentY += slots[i].height - overlap
    }
  }

  if (tighten > 0) {
    const anchorShiftY = tighten * (count - 1)
    for (const slot of slots) {
      slot.y += anchorShiftY
    }
  }

  for (const slot of slots) {
    slot.y += STACK_VERTICAL_NUDGE
  }

  return slots
}

/** Identical slot order and geometry for the drawer and its premeasured overlay. */
export const DRAWER_FOLDER_SLOTS = layoutDrawerFolders(contacts)

const lastSlot = DRAWER_FOLDER_SLOTS.length - 1
export const DRAWER_FOLDER_LIFT_MS = lastSlot * LIFT_STAGGER_MS + LIFT_ITEM_MS
export const DRAWER_FOLDER_SINK_MS = lastSlot * SINK_STAGGER_MS + SINK_ITEM_MS

/** Lift from front to back. On cancellation, sink from each tab's current height. */
export function drawerFolderY(index: number, liftMs: number, sinkMs: number) {
  const liftStart = (lastSlot - index) * LIFT_STAGGER_MS
  const lift = smoothstep((liftMs - liftStart) / LIFT_ITEM_MS)
  const sink = Math.min(1, Math.max(0, (sinkMs - index * SINK_STAGGER_MS) / SINK_ITEM_MS))
  const offset = lerp(LIFT_OFFSET * (1 - lift), SINK_OFFSET, 1 - (1 - sink) ** 3)
  return DRAWER_FOLDER_SLOTS[index].y + offset
}

