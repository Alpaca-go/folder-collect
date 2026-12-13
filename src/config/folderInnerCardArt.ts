import { designPx, innerCardSize } from './folderDesign'

import jiuzhou01 from '../assets/jiuzhou aesthetic-folder cards/jiuzhou aesthetic-folder cards-01.png'
import jiuzhou02 from '../assets/jiuzhou aesthetic-folder cards/jiuzhou aesthetic-folder cards-02.png'
import jiuzhou03 from '../assets/jiuzhou aesthetic-folder cards/jiuzhou aesthetic-folder cards-03.png'
import jiuzhou04 from '../assets/jiuzhou aesthetic-folder cards/jiuzhou aesthetic-folder cards-04.png'
import jiuzhou05 from '../assets/jiuzhou aesthetic-folder cards/jiuzhou aesthetic-folder cards-05.png'
import jiuzhou06 from '../assets/jiuzhou aesthetic-folder cards/jiuzhou aesthetic-folder cards-06.png'
import jiuzhou07 from '../assets/jiuzhou aesthetic-folder cards/jiuzhou aesthetic-folder cards-07.png'
import jiuzhou08 from '../assets/jiuzhou aesthetic-folder cards/jiuzhou aesthetic-folder cards-08.png'
import jiuzhou09 from '../assets/jiuzhou aesthetic-folder cards/jiuzhou aesthetic-folder cards-09.png'

import yijiliangfang01 from '../assets/yijiliangfang-folder cards/yijiliangfang-folder cards-01.png'
import yijiliangfang02 from '../assets/yijiliangfang-folder cards/yijiliangfang-folder cards-02.png'
import yijiliangfang03 from '../assets/yijiliangfang-folder cards/yijiliangfang-folder cards-03.png'
import yijiliangfang04 from '../assets/yijiliangfang-folder cards/yijiliangfang-folder cards-04.png'
import yijiliangfang05 from '../assets/yijiliangfang-folder cards/yijiliangfang-folder cards-05.png'
import yijiliangfang06 from '../assets/yijiliangfang-folder cards/yijiliangfang-folder cards-06.png'
import yijiliangfang07 from '../assets/yijiliangfang-folder cards/yijiliangfang-folder cards-07.png'
import yijiliangfang08 from '../assets/yijiliangfang-folder cards/yijiliangfang-folder cards-08.png'
import yijiliangfang09 from '../assets/yijiliangfang-folder cards/yijiliangfang-folder cards-09.png'

export interface InnerPocketCardArt {
  src: string
  naturalWidth: number
  naturalHeight: number
}

const JIUZHOU_BY_ASSET_NUMBER: InnerPocketCardArt[] = [
  { src: jiuzhou01, naturalWidth: 991, naturalHeight: 1385 },
  { src: jiuzhou02, naturalWidth: 966, naturalHeight: 1320 },
  { src: jiuzhou03, naturalWidth: 936, naturalHeight: 1240 },
  { src: jiuzhou04, naturalWidth: 1028, naturalHeight: 1281 },
  { src: jiuzhou05, naturalWidth: 957, naturalHeight: 1277 },
  { src: jiuzhou06, naturalWidth: 984, naturalHeight: 1180 },
  { src: jiuzhou07, naturalWidth: 1000, naturalHeight: 1227 },
  { src: jiuzhou08, naturalWidth: 990, naturalHeight: 1227 },
  { src: jiuzhou09, naturalWidth: 920, naturalHeight: 1227 },
]

const YIJILIANGFANG_BY_ASSET_NUMBER: InnerPocketCardArt[] = [
  { src: yijiliangfang01, naturalWidth: 990, naturalHeight: 1320 },
  { src: yijiliangfang02, naturalWidth: 977, naturalHeight: 1320 },
  { src: yijiliangfang03, naturalWidth: 970, naturalHeight: 1388 },
  { src: yijiliangfang04, naturalWidth: 1020, naturalHeight: 1342 },
  { src: yijiliangfang05, naturalWidth: 1115, naturalHeight: 1417 },
  { src: yijiliangfang06, naturalWidth: 1080, naturalHeight: 1338 },
  { src: yijiliangfang07, naturalWidth: 980, naturalHeight: 1302 },
  { src: yijiliangfang08, naturalWidth: 980, naturalHeight: 1302 },
  { src: yijiliangfang09, naturalWidth: 980, naturalHeight: 1302 },
]

/**
 * First stack folder (`Alex m.`): pocket index 8 = top = asset -01, index 0 = back = asset -09.
 * Index-aligned with `INNER_CARDS`.
 */
export const FIRST_FOLDER_INNER_POCKET_ART: readonly InnerPocketCardArt[] =
  [...JIUZHOU_BY_ASSET_NUMBER].reverse()

/**
 * Second stack folder (`Aeden p.`, 9 pocket cards): pocket index 8 = top = asset -01.
 */
export const SECOND_FOLDER_INNER_POCKET_ART: readonly InnerPocketCardArt[] =
  [...YIJILIANGFANG_BY_ASSET_NUMBER].reverse()

/** Pocket placeholder sizing; art cards use {@link innerPocketUniformScaleFromArt} instead. */
export function innerPocketCardSize(
  scale: number,
  art: Pick<InnerPocketCardArt, 'naturalWidth' | 'naturalHeight'>,
): { width: number; height: number } {
  const { width } = innerCardSize(scale)
  return { width, height: width * (art.naturalHeight / art.naturalWidth) }
}

/** Widest asset spans pocket width; same display px per source px for the whole set. */
export function innerPocketUniformScaleFromArt(
  scale: number,
  arts: readonly Pick<InnerPocketCardArt, 'naturalWidth'>[],
): number {
  const pocketWidth = innerCardSize(scale).width
  const maxNaturalWidth = Math.max(...arts.map((a) => a.naturalWidth))
  return pocketWidth / maxNaturalWidth
}

export function innerPocketCardSizeAtUniformScale(
  art: Pick<InnerPocketCardArt, 'naturalWidth' | 'naturalHeight'>,
  uniformScale: number,
): { width: number; height: number } {
  return {
    width: art.naturalWidth * uniformScale,
    height: art.naturalHeight * uniformScale,
  }
}

/** Alpha-following shadow for PNG art (`filter: drop-shadow`, not rectangular `box-shadow`). */
export function innerPocketArtDropShadow(scale: number) {
  const y = designPx(3, scale)
  const blur = designPx(2.5, scale)
  return `drop-shadow(0 ${y}px ${blur}px rgba(0, 0, 0, 0.2))`
}