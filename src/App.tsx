import { useCallback, useEffect, useState } from 'react'
import { useMotionValue } from 'framer-motion'
import PhoneFrame from './components/PhoneFrame'
import CabinetHome from './components/cabinet/CabinetHome'
import DrawerFolderMorphOverlay from './components/cabinet/DrawerFolderMorphOverlay'
import { contacts } from './data/contacts'
import { MORPH_FOLDER_COUNT } from './utils/folderMorph'

type ViewPhase = 'home' | 'opening' | 'files' | 'returning' | 'closing'

const TAIL_REVEAL_INTERVAL_MS = 14
const TAIL_REVEAL_BATCH = 2

export default function App() {
  const [phase, setPhase] = useState<ViewPhase>('home')
  const [listRevealCount, setListRevealCount] = useState<number | null>(null)
  const cabinetOpacity = useMotionValue(1)
  const inFilesView = phase === 'files'
  const morphing = phase === 'opening' || phase === 'returning'

  const handleFoldersReady = useCallback(() => setPhase('opening'), [])
  const handleBackToCabinet = useCallback(() => {
    setPhase((current) => current === 'files' ? 'returning' : current)
  }, [])
  const handleDoorClosed = useCallback(() => setPhase('home'), [])
  const handleMorphComplete = useCallback(() => {
    if (phase === 'returning') {
      setListRevealCount(null)
      setPhase('closing')
    } else {
      setListRevealCount(MORPH_FOLDER_COUNT + TAIL_REVEAL_BATCH)
      setPhase('files')
    }
  }, [phase])

  useEffect(() => {
    if (!inFilesView || listRevealCount === null || listRevealCount >= contacts.length) return
    const timer = window.setTimeout(() => {
      setListRevealCount(Math.min(contacts.length, listRevealCount + TAIL_REVEAL_BATCH))
    }, TAIL_REVEAL_INTERVAL_MS)
    return () => window.clearTimeout(timer)
  }, [inFilesView, listRevealCount])

  return (
    <div className="app-shell">
      {/* Keep the open drawer in layout so the return uses its current on-screen bounds. */}
      <div className={`app-view-layer${inFilesView ? ' invisible' : ''}`} aria-hidden={inFilesView}>
        <CabinetHome
          mode={phase === 'home' || phase === 'closing' ? phase : 'away'}
          cabinetOpacity={cabinetOpacity}
          onFoldersReady={handleFoldersReady}
          onReturnComplete={handleDoorClosed}
        />
      </div>

      {/* Lay out the lightweight stack placeholders before a tap, off the transition path. */}
      {phase !== 'closing' && (
        <div className={`app-view-layer${inFilesView ? '' : ' invisible'}`} aria-hidden={!inFilesView}>
          <PhoneFrame
            onBack={handleBackToCabinet}
            measureOnly={phase === 'home' || phase === 'opening'}
            listRevealCount={listRevealCount}
            listRevealActive={listRevealCount !== null && listRevealCount < contacts.length}
            showHomeHero
          />
        </div>
      )}

      <DrawerFolderMorphOverlay
        mode={phase === 'home' ? 'prepare' : morphing ? phase : 'idle'}
        cabinetOpacity={cabinetOpacity}
        onComplete={handleMorphComplete}
      />
    </div>
  )
}
