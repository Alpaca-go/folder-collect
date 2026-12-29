import capRasterUrl from '../assets/folder type/jiuzhou-folder-cap-raster.png'
import { folderFrontCapNumberLabel, folderFrontCapTypography } from '../config/folderFrontCap'
import { FOLDER_PSD_DOC, FOLDER_PSD_LAYERS } from '../config/folderImageLayout'

const LEFT = 75
const layer = FOLDER_PSD_LAYERS.front
const RIGHT = layer.w - LEFT

interface FolderFrontCapArtProps {
  folderStackIndex: number
  mirrored?: boolean
}

/** One print for the drawer, animated clones, list and open folder. Only the
 * stock flips. Its 87-unit shoulder changes the exposed baseline on each side.
 */
export default function FolderFrontCapArt({
  folderStackIndex,
  mirrored = false,
}: FolderFrontCapArtProps) {
  const { first, firstSize, second, secondSize, subtitle, ink } = folderFrontCapTypography(folderStackIndex)
  const number = folderFrontCapNumberLabel(folderStackIndex)
  const shoulder = layer.y
  const firstY = second ? 159 + (mirrored ? 0 : shoulder) : 250
  // The next alternating tab covers more of the high shoulder. Keep the next
  // line below that edge even for the tall A, B and F in the script face.
  const secondY = mirrored ? 395 : 442
  const indexY = 144 + (mirrored ? shoulder : 0)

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
      <svg className="block h-full w-full" viewBox="0 0 1050 603" preserveAspectRatio="none">
        <image
          href={capRasterUrl}
          width={layer.w}
          height={layer.h}
          transform={mirrored ? `translate(${layer.w} 0) scale(-1 1)` : undefined}
        />
        <g className="folder-cap-signature" fill={ink} stroke={ink}>
          <text x={LEFT} y={firstY} fontSize={firstSize}>{first}</text>
          {second && (
            <text x={LEFT} y={secondY} fontSize={secondSize}>{second}</text>
          )}
        </g>
        <g className="folder-cap-type" textAnchor="end">
          <text x={RIGHT} y={indexY} fontSize={128}>{number}</text>
          <text x={RIGHT} y={371} fontSize={40}>{subtitle}</text>
          <text x={RIGHT} y={432} fontSize={35}>( Brand Design ).</text>
        </g>
        <g stroke="#897764" strokeWidth={2} strokeOpacity={0.72}>
          <line x1={LEFT} x2={RIGHT} y1={495} y2={495} />
          <line x1={633} x2={633} y1={337} y2={495} />
        </g>
        <text x={525} y={554} className="folder-cap-type" fontSize={33} textAnchor="middle">
          A collection of selected works, exploring ideas, aesthetics and visual expression.
        </text>
      </svg>
    </div>
  )
}
