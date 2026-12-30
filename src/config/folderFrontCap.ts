import type { ProjectCategory } from '../data/portfolioProjects'

/** Bellamy's long strokes extend beyond the advance width, especially on t.
 * Sizes are optical settings in the 1050-unit print artwork, before perspective.
 * A number on its own needs a larger em than the capitals beside it.
 */
export interface CoverPrint {
  subtitle: string
  ink: string
  first: string
  firstSize: number
  second?: string
  secondSize?: number
}

const COVER_BY_PROJECT_ID: Record<string, CoverPrint> = {
  '1': {
    subtitle: 'Jiuzhou Aesthetics',
    ink: '#7049ac',
    first: 'Jiuzhou',
    firstSize: 148,
    second: 'Aesthetics',
    secondSize: 138,
  },
  '2': {
    subtitle: 'Yi Ji Liang Fang',
    ink: '#a32824',
    first: 'YiJi',
    firstSize: 154,
    second: 'LiangFang',
    secondSize: 124,
  },
  '3': {
    subtitle: 'Chudao Hunan Cuisine',
    ink: '#81251f',
    first: 'Chudao',
    firstSize: 151,
    second: 'Hunan Cuisine',
    secondSize: 103,
  },
  '4': {
    subtitle: 'Feng Tang Tang',
    ink: '#ac221c',
    first: 'Feng',
    firstSize: 154,
    second: 'Tang Tang',
    secondSize: 138,
  },
  '5': {
    subtitle: 'Waye',
    ink: '#50239e',
    first: 'Waye',
    firstSize: 166,
  },
  '6': {
    subtitle: '668 Shrimp',
    ink: '#ac3723',
    first: '668',
    firstSize: 263,
    second: 'Shrimp',
    secondSize: 138,
  },
  '7': {
    subtitle: 'Yinyoung Polygonatum',
    ink: '#966432',
    first: 'Yinyoung',
    firstSize: 136,
    second: 'Polygonatum',
    secondSize: 132,
  },
  '8': {
    subtitle: 'Dragonboat Festival',
    ink: '#186439',
    first: 'Dragonboat',
    firstSize: 108,
    second: 'Festival',
    secondSize: 138,
  },
  '9': {
    subtitle: 'Hons Medincal',
    ink: '#2b58b6',
    first: 'Hons',
    firstSize: 151,
    second: 'Medincal',
    secondSize: 138,
  },
  '10': {
    subtitle: 'Mid-autumn Festival',
    ink: '#966b2c',
    first: 'Mid-autumn',
    firstSize: 114,
    second: 'Festival',
    secondSize: 138,
  },
  '11': {
    subtitle: 'Dragonboat Festival',
    ink: '#186439',
    first: 'Dragonboat',
    firstSize: 107,
    second: 'Festival',
    secondSize: 138,
  },
  '12': {
    subtitle: 'Mid-autumn Festival',
    ink: '#bb4d1e',
    first: 'Mid-autumn',
    firstSize: 114,
    second: 'Festival',
    secondSize: 138,
  },
  '13': {
    subtitle: 'Yinyoung Sesame Balls',
    ink: '#bc5419',
    first: 'Yinyoung',
    firstSize: 136,
    second: 'Sesame Balls',
    secondSize: 109,
  },
  '14': {
    subtitle: 'Laicai New Year',
    ink: '#b32922',
    first: 'Laicai',
    firstSize: 153,
    second: 'New Year',
    secondSize: 122,
  },
  '15': {
    subtitle: 'Micole & Animals',
    ink: '#c34c11',
    first: 'Micole',
    firstSize: 149,
    second: '& Animals',
    secondSize: 138,
  },
  '16': {
    subtitle: 'Kiki Bear',
    ink: '#60752d',
    first: 'Kiki',
    firstSize: 158,
    second: 'Bear',
    secondSize: 138,
  },
  '17': {
    subtitle: 'Xiaolei Booster',
    ink: '#bf4e11',
    first: 'Xiaolei',
    firstSize: 149,
    second: 'Booster',
    secondSize: 138,
  },
  '18': {
    subtitle: 'Molar Rabbit',
    ink: '#c74326',
    first: 'Molar',
    firstSize: 150,
    second: 'Rabbit',
    secondSize: 138,
  },
  '19': {
    subtitle: 'Sweet House',
    ink: '#b4321d',
    first: 'Sweet',
    firstSize: 150,
    second: 'House',
    secondSize: 138,
  },
  '20': {
    subtitle: 'Sweet Rabbit',
    ink: '#c62029',
    first: 'Sweet',
    firstSize: 150,
    second: 'Rabbit',
    secondSize: 138,
  },
}

/** Wide word spacing in cap pill (pairs of spaces) — `folder cap 20.svg`. */
export function categoryPillLabel(category: ProjectCategory): string {
  switch (category) {
    case 'brand':
      return 'Brand  Identity  Design'
    case 'packaging':
      return 'Packaging  Design'
    case 'ip':
      return 'IP  Illustration  Design'
  }
}

/** Pill + corner fill per category (st0 / st1 / st2 in `folder cap 20.svg`). */
export function categoryAccentFill(category: ProjectCategory): string {
  switch (category) {
    case 'brand':
      return '#BE8D35'
    case 'packaging':
      return '#78866B'
    case 'ip':
      return '#B5725D'
  }
}

/** Rounded pill silhouette — widths differ by category in the artwork export. */
export function categoryPillPath(category: ProjectCategory): string {
  switch (category) {
    case 'brand':
      return 'M260.1,535.49H78.43c-12.65,0-22.91-10.26-22.91-22.91v0c0-12.65,10.26-22.91,22.91-22.91h181.67c12.65,0,22.91,10.26,22.91,22.91v0C283.07,525.23,272.81,535.49,260.1,535.49z'
    case 'packaging':
      return 'M224.66,535.49H78.43c-12.65,0-22.91-10.26-22.91-22.91v0c0-12.65,10.26-22.91,22.91-22.91h146.23c12.65,0,22.91,10.26,22.91,22.91v0C247.57,525.23,237.31,535.49,224.66,535.49z'
    case 'ip':
      return 'M250.16,535.49H78.43c-12.65,0-22.91-10.26-22.91-22.91v0c0-12.65,10.26-22.91,22.91-22.91h171.73c12.65,0,22.91,10.26,22.91,22.91v0C272.07,525.23,261.81,535.49,250.16,535.49z'
  }
}

export function hasFrontCapForProjectId(projectId: string): boolean {
  return Object.prototype.hasOwnProperty.call(COVER_BY_PROJECT_ID, projectId)
}

export function folderFrontCapTypography(projectId: string): CoverPrint {
  const cover = COVER_BY_PROJECT_ID[projectId]
  if (!cover) {
    throw new Error(`Missing front cap typography for project id ${projectId}`)
  }
  return cover
}

export function folderFrontCapNumberLabel(
  volumeNumber: number,
  style: 'brand' | 'legacy' = 'brand',
): string {
  const vol = String(volumeNumber).padStart(2, '0')
  return style === 'brand' ? `Vol ${vol}.` : `${vol}.`
}