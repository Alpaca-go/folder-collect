/** Geometry exported from `folder cap 20.svg` (viewBox 0 0 1050 603). */

/** SVG-user units; nudge for `folder-cap-title-lg` (black primary title). */
export const CAP_TITLE_Y_OFFSET_PX = 12

export interface Cap20Geometry {
  readonly corner: string
  readonly vol: { readonly x: number; readonly y: number; readonly rotate: number }
  readonly title: {
    readonly x: number
    readonly ySingle: number
    readonly yDual: number
    readonly lineGap: number
    readonly fontSize: number
  }
  readonly blurb: { readonly x: number; readonly y: number; readonly fontSize: number }
  readonly pillText: { readonly x: number; readonly y: number; readonly fontSize: number }
  readonly signPanel: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }
  readonly signRule: {
    readonly x: number
    readonly y: number
    readonly w: number
    readonly h: number
    readonly transform: string
  }
  readonly signLabel: { readonly x: number; readonly y: number; readonly fontSize: number }
  readonly signName: { readonly x: number; readonly y: number; readonly fontSize: number }
}

/** Odd Vol (01, 03, …): top-right corner band + Vol rotated +45°. */
export const CAP_20_VOL_ON_RIGHT: Cap20Geometry = {
  corner: '1050,160.7 1050,84.87 965.13,0 889.3,0',
  vol: { x: 946.796, y: 41.6159, rotate: 45 },
  title: {
    x: 57.6484,
    ySingle: 456.1653,
    yDual: 369.9084,
    lineGap: 90.18,
    fontSize: 85.1539,
  },
  blurb: { x: 55.52, y: 576.5984, fontSize: 16.5486 },
  pillText: { x: 76.8982, y: 519.1538, fontSize: 25.4392 },
  signPanel: { x: 643.02, y: 460.17, w: 357.26, h: 116.43 },
  signRule: {
    x: 773.44,
    y: 349.75,
    w: 96.43,
    h: 337.26,
    transform: 'matrix(-1.836970e-16 1 -1 -1.836970e-16 1340.0365 -303.2709)',
  },
  signLabel: { x: 682.3662, y: 506.5229, fontSize: 25.4392 },
  signName: { x: 765.1104, y: 543.4624, fontSize: 79.8056 },
}

/** Even Vol (02, 04, …): top-left corner band + Vol rotated −45°. */
export const CAP_20_VOL_ON_LEFT: Cap20Geometry = {
  corner: '160.7,0 84.87,0 0,84.87 0,160.7',
  vol: { x: 41.616, y: 103.2035, rotate: -45 },
  title: {
    x: 57.6484,
    ySingle: 456.1647,
    yDual: 369.9924,
    lineGap: 90.18,
    fontSize: 85.1539,
  },
  blurb: { x: 55.52, y: 576.5983, fontSize: 16.5486 },
  pillText: { x: 76.8982, y: 519.1537, fontSize: 25.4392 },
  signPanel: { x: 643.02, y: 460.17, w: 357.26, h: 116.43 },
  signRule: {
    x: 773.44,
    y: 349.75,
    w: 96.43,
    h: 337.26,
    transform: 'matrix(-1.836970e-16 1 -1 -1.836970e-16 1340.0365 -303.2709)',
  },
  signLabel: { x: 682.3662, y: 506.5229, fontSize: 25.4392 },
  signName: { x: 765.1104, y: 543.4625, fontSize: 79.8056 },
}

export function cap20GeometryForVolume(volumeNumber: number): Cap20Geometry {
  return volumeNumber % 2 === 1 ? CAP_20_VOL_ON_RIGHT : CAP_20_VOL_ON_LEFT
}

/** Cap paper raster mirrors on even Vol layers in the SVG stack. */
export function cap20FlipSubstrateForVolume(volumeNumber: number): boolean {
  return volumeNumber % 2 === 0
}