import { useEffect, useRef, useState } from 'react'
import { volumeNumberForProjectId } from '../../data/portfolioProjects'
import DrawerMiniFolder from './DrawerMiniFolder'
import {
  DRAWER_FOLDER_HOLD_MS,
  DRAWER_FOLDER_LIFT_MS,
  DRAWER_FOLDER_SINK_MS,
  DRAWER_FOLDER_SLOTS,
  drawerFolderY,
} from './drawerFolderLayout'

interface DrawerFolderStackProps {
  doorPull: number
  doorOpen: boolean
  onFolderCloseComplete?: () => void
  onFoldersReady?: () => void
}

export default function DrawerFolderStack({
  doorPull,
  doorOpen,
  onFolderCloseComplete,
  onFoldersReady,
}: DrawerFolderStackProps) {
  const [liftMs, setLiftMs] = useState(0)
  const [sinkMs, setSinkMs] = useState(0)
  const onCloseCompleteRef = useRef(onFolderCloseComplete)
  onCloseCompleteRef.current = onFolderCloseComplete

  const fullyOpen = doorOpen && doorPull >= 1
  const closing = !doorOpen && doorPull > 0

  useEffect(() => {
    if (!fullyOpen && !closing) {
      setLiftMs(0)
      setSinkMs(0)
      return
    }

    // Freeze the lift on a manual close so even a partial wave reverses smoothly.
    const duration = closing ? DRAWER_FOLDER_SINK_MS : DRAWER_FOLDER_LIFT_MS
    const setElapsed = closing ? setSinkMs : setLiftMs
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const elapsed = Math.min(duration, Math.max(0, now - start))
      setElapsed(elapsed)
      if (elapsed < duration) frame = requestAnimationFrame(tick)
      else if (closing) onCloseCompleteRef.current?.()
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [fullyOpen, closing])

  const lifted = fullyOpen && liftMs >= DRAWER_FOLDER_LIFT_MS
  useEffect(() => {
    if (!lifted || !onFoldersReady) return
    const timer = window.setTimeout(onFoldersReady, DRAWER_FOLDER_HOLD_MS)
    return () => window.clearTimeout(timer)
  }, [lifted, onFoldersReady])

  return (
    <g className="drawer-folders-layer" aria-hidden={doorPull < 0.05}>
      {DRAWER_FOLDER_SLOTS.map((slot, index) => (
        <foreignObject
          key={slot.id}
          x={slot.x}
          y={drawerFolderY(index, liftMs, sinkMs)}
          width={slot.width}
          height={slot.height}
          className="drawer-folder-slot"
          xmlns="http://www.w3.org/1999/xhtml"
        >
          <div className="drawer-folder-slot-hit">
            <DrawerMiniFolder
              name={slot.name}
              projectId={slot.id}
              volumeNumber={volumeNumberForProjectId(slot.id)}
              stackIndex={index}
              width={slot.width}
              rotateX={slot.rotateX}
              scale={slot.scale}
              isLast={index === DRAWER_FOLDER_SLOTS.length - 1}
            />
          </div>
        </foreignObject>
      ))}
    </g>
  )
}
