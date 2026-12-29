import capRasterUrl from '../assets/folder type/jiuzhou-folder-cap-raster.png'
import {
  folderFrontCapNumberLabel,
  folderFrontCapTypography,
  type FolderFrontCapTypography,
} from '../config/folderFrontCap'
import { FOLDER_PSD_DOC, FOLDER_PSD_LAYERS } from '../config/folderImageLayout'

const CAP_VIEW = { w: 1050, h: 603 } as const

/** From `folder cap.svg` — right column aligns to the horizontal rule’s right end. */
const CAP_HORIZONTAL_RULE = { x1: 121.51, x2: 928.49, y: 396.54 } as const
const CAP_RIGHT_TEXT_X = CAP_HORIZONTAL_RULE.x2

const CAP_MIRROR_X = `translate(${CAP_VIEW.w}, 0) scale(-1, 1)`

const CAP_TITLE_PURPLE_LINE_STEP = 177.57
const CAP_TITLE_PURPLE_SUBLINE_FONT_SIZE = 56
const CAP_TITLE_PURPLE_SUBLINE_GAP = 28

const CAP_RIGHT_TEXT = {
  indexY: 273.0728,
  subtitleY: 336.0088,
  categoryY: 375.707,
  blurbY: 450.6794,
  blurbLineStep: 20.55,
} as const

function CapTypography({
  capNumberLabel,
  typography,
}: {
  capNumberLabel: string
  typography: FolderFrontCapTypography
}) {
  const [titleLine1, titleLine2] = typography.titlePurpleLines
  const [blurb0, blurb1, blurb2] = typography.blurbLines

  return (
    <>
      <text
        x={CAP_RIGHT_TEXT_X}
        y={CAP_RIGHT_TEXT.indexY}
        textAnchor="end"
        className="folder-cap-font-nostalgic"
        fontSize={103.4799}
      >
        {capNumberLabel}
      </text>
      <text
        x={CAP_RIGHT_TEXT_X}
        y={CAP_RIGHT_TEXT.subtitleY}
        textAnchor="end"
        className="folder-cap-font-nostalgic"
        fontSize={39.2372}
      >
        {typography.subtitleEn}
      </text>
      <text
        x={CAP_RIGHT_TEXT_X}
        y={CAP_RIGHT_TEXT.categoryY}
        textAnchor="end"
        className="folder-cap-font-nostalgic"
        fontSize={25.4392}
      >
        {typography.categoryLine}
      </text>
      <text transform="matrix(1 0 0 1 121.3135 324.457)" fill={typography.titlePurpleFill}>
        <tspan
          x={0}
          y={0}
          className="folder-cap-font-bellamy"
          fontSize={198.1558}
          fill={typography.titlePurpleFill}
        >
          {titleLine1}
        </tspan>
        <tspan
          x={0}
          y={CAP_TITLE_PURPLE_LINE_STEP}
          className="folder-cap-font-bellamy"
          fontSize={198.1558}
          fill={typography.titlePurpleFill}
        >
          {titleLine2}
        </tspan>
        {typography.titlePurpleSubline ? (
          <tspan
            x={0}
            y={CAP_TITLE_PURPLE_LINE_STEP * 2 + CAP_TITLE_PURPLE_SUBLINE_GAP}
            className="folder-cap-font-bellamy"
            fontSize={CAP_TITLE_PURPLE_SUBLINE_FONT_SIZE}
            fill={typography.titlePurpleFill}
          >
            {typography.titlePurpleSubline}
          </tspan>
        ) : null}
      </text>
      <text
        x={CAP_RIGHT_TEXT_X}
        y={CAP_RIGHT_TEXT.blurbY}
        textAnchor="end"
        className="folder-cap-font-nostalgic"
        fontSize={17.1272}
      >
        <tspan x={CAP_RIGHT_TEXT_X} dy={0}>
          {blurb0}
        </tspan>
        <tspan x={CAP_RIGHT_TEXT_X} dy={CAP_RIGHT_TEXT.blurbLineStep}>
          {blurb1}
        </tspan>
        <tspan x={CAP_RIGHT_TEXT_X} dy={CAP_RIGHT_TEXT.blurbLineStep}>
          {blurb2}
        </tspan>
      </text>
    </>
  )
}

function CapPanelArt() {
  return (
    <>
      <image href={capRasterUrl} width={CAP_VIEW.w} height={CAP_VIEW.h} />
      <line
        x1={CAP_HORIZONTAL_RULE.x1}
        y1={CAP_HORIZONTAL_RULE.y}
        x2={CAP_HORIZONTAL_RULE.x2}
        y2={CAP_HORIZONTAL_RULE.y}
        stroke="#000"
        fill="none"
        strokeMiterlimit={10}
      />
      <line
        x1={655.9}
        y1={396.54}
        x2={655.9}
        y2={243.57}
        stroke="#000"
        fill="none"
        strokeMiterlimit={10}
      />
    </>
  )
}

interface FolderFrontCapArtProps {
  folderStackIndex: number
  /** Mirrored stack layer: flip panel art only; typography stays left-to-right. */
  mirrored?: boolean
}

/**
 * Vector overlay from `folder cap.svg` (viewBox 0 0 1050 603), aligned with
 * {@link FOLDER_PSD_LAYERS.front} on the stack folder front flap.
 */
export default function FolderFrontCapArt({
  folderStackIndex,
  mirrored = false,
}: FolderFrontCapArtProps) {
  const layer = FOLDER_PSD_LAYERS.front
  const capNumberLabel = folderFrontCapNumberLabel(folderStackIndex)
  const typography = folderFrontCapTypography(folderStackIndex)

  return (
    <div
      className="folder-front-cap-art pointer-events-none absolute max-w-none object-fill"
      style={{
        left: `calc(${layer.x} / ${FOLDER_PSD_DOC.w} * 100%)`,
        top: `calc(${layer.y} / ${FOLDER_PSD_DOC.h} * 100%)`,
        width: `calc(${layer.w} / ${FOLDER_PSD_DOC.w} * 100%)`,
        height: `calc(${layer.h} / ${FOLDER_PSD_DOC.h} * 100%)`,
      }}
      aria-hidden
    >
      <svg
        className="block h-full w-full"
        viewBox={`0 0 ${CAP_VIEW.w} ${CAP_VIEW.h}`}
        preserveAspectRatio="none"
      >
        <g transform={mirrored ? CAP_MIRROR_X : undefined}>
          <CapPanelArt />
        </g>
        <CapTypography capNumberLabel={capNumberLabel} typography={typography} />
      </svg>
    </div>
  )
}