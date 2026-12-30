import {
  pocketCardVisualBoxSize,
  rotationDegFromTransform,
  type ScreenFixedPose,
} from './pocketCardGeometry'

/**
 * Match the top left of the painted pocket card when changing its pivot to
 * the center. A rotated rectangle extends equally on either side of the pivot.
 * Compute those extents without inserting a probe and forcing layout per card.
 */
export function screenFixedPoseFromPocketCard(el: HTMLElement): ScreenFixedPose {
  const target = el.getBoundingClientRect()
  const rotate = rotationDegFromTransform(getComputedStyle(el).transform)
  const { width, height } = pocketCardVisualBoxSize(el)
  const radians = rotate * Math.PI / 180
  const cos = Math.abs(Math.cos(radians))
  const sin = Math.abs(Math.sin(radians))
  return {
    left: target.left + (width * cos + height * sin - width) / 2,
    top: target.top + (width * sin + height * cos - height) / 2,
    rotate,
    width,
    height,
  }
}
