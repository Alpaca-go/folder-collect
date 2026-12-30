import { useLayoutEffect, useMemo, useRef } from 'react'
import type { MotionValue } from 'framer-motion'
import { FOLDER_DESIGN } from '../../config/folderDesign'
import { contacts } from '../../data/contacts'
import { volumeNumberForProjectId } from '../../data/portfolioProjects'
import DrawerMiniFolder from './DrawerMiniFolder'
import { CABINET2_VIEW, DRAWER_TRAVEL_Y, folderClipRect } from './cabinet2Layout'
import { DRAWER_FOLDER_SLOTS as drawerFolders } from './drawerFolderLayout'
import {
  DRAWER_MORPH_LAYOUT,
  applyMorphCloneFrame,
  computeResponsiveCenterGatherSizeMult,
  computeViewportGatherShift,
  folderClusterBoundsAfterSizeMult,
  lerp,
  lerpFolderGatherShift,
  lerpFolderLayout,
  measureStackFolderTargets,
  morphProgressForIndex,
  morphZIndexForIndex,
  runFolderMorph,
  scaleFolderSnapshotFromCenter,
  smoothstep,
  translateFolderTargets,
} from '../../utils/folderMorph'

interface DrawerFolderMorphOverlayProps {
  mode: 'prepare' | 'opening' | 'returning' | 'idle'
  cabinetOpacity: MotionValue<number>
  onComplete: () => void
}

const openClip = folderClipRect(DRAWER_TRAVEL_Y)
const SCROLL_RETURN_MS = 700

function measureEndpoints(stackCount: number) {
  // The clip's top edge and width stay put as the door opens. Project the final
  // slots from the same SVG coordinates as the drawer, even while it is closed.
  const clip = document.querySelector('.drawer-folder-clip-mask-inner')?.getBoundingClientRect()
  if (!clip?.width) return null
  const unit = clip.width / CABINET2_VIEW.w
  const aperture = { top: clip.top, bottom: clip.top + openClip.height * unit }
  const drawer = drawerFolders.map(({ x, y, width, height }) => ({
    left: clip.left + x * unit,
    top: clip.top + y * unit,
    width: width * unit,
    height: height * unit,
    ...DRAWER_MORPH_LAYOUT,
  }))
  const stack = measureStackFolderTargets(stackCount)
  const scrollTop = document.querySelector('[data-purpose="files-scroll-container"]')?.scrollTop ?? 0
  if (stack.length !== stackCount) return null

  const shift = computeViewportGatherShift(drawer)
  const scale = computeResponsiveCenterGatherSizeMult(drawer)
  const hero = document.querySelector('.cabinet-home .cabinet-home-hero')?.getBoundingClientRect()
  if (hero) {
    const bounds = folderClusterBoundsAfterSizeMult(drawer, scale)
    const minShift = hero.bottom + 14 - bounds.top
    const maxShift = window.innerHeight - 12 - bounds.top - bounds.height
    shift.dy = Math.min(maxShift, Math.max(minShift, shift.dy))
  }
  const center = translateFolderTargets(drawer, shift.dx, shift.dy).map((target) =>
    scaleFolderSnapshotFromCenter(target, scale),
  )
  return { drawer, center, stack, shift, scale, unit, aperture, scrollTop }
}

export default function DrawerFolderMorphOverlay({
  mode,
  cabinetOpacity,
  onComplete,
}: DrawerFolderMorphOverlayProps) {
  const returning = mode === 'returning'
  const active = mode === 'opening' || returning
  const folders = returning ? contacts : drawerFolders
  const overlayRef = useRef<HTMLDivElement>(null)
  const cloneRefs = useRef<(HTMLDivElement | null)[]>([])
  const folderRefs = useRef<(HTMLDivElement | null)[]>([])
  const preparedLayout = useRef<ReturnType<typeof measureEndpoints>>(null)

  useLayoutEffect(() => {
    if (mode !== 'prepare') return
    preparedLayout.current = null
    const stack = document.querySelector('.folder-stack-measure-root')
    if (!stack) return
    const prepare = () => {
      preparedLayout.current = measureEndpoints(drawerFolders.length)
    }
    const observer = new ResizeObserver(prepare)
    observer.observe(stack)
    const stage = document.querySelector('.cabinet-raster-stage')
    if (stage) observer.observe(stage)
    const hero = document.querySelector('.cabinet-home .cabinet-home-hero')
    if (hero) observer.observe(hero)
    return () => observer.disconnect()
  }, [mode])

  useLayoutEffect(() => {
    if (!active) return
    const overlay = overlayRef.current
    const hero = document.querySelector<HTMLElement>('.cabinet-home .cabinet-home-hero')
    // Returning needs the live scroll position. Opening normally has no layout reads.
    let layout = (returning ? null : preparedLayout.current) ?? measureEndpoints(folders.length)
    if (!overlay || !layout) {
      // Always allow navigation if a layout is unavailable during a resize.
      cabinetOpacity.set(returning ? 1 : 0)
      onComplete()
      return
    }

    const measure = () => {
      if (hero) hero.style.removeProperty('translate')
      layout = measureEndpoints(folders.length) ?? layout
    }
    window.addEventListener('resize', measure)

    const draw = (gather: number, stackMs: number, elapsedMs: number) => {
      if (!layout) return
      const { drawer, center, stack, shift, scale, unit, aperture, scrollTop } = layout
      // Recover the captured scroll offset during the collapse, without jumping the live list.
      const rewind = smoothstep(elapsedMs / SCROLL_RETURN_MS)
      const offsetY = scrollTop * rewind
      if (hero && scrollTop) hero.style.translate = `0 ${offsetY - scrollTop}px`
      cabinetOpacity.set(1 - gather)
      // The door still occludes the stack through the first quarter of its lift.
      const clip = 1 - smoothstep((gather - 0.25) / 0.75)
      const top = aperture.top * clip
      const bottom = (window.innerHeight - aperture.bottom) * clip
      overlay.style.clipPath = gather === 1 ? 'none' : `inset(${top}px 0 ${bottom}px 0)`

      for (let i = 0; i < stack.length; i++) {
        const clone = cloneRefs.current[i]
        const folder = folderRefs.current[i]
        if (!clone || !folder) continue
        const slot = offsetY ? { ...stack[i], top: stack[i].top + offsetY } : stack[i]
        // List-only folders leave through the bottom as the drawer stack gathers.
        if (i >= drawer.length) {
          clone.style.opacity = String(1 - rewind)
          applyMorphCloneFrame(clone, folder, slot)
          continue
        }
        const pose = stackMs > 0
          ? lerpFolderLayout(center[i], slot, morphProgressForIndex(stackMs, i, drawer.length))
          : lerpFolderGatherShift(drawer[i], shift.dx, shift.dy, gather, scale)
        // The drawer's perspective is in SVG units. Blend to screen units as the stack lifts.
        if (gather < 1) pose.perspective *= lerp(unit, 1, gather)
        applyMorphCloneFrame(clone, folder, pose)
      }
    }

    const animation = runFolderMorph(drawerFolders.length, returning, draw, onComplete)
    return () => {
      animation.stop()
      if (hero) hero.style.removeProperty('translate')
      window.removeEventListener('resize', measure)
    }
  }, [active, returning, cabinetOpacity, folders, onComplete])

  const clones = useMemo(
    () =>
      folders.map(({ id, name }, index) => (
        <div
          key={id}
          ref={(el) => {
            cloneRefs.current[index] = el
          }}
          className="drawer-folder-morph-clone"
          style={{
            width: FOLDER_DESIGN.width,
            height: FOLDER_DESIGN.height,
            zIndex: morphZIndexForIndex(index, folders.length, 0),
          }}
        >
          <DrawerMiniFolder
            morphOverlay
            folderRootRef={(el) => {
              folderRefs.current[index] = el
            }}
            name={name}
            projectId={id}
            volumeNumber={volumeNumberForProjectId(id)}
            stackIndex={index}
            width={FOLDER_DESIGN.width}
            {...DRAWER_MORPH_LAYOUT}
            isLast={index === folders.length - 1}
          />
        </div>
      )),
    [folders],
  )

  return (
    <div
      ref={overlayRef}
      className="drawer-folder-morph-overlay"
      data-active={active || undefined}
      aria-hidden="true"
    >
      {active && clones}
    </div>
  )
}
