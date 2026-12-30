/** Bellamy's long strokes extend beyond the advance width, especially on t.
 * Sizes are optical settings in the 1050-unit print artwork, before perspective.
 * A number on its own needs a larger em than the capitals beside it.
 */
interface CoverPrint {
  subtitle: string
  ink: string
  first: string
  firstSize: number
  second?: string
  secondSize?: number
}

const covers: readonly CoverPrint[] = [
  { subtitle: 'Jiuzhou Aesthetics', ink: '#7049ac', first: 'Jiuzhou', firstSize: 148, second: 'Aesthetics', secondSize: 138 },
  { subtitle: 'Yi Ji Liang Fang', ink: '#a32824', first: 'YiJi', firstSize: 154, second: 'LiangFang', secondSize: 124 },
  { subtitle: 'Chudao Hunan Cuisine', ink: '#81251f', first: 'Chudao', firstSize: 151, second: 'Hunan Cuisine', secondSize: 103 },
  { subtitle: 'Feng Tang Tang', ink: '#ac221c', first: 'Feng', firstSize: 154, second: 'Tang Tang', secondSize: 138 },
  { subtitle: 'Waye', ink: '#50239e', first: 'Waye', firstSize: 166 },
  { subtitle: '668 Shrimp', ink: '#ac3723', first: '668', firstSize: 263, second: 'Shrimp', secondSize: 138 },
  { subtitle: 'Yinyoung Polygonatum', ink: '#966432', first: 'Yinyoung', firstSize: 136, second: 'Polygonatum', secondSize: 132 },
  { subtitle: 'Dragonboat Festival', ink: '#186439', first: 'Dragonboat', firstSize: 108, second: 'Festival', secondSize: 138 },
  { subtitle: 'Hons Medincal', ink: '#2b58b6', first: 'Hons', firstSize: 151, second: 'Medincal', secondSize: 138 },
  { subtitle: 'Mid-autumn Festival', ink: '#966b2c', first: 'Mid-autumn', firstSize: 114, second: 'Festival', secondSize: 138 },
  { subtitle: 'Dragonboat Festival', ink: '#186439', first: 'Dragonboat', firstSize: 107, second: 'Festival', secondSize: 138 },
  { subtitle: 'Mid-autumn Festival', ink: '#bb4d1e', first: 'Mid-autumn', firstSize: 114, second: 'Festival', secondSize: 138 },
  { subtitle: 'Yinyoung Sesame Balls', ink: '#bc5419', first: 'Yinyoung', firstSize: 136, second: 'Sesame Balls', secondSize: 109 },
  { subtitle: 'Laicai New Year', ink: '#b32922', first: 'Laicai', firstSize: 153, second: 'New Year', secondSize: 122 },
  { subtitle: 'Micole & Animals', ink: '#c34c11', first: 'Micole', firstSize: 149, second: '& Animals', secondSize: 138 },
  { subtitle: 'Kiki Bear', ink: '#60752d', first: 'Kiki', firstSize: 158, second: 'Bear', secondSize: 138 },
  { subtitle: 'Xiaolei Booster', ink: '#bf4e11', first: 'Xiaolei', firstSize: 149, second: 'Booster', secondSize: 138 },
  { subtitle: 'Molar Rabbit', ink: '#c74326', first: 'Molar', firstSize: 150, second: 'Rabbit', secondSize: 138 },
  { subtitle: 'Sweet House', ink: '#b4321d', first: 'Sweet', firstSize: 150, second: 'House', secondSize: 138 },
  { subtitle: 'Sweet Rabbit', ink: '#c62029', first: 'Sweet', firstSize: 150, second: 'Rabbit', secondSize: 138 },
]

export function folderFrontCapTypography(folderStackIndex: number): CoverPrint {
  return covers[folderStackIndex] ?? covers[0]
}

export function folderFrontCapNumberLabel(
  folderStackIndex: number,
  style: 'brand' | 'legacy' = 'brand',
): string {
  const vol = String(folderStackIndex + 1).padStart(2, '0')
  return style === 'brand' ? `Vol ${vol}.` : `${vol}.`
}
