import type { ComponentProps } from 'react'
import CabinetDiagram from './CabinetDiagram'

export default function CabinetBox(props: ComponentProps<typeof CabinetDiagram>) {
  return (
    <div className="cabinet-scene" data-purpose="cabinet-scene">
      <CabinetDiagram {...props} />
    </div>
  )
}
