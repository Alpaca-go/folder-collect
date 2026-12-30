import { FOLDER_BACK_FLAP_OPEN_BOTTOM_INSET } from '../config/folderImageLayout'
import FolderFrontCapArt from './FolderFrontCapArt'
import FolderPaper from './FolderPaper'

interface FolderPanelBackProps {
  projectId: string
  flapOpen?: boolean
  flipped: boolean
}

export function FolderPanelBack({ projectId, flapOpen, flipped }: FolderPanelBackProps) {
  return (
    <div
      className="folder-panel-stage"
      style={{ clipPath: flapOpen ? `inset(0 0 ${FOLDER_BACK_FLAP_OPEN_BOTTOM_INSET} 0)` : undefined }}
    >
      <FolderPaper side="back" projectId={projectId} flipped={flipped} shadow />
    </div>
  )
}

export { FolderFrontCapArt as FolderPanelFront }
