export interface FolderFrontCapTypography {
  /** Black nostalgic line under the index (design: ~39px). */
  subtitleEn: string
  categoryLine: string
  /** Bellamy display — two lines; break at the space in `titlePurple` when using defaults. */
  titlePurpleLines: readonly [string, string]
  titlePurpleFill: string
  /** Small line under the Bellamy title (e.g. year). */
  titlePurpleSubline?: string
  blurbLines: readonly [string, string, string]
}

const DEFAULT_TYPOGRAPHY: FolderFrontCapTypography = {
  subtitleEn: 'Jiuzhou  Aesthetics',
  categoryLine: '( Brand  Design ).',
  titlePurpleLines: ['Jiuzhou ', 'Aesthetics'],
  titlePurpleFill: '#8057C7',
  blurbLines: [
    'A collection of selected works,',
    'exploring ideas, aesthetics',
    'and visual expression.',
  ],
}

const CAP_TYPOGRAPHY_BY_STACK_INDEX: Partial<
  Record<number, Partial<FolderFrontCapTypography>>
> = {
  1: {
    subtitleEn: 'Yi  Ji  Liang  Fang',
    titlePurpleLines: ['YiJi', 'LiangFang'],
    titlePurpleFill: '#B00101',
  },
  2: {
    subtitleEn: 'Chudao  Hunan  Cuisine',
    titlePurpleLines: ['Chudao', 'Hunan Cuisine'],
    titlePurpleFill: '#750808',
  },
  3: {
    subtitleEn: 'Feng  Tang  Tang',
    titlePurpleLines: ['Feng', 'Tang Tang'],
    titlePurpleFill: '#AB0000',
  },
  4: {
    subtitleEn: 'Waye',
    titlePurpleLines: ['Waye', ''],
    titlePurpleFill: '#4116AE',
  },
  5: {
    subtitleEn: '668  Shrimp',
    titlePurpleLines: ['668', 'Shrimp'],
    titlePurpleFill: '#B92F21',
  },
  6: {
    subtitleEn: 'Yinyoung  Polygonatum',
    titlePurpleLines: ['Yinyoung', 'Polygonatum'],
    titlePurpleFill: '#DAB075',
  },
  7: {
    subtitleEn: 'Dragonboat  Festival',
    titlePurpleLines: ['Dragonboat', 'Festival'],
    titlePurpleFill: '#186939',
  },
  8: {
    subtitleEn: 'Hons  Medincal',
    titlePurpleLines: ['Hons', 'Medincal'],
    titlePurpleFill: '#225DE5',
  },
  9: {
    subtitleEn: 'Mid-autumn  Festival',
    titlePurpleLines: ['Mid-autumn', 'Festival'],
    titlePurpleFill: '#F5C36F',
  },
  10: {
    subtitleEn: 'Dragonboat  Festival',
    titlePurpleLines: ['Dragonboat', 'Festival'],
    titlePurpleFill: '#186939',
  },
  11: {
    subtitleEn: 'Mid-autumn  Festival',
    titlePurpleLines: ['Mid-autumn', 'Festival'],
    titlePurpleFill: '#E0571D',
  },
  12: {
    subtitleEn: 'Yinyoung  Sesame  Balls',
    titlePurpleLines: ['Yinyoung', 'Sesame Balls'],
    titlePurpleFill: '#E86B17',
  },
  13: {
    subtitleEn: 'Laicai  New  Year',
    titlePurpleLines: ['Laicai', 'New Year'],
    titlePurpleFill: '#CB1115',
  },
  14: {
    subtitleEn: 'Micole  &  Animals',
    titlePurpleLines: ['Micole', '& Animals'],
    titlePurpleFill: '#FE6101',
  },
  15: {
    subtitleEn: 'Kiki  Bear',
    titlePurpleLines: ['Kiki', 'Bear'],
    titlePurpleFill: '#A4BF3F',
  },
  16: {
    subtitleEn: 'Xiaolei  Booster',
    titlePurpleLines: ['Xiaolei', 'Booster'],
    titlePurpleFill: '#F96800',
  },
  17: {
    subtitleEn: 'Molar  Rabbit',
    titlePurpleLines: ['Molar', 'Rabbit'],
    titlePurpleFill: '#F45232',
  },
  18: {
    subtitleEn: 'Sweet  House',
    titlePurpleLines: ['Sweet', 'House'],
    titlePurpleFill: '#DA2802',
  },
  19: {
    subtitleEn: 'Sweet  Rabbit',
    titlePurpleLines: ['Sweet', 'Rabbit'],
    titlePurpleFill: '#EE0100',
  },
}

export function folderFrontCapTypography(folderStackIndex: number): FolderFrontCapTypography {
  const overrides = CAP_TYPOGRAPHY_BY_STACK_INDEX[folderStackIndex]
  if (!overrides) return DEFAULT_TYPOGRAPHY
  return { ...DEFAULT_TYPOGRAPHY, ...overrides }
}

/** Upper-right cap index label (e.g. `01.`). Override entries here when a folder needs a custom number. */
const CAP_NUMBER_LABEL_BY_STACK_INDEX: Partial<Record<number, string>> = {}

export function folderFrontCapNumberLabel(folderStackIndex: number): string {
  const custom = CAP_NUMBER_LABEL_BY_STACK_INDEX[folderStackIndex]
  if (custom != null) return custom
  return `${String(folderStackIndex + 1).padStart(2, '0')}.`
}