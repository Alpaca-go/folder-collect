import capRasterUrl from '../assets/folder type/jiuzhou-folder-cap-raster.png'
import { folderFrontCapNumberLabel, folderFrontCapTypography } from '../config/folderFrontCap'
import { FOLDER_PSD_DOC, FOLDER_PSD_LAYERS } from '../config/folderImageLayout'

const LEFT = 75
const layer = FOLDER_PSD_LAYERS.front
const RIGHT = layer.w - LEFT
const DIVIDER = 633

const BRAND_CAP_FOLDER_COUNT = 6

/** Layout from `folder cap-brand.svg` (viewBox 0 0 1050 603). */
const CAP_BRAND = {
  title: { x: 57.4785, y: 460.1669, fontSize: 85.1539 },
  blurb: { x: 56.8111, y: 576.5983, fontSize: 16.5486 },
  pillPath:
    'M260.1,522.86H78.43c-12.65,0-22.91-10.26-22.91-22.91v0c0-12.65,10.26-22.91,22.91-22.91H260.1c12.65,0,22.91,10.26,22.91,22.91v0C283.01,512.6,272.75,522.86,260.1,522.86z',
  pillFill: '#BE8D35',
  pillText: { x: 76.8984, y: 506.5229, fontSize: 25.4392, fill: '#DFD8CD' },
  pillLabel: 'Brand  Identity  Design',
  cornerPoly: '1050,160.7 1050,84.87 965.13,0 889.3,0',
  vol: { x: 946.7964, y: 41.6158, fontSize: 42.891, fill: '#E3DCD2', rotate: 45 },
  signPanel: { x: 643.02, y: 460.17, w: 357.26, h: 116.43 },
  signRule: {
    x: 773.44,
    y: 349.75,
    w: 96.43,
    h: 337.26,
    transform: 'matrix(-1.836970e-16 1 -1 -1.836970e-16 1340.0365 -303.2709)',
  },
  signLabel: { x: 682.3665, y: 506.5228, fontSize: 25.4392 },
  signFirst: { x: 751.1476, y: 543.4625, fontSize: 79.8056 },
  signSecondYOffset: -34,
  blurbText:
    'A collection of selected works, exploring ideas, aesthetics and visual expression.',
} as const

/** Optical sizes in config target the legacy cap; scale Bellamy into the brand sign panel. */
const BRAND_SIGN_SIZE_SCALE = CAP_BRAND.signFirst.fontSize / 148

function mirrorTextX(
  x: number,
  mirrored: boolean,
  anchor: 'start' | 'end' | 'middle' = 'start',
): { x: number; textAnchor: 'start' | 'end' | 'middle' } {
  if (!mirrored) return { x, textAnchor: anchor }
  const flippedAnchor =
    anchor === 'start' ? 'end' : anchor === 'end' ? ('start' as const) : ('middle' as const)
  return { x: layer.w - x, textAnchor: flippedAnchor }
}

function capSubtitleDisplay(subtitle: string): string {
  return subtitle.replace(/ /g, '  ')
}

function mirrorFlipTransform(mirrored: boolean): string | undefined {
  return mirrored ? `translate(${layer.w} 0) scale(-1 1)` : undefined
}

interface FolderFrontCapArtProps {
  folderStackIndex: number
  mirrored?: boolean
}

function BrandFolderFrontCapArt({
  folderStackIndex,
  mirrored = false,
}: FolderFrontCapArtProps) {
  const { subtitle, ink, first, firstSize, second, secondSize } =
    folderFrontCapTypography(folderStackIndex)
  const volLabel = folderFrontCapNumberLabel(folderStackIndex, 'brand')
  const titlePos = mirrorTextX(CAP_BRAND.title.x, mirrored)
  const blurbPos = mirrorTextX(CAP_BRAND.blurb.x, mirrored)
  const pillTextPos = mirrorTextX(CAP_BRAND.pillText.x, mirrored)
  const signLabelPos = mirrorTextX(CAP_BRAND.signLabel.x, mirrored)
  const signFirstPos = mirrorTextX(CAP_BRAND.signFirst.x, mirrored)
  const signPanelX = mirrored
    ? layer.w - CAP_BRAND.signPanel.x - CAP_BRAND.signPanel.w
    : CAP_BRAND.signPanel.x
  const volX = mirrored ? layer.w - CAP_BRAND.vol.x : CAP_BRAND.vol.x
  const volRotate = mirrored ? -CAP_BRAND.vol.rotate : CAP_BRAND.vol.rotate
  const firstFontSize = firstSize * BRAND_SIGN_SIZE_SCALE
  const secondFontSize = (secondSize ?? firstSize) * BRAND_SIGN_SIZE_SCALE
  const signFirstY = second ? CAP_BRAND.signFirst.y + CAP_BRAND.signSecondYOffset : CAP_BRAND.signFirst.y

  return (
  <>
    <polygon points={CAP_BRAND.cornerPoly} fill={CAP_BRAND.pillFill} transform={mirrorFlipTransform(mirrored)} />
    <text
      x={volX}
      y={CAP_BRAND.vol.y}
      textAnchor="start"
      className="folder-cap-vol-brand"
      fontSize={CAP_BRAND.vol.fontSize}
      fill={CAP_BRAND.vol.fill}
      transform={`rotate(${volRotate} ${volX} ${CAP_BRAND.vol.y})`}
    >
      {volLabel}
    </text>
    <rect
      x={signPanelX}
      y={CAP_BRAND.signPanel.y}
      width={CAP_BRAND.signPanel.w}
      height={CAP_BRAND.signPanel.h}
      fill="#FFFFFF"
    />
    <rect
      x={CAP_BRAND.signRule.x}
      y={CAP_BRAND.signRule.y}
      width={CAP_BRAND.signRule.w}
      height={CAP_BRAND.signRule.h}
      transform={
        mirrored
          ? `translate(${layer.w} 0) scale(-1 1) ${CAP_BRAND.signRule.transform}`
          : CAP_BRAND.signRule.transform
      }
      fill="none"
      stroke="#000000"
      strokeMiterlimit={10}
    />
    <path d={CAP_BRAND.pillPath} fill={CAP_BRAND.pillFill} transform={mirrorFlipTransform(mirrored)} />
    <text
      x={pillTextPos.x}
      y={CAP_BRAND.pillText.y}
      textAnchor={pillTextPos.textAnchor}
      className="folder-cap-pill-text"
      fontSize={CAP_BRAND.pillText.fontSize}
      fill={CAP_BRAND.pillText.fill}
    >
      {CAP_BRAND.pillLabel}
    </text>
    <text
      x={titlePos.x}
      y={CAP_BRAND.title.y}
      textAnchor={titlePos.textAnchor}
      className="folder-cap-title-lg"
      fontSize={CAP_BRAND.title.fontSize}
    >
      {capSubtitleDisplay(subtitle)}
    </text>
    <text
      x={signLabelPos.x}
      y={CAP_BRAND.signLabel.y}
      textAnchor={signLabelPos.textAnchor}
      className="folder-cap-pill-text"
      fontSize={CAP_BRAND.signLabel.fontSize}
      fill="#393631"
    >
      Sign:
    </text>
    <g className="folder-cap-signature" textAnchor={signFirstPos.textAnchor} fill={ink} stroke={ink}>
      <text x={signFirstPos.x} y={signFirstY} fontSize={firstFontSize}>
        {first}
      </text>
      {second && (
        <text x={signFirstPos.x} y={CAP_BRAND.signFirst.y} fontSize={secondFontSize}>
          {second}
        </text>
      )}
    </g>
    <text
      x={blurbPos.x}
      y={CAP_BRAND.blurb.y}
      textAnchor={blurbPos.textAnchor}
      className="folder-cap-blurb"
      fontSize={CAP_BRAND.blurb.fontSize}
    >
      {CAP_BRAND.blurbText}
    </text>
  </>
  )
}

function LegacyFolderFrontCapArt({
  folderStackIndex,
  mirrored = false,
}: FolderFrontCapArtProps) {
  const { first, firstSize, second, secondSize, subtitle, ink } =
    folderFrontCapTypography(folderStackIndex)
  const number = folderFrontCapNumberLabel(folderStackIndex, 'legacy')
  const signatureX = mirrored ? RIGHT : LEFT
  const detailsX = mirrored ? LEFT : RIGHT
  const dividerX = mirrored ? layer.w - DIVIDER : DIVIDER
  const swashOffset = (line: string) =>
    mirrored && line.endsWith('t') ? '-0.539em' : undefined

  return (
    <>
      <g className="folder-cap-signature" textAnchor={mirrored ? 'end' : 'start'} fill={ink} stroke={ink}>
        <text x={signatureX} dx={swashOffset(first)} y={second ? 159 + layer.y : 250} fontSize={firstSize}>
          {first}
        </text>
        {second && (
          <text x={signatureX} dx={swashOffset(second)} y={442} fontSize={secondSize}>
            {second}
          </text>
        )}
      </g>
      <g className="folder-cap-type" textAnchor={mirrored ? 'start' : 'end'}>
        <text x={detailsX} y={144} fontSize={128}>
          {number}
        </text>
        <text x={detailsX} y={371} fontSize={40}>
          {subtitle}
        </text>
        <text x={detailsX} y={432} fontSize={35}>
          ( Brand Design ).
        </text>
      </g>
      <g stroke="#897764" strokeWidth={2} strokeOpacity={0.72}>
        <line x1={LEFT} x2={RIGHT} y1={495} y2={495} />
        <line x1={dividerX} x2={dividerX} y1={337} y2={495} />
      </g>
      <text x={layer.w / 2} y={554} className="folder-cap-type" fontSize={33} textAnchor="middle">
        A collection of selected works, exploring ideas, aesthetics and visual expression.
      </text>
    </>
  )
}

/** Mirror the print columns with the paper, keeping every glyph upright. */
export default function FolderFrontCapArt({
  folderStackIndex,
  mirrored = false,
}: FolderFrontCapArtProps) {
  const useBrandCap = folderStackIndex < BRAND_CAP_FOLDER_COUNT

  return (
    <div
      className="folder-front-cap-art pointer-events-none absolute max-w-none object-fill"
      style={{
        left: `${(layer.x / FOLDER_PSD_DOC.w) * 100}%`,
        top: `${(layer.y / FOLDER_PSD_DOC.h) * 100}%`,
        width: `${(layer.w / FOLDER_PSD_DOC.w) * 100}%`,
        height: `${(layer.h / FOLDER_PSD_DOC.h) * 100}%`,
      }}
      aria-hidden
    >
      <svg className="block h-full w-full" viewBox={`0 0 ${layer.w} ${layer.h}`} preserveAspectRatio="none">
        <image
          href={capRasterUrl}
          width={layer.w}
          height={layer.h}
          transform={mirrored ? `translate(${layer.w} 0) scale(-1 1)` : undefined}
        />
        {useBrandCap ? (
          <BrandFolderFrontCapArt folderStackIndex={folderStackIndex} mirrored={mirrored} />
        ) : (
          <LegacyFolderFrontCapArt folderStackIndex={folderStackIndex} mirrored={mirrored} />
        )}
      </svg>
    </div>
  )
}