import capRasterUrl from '../assets/folder type/jiuzhou-folder-cap-raster.png'
import {
  categoryAccentFill,
  categoryPillLabel,
  categoryPillPath,
  folderFrontCapNumberLabel,
  folderFrontCapTypography,
} from '../config/folderFrontCap'
import {
  CAP_TITLE_Y_OFFSET_PX,
  cap20FlipSubstrateForVolume,
  cap20GeometryForVolume,
} from '../config/folderFrontCapLayout'
import { FOLDER_PSD_DOC, FOLDER_PSD_LAYERS } from '../config/folderImageLayout'
import { projectCategoryForId } from '../data/portfolioProjects'

const layer = FOLDER_PSD_LAYERS.front
const SIGN_REF_EM = 148
const BLURB_TEXT =
  'A collection of selected works, exploring ideas, aesthetics and visual expression.'

function capWideSpacing(text: string): string {
  return text.replace(/ /g, '  ')
}

interface FolderFrontCapArtProps {
  projectId: string
  volumeNumber: number
}

export default function FolderFrontCapArt({ projectId, volumeNumber }: FolderFrontCapArtProps) {
  const geo = cap20GeometryForVolume(volumeNumber)
  const flipSubstrate = cap20FlipSubstrateForVolume(volumeNumber)
  const category = projectCategoryForId(projectId)
  const accentFill = categoryAccentFill(category)
  const { subtitle, ink, first, firstSize, second } = folderFrontCapTypography(projectId)
  const volLabel = folderFrontCapNumberLabel(volumeNumber, 'brand')
  const pillLabel = categoryPillLabel(category)
  const pillPath = categoryPillPath(category)
  const signFontSize = firstSize * (geo.signName.fontSize / SIGN_REF_EM)
  const dualTitle = Boolean(second)
  const titleY =
    (dualTitle ? geo.title.yDual : geo.title.ySingle) + CAP_TITLE_Y_OFFSET_PX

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
          transform={flipSubstrate ? `translate(${layer.w} 0) scale(-1 1)` : undefined}
        />
        <polygon points={geo.corner} fill={accentFill} />
        <text
          x={geo.vol.x}
          y={geo.vol.y}
          textAnchor="start"
          className="folder-cap-vol-brand"
          fontSize={42.891}
          fill="#E3DCD2"
          transform={`rotate(${geo.vol.rotate} ${geo.vol.x} ${geo.vol.y})`}
        >
          {volLabel}
        </text>
        <rect
          x={geo.signPanel.x}
          y={geo.signPanel.y}
          width={geo.signPanel.w}
          height={geo.signPanel.h}
          fill="#FFFFFF"
        />
        <rect
          x={geo.signRule.x}
          y={geo.signRule.y}
          width={geo.signRule.w}
          height={geo.signRule.h}
          transform={geo.signRule.transform}
          fill="none"
          stroke="#000000"
          strokeMiterlimit={10}
        />
        <path d={pillPath} fill={accentFill} />
        <text
          x={geo.pillText.x}
          y={geo.pillText.y}
          textAnchor="start"
          className="folder-cap-pill-text"
          fontSize={geo.pillText.fontSize}
          fill="#DFD8CD"
        >
          {pillLabel}
        </text>
        {dualTitle ? (
          <text
            x={geo.title.x}
            y={titleY}
            textAnchor="start"
            className="folder-cap-title-lg"
            fontSize={geo.title.fontSize}
          >
            <tspan x={geo.title.x} dy={0}>
              {capWideSpacing(first)}
            </tspan>
            <tspan x={geo.title.x} dy={geo.title.lineGap}>
              {capWideSpacing(second!)}
            </tspan>
          </text>
        ) : (
          <text
            x={geo.title.x}
            y={titleY}
            textAnchor="start"
            className="folder-cap-title-lg"
            fontSize={geo.title.fontSize}
          >
            {capWideSpacing(subtitle)}
          </text>
        )}
        <text
          x={geo.signLabel.x}
          y={geo.signLabel.y}
          textAnchor="start"
          className="folder-cap-pill-text"
          fontSize={geo.signLabel.fontSize}
          fill="#393631"
        >
          Sign:
        </text>
        <g className="folder-cap-signature" textAnchor="start" fill={ink} stroke={ink}>
          <text x={geo.signName.x} y={geo.signName.y} fontSize={signFontSize}>
            {first}
          </text>
        </g>
        <text
          x={geo.blurb.x}
          y={geo.blurb.y}
          textAnchor="start"
          className="folder-cap-blurb"
          fontSize={geo.blurb.fontSize}
        >
          {BLURB_TEXT}
        </text>
      </svg>
    </div>
  )
}