import { useLayoutEffect, useRef } from 'react'
import { SPREAD_PROMOTE } from '../config/folderDesign'

const MAX_ZOOM = 4

interface Point {
  x: number
  y: number
}

function clampOffset(offset: number, size: number, zoom: number) {
  const limit = size * (zoom - 1) / 2
  return Math.min(limit, Math.max(-limit, offset))
}

/** Only the photo moves. The card's own transform still belongs to the focus animation. */
export function useFocusedImageZoom(
  photoIndex: number | null,
  printScale: number,
  dismiss: () => void,
) {
  const surfaceRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)

  useLayoutEffect(() => {
    const surface = surfaceRef.current
    const image = imageRef.current
    if (photoIndex === null || !surface || !image) return

    const pointers = new Map<number, Point>()
    let zoom = 1
    let x = 0
    let y = 0
    let tap = false
    let center = { x: 0, y: 0 }
    let width = 0
    let height = 0

    function measure() {
      const [a, b] = pointers.values()
      return {
        x: b ? (a.x + b.x) / 2 : a.x,
        y: b ? (a.y + b.y) / 2 : a.y,
        distance: b ? Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) : 0,
      }
    }

    // Rebase when a finger joins or leaves so pinch can continue as a pan.
    function baseline() {
      return { ...measure(), zoom, offsetX: x, offsetY: y }
    }
    let start: ReturnType<typeof baseline>

    const down = (event: PointerEvent) => {
      if (event.button !== 0 || pointers.size >= 2) return
      surface.setPointerCapture(event.pointerId)
      if (!pointers.size) {
        const bounds = surface.getBoundingClientRect()
        center = { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 }
        width = image.offsetWidth * printScale
        height = image.offsetHeight * printScale
      }
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      tap = pointers.size === 1
      start = baseline()
    }

    const move = (event: PointerEvent) => {
      if (!pointers.has(event.pointerId)) return
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      const current = measure()
      if (Math.hypot(current.x - start.x, current.y - start.y) >= SPREAD_PROMOTE.pileFocusTapPx) {
        tap = false
      }
      if (start.distance) {
        zoom = Math.min(MAX_ZOOM, Math.max(1, start.zoom * current.distance / start.distance))
      }
      // Keep the same image point under the midpoint, even when both fingers move.
      const ratio = zoom / start.zoom
      x = clampOffset(current.x - center.x - (start.x - center.x - start.offsetX) * ratio, width, zoom)
      y = clampOffset(current.y - center.y - (start.y - center.y - start.offsetY) * ratio, height, zoom)
      image.style.transform = zoom === 1
        ? ''
        : `translate(${x / printScale}px, ${y / printScale}px) scale(${zoom})`
    }

    const finish = (event: PointerEvent) => {
      if (!pointers.delete(event.pointerId)) return
      if (pointers.size) {
        start = baseline()
        return
      }
      if (tap && event.type === 'pointerup') dismiss()
    }

    surface.addEventListener('pointerdown', down)
    surface.addEventListener('pointermove', move)
    surface.addEventListener('pointerup', finish)
    surface.addEventListener('pointercancel', finish)
    surface.addEventListener('lostpointercapture', finish)
    return () => {
      surface.removeEventListener('pointerdown', down)
      surface.removeEventListener('pointermove', move)
      surface.removeEventListener('pointerup', finish)
      surface.removeEventListener('pointercancel', finish)
      surface.removeEventListener('lostpointercapture', finish)
      const transform = image.style.transform
      image.style.transform = ''
      if (transform && image.isConnected) {
        image.animate([{ transform }, { transform: 'none' }], {
          duration: SPREAD_PROMOTE.centerFocusDurationSec * 1000,
          easing: 'cubic-bezier(0.33, 0, 0.18, 1)',
        })
      }
    }
  }, [photoIndex, printScale, dismiss])

  return { surfaceRef, imageRef }
}
