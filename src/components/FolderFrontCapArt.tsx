import capRasterUrl from '../assets/folder type/jiuzhou-folder-cap-raster.png'
import { folderFrontCapNumberLabel, folderFrontCapTypography } from '../config/folderFrontCap'
import { FOLDER_PSD_DOC, FOLDER_PSD_LAYERS } from '../config/folderImageLayout'

const LEFT = 75
const layer = FOLDER_PSD_LAYERS.front
const RIGHT = layer.w - LEFT
const DIVIDER = 633

interface FolderFrontCapArtProps {
  folderStackIndex: number
  mirrored?: boolean
}

/** Mirror the print columns with the paper, keeping every glyph upright. */
export default function FolderFrontCapArt({
  folderStackIndex,
  mirrored = false,
}: FolderFrontCapArtProps) {
  const { first, firstSize, second, secondSize, subtitle, ink } = folderFrontCapTypography(folderStackIndex)
  const number = folderFrontCapNumberLabel(folderStackIndex)
  const signatureX = mirrored ? RIGHT : LEFT
  const detailsX = mirrored ? LEFT : RIGHT
  const dividerX = mirrored ? layer.w - DIVIDER : DIVIDER
  // Bellamy's final t extends 0.539 em past its advance. Align its tip to the margin.
  const swashOffset = (line: string) => mirrored && line.endsWith('t') ? '-0.539em' : undefined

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
          <text x={detailsX} y={144} fontSize={128}>{number}</text>
          <text x={detailsX} y={371} fontSize={40}>{subtitle}</text>
          <text x={detailsX} y={432} fontSize={35}>( Brand Design ).</text>
        </g>
        <g stroke="#897764" strokeWidth={2} strokeOpacity={0.72}>
          <line x1={LEFT} x2={RIGHT} y1={495} y2={495} />
          <line x1={dividerX} x2={dividerX} y1={337} y2={495} />
        </g>
        <text x={layer.w / 2} y={554} className="folder-cap-type" fontSize={33} textAnchor="middle">
          A collection of selected works, exploring ideas, aesthetics and visual expression.
        </text>
      </svg>
    </div>
  )
}
