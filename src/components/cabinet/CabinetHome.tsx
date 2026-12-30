import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useTransform, type MotionValue } from 'framer-motion'
import type { CabinetMode } from './Cabinet2DDiagram'
import cabinetBackgroundUrl from '../../web-assets/cabinet/cabinet-background.webp'
import mobileBackgroundUrl from '../../web-assets/surfaces/mobile-background.webp'
import CabinetBox from './CabinetBox'
import CabinetHomeHero from './CabinetHomeHero'
import ProfileDeckStack from './ProfileDeckStack'

interface CabinetHomeProps {
  mode: CabinetMode
  cabinetOpacity: MotionValue<number>
  onFoldersReady: () => void
  onReturnComplete: () => void
}

export default function CabinetHome({
  mode,
  cabinetOpacity,
  onFoldersReady,
  onReturnComplete,
}: CabinetHomeProps) {
  /** Sync cabinet.css --profile-deck-move-duration */
  const PROFILE_DECK_EXIT_UNMOUNT_MS = 560
  const showProfileDeck = mode === 'home'
  const portfolioOpacity = useTransform(cabinetOpacity, value => 1 - value)
  const homeRef = useRef<HTMLDivElement>(null)
  const [artState, setArtState] = useState<'loading' | 'ready' | 'failed'>('loading')

  // Don't expose the empty cabinet or start the drawer until its layers are decoded.
  useEffect(() => {
    const home = homeRef.current
    if (!home || artState !== 'loading') return
    let cancelled = false
    const images = [...home.querySelectorAll<HTMLImageElement>('img')]
    const unique = new Map(images.map(img => [img.currentSrc || img.src, img]))
    const timeout = window.setTimeout(() => setArtState('failed'), 15000)
    async function prepare(img: HTMLImageElement) {
      try {
        await img.decode()
      } catch {
        if (cancelled) return
        // Retry all instances of a shared texture together after a transient failure.
        for (const other of images) {
          if (other.src === img.src && !other.naturalWidth) other.src = img.src
        }
        await img.decode()
      }
    }
    Promise.all([...unique.values()].map(prepare)).then(
      () => { if (!cancelled) setArtState('ready') },
      () => { if (!cancelled) setArtState('failed') },
    )
    return () => {
      cancelled = true
      window.clearTimeout(timeout)
    }
  }, [artState])

  const [profileDeckDocked, setProfileDeckDocked] = useState(true)
  const [profileDeckExiting, setProfileDeckExiting] = useState(false)
  /** Keep overlay mounted while the door is open — unmounting flashes the cabinet on mobile GPUs. */
  const [profileDeckDismissed, setProfileDeckDismissed] = useState(false)
  const [profileDeckHomeIntroKey, setProfileDeckHomeIntroKey] = useState(1)
  /** Door closed: snap to dock peek off-screen, then rotate in (no slide-up). */
  const [profileDeckDockHomeSnap, setProfileDeckDockHomeSnap] = useState(false)
  const profileDeckDismissedByDoorRef = useRef(false)

  useEffect(() => {
    if (!showProfileDeck) {
      setProfileDeckExiting(false)
      setProfileDeckDismissed(false)
      setProfileDeckDockHomeSnap(false)
      setProfileDeckHomeIntroKey(1)
      profileDeckDismissedByDoorRef.current = false
      return
    }
    setProfileDeckDocked(true)
  }, [showProfileDeck])

  useEffect(() => {
    if (!profileDeckExiting) return
    const dismiss = () => {
      setProfileDeckDismissed(true)
      setProfileDeckExiting(false)
    }
    const timer = window.setTimeout(dismiss, PROFILE_DECK_EXIT_UNMOUNT_MS)
    return () => window.clearTimeout(timer)
  }, [profileDeckExiting])

  const handleCabinetDoorChange = useCallback(
    (willOpen: boolean) => {
      if (!willOpen) return
      if (
        showProfileDeck &&
        !profileDeckDismissed &&
        !profileDeckExiting
      ) {
        profileDeckDismissedByDoorRef.current = true
        setProfileDeckExiting(true)
      }
    },
    [profileDeckDismissed, profileDeckExiting, showProfileDeck],
  )

  const handleCabinetDoorFullyClosed = useCallback(() => {
    if (mode === 'closing') {
      onReturnComplete()
      return
    }
    if (!profileDeckDismissedByDoorRef.current || !showProfileDeck) return

    profileDeckDismissedByDoorRef.current = false
    setProfileDeckExiting(false)
    setProfileDeckDocked(true)
    setProfileDeckDockHomeSnap(true)
    setProfileDeckHomeIntroKey((key) => key + 1)
    requestAnimationFrame(() => {
      setProfileDeckDismissed(false)
      requestAnimationFrame(() => {
        setProfileDeckDockHomeSnap(false)
      })
    })
  }, [mode, onReturnComplete, showProfileDeck])

  return (
    <div
      ref={homeRef}
      data-art-state={artState}
      className={`cabinet-home relative h-full min-h-0 w-full flex-1${showProfileDeck ? ' cabinet-home--profile-deck' : ' cabinet-home--transitioning'}${profileDeckDocked ? ' cabinet-home--profile-deck-docked' : ''}`}
    >
      <picture className="app-cabinet-backdrop" aria-hidden>
        <source media="(max-width: 600px)" srcSet={mobileBackgroundUrl} />
        <img src={cabinetBackgroundUrl} alt="" draggable={false} />
      </picture>

      {mode === 'away' && (
        <motion.div className="portfolio-backdrop" aria-hidden style={{ opacity: portfolioOpacity }} />
      )}
      <CabinetHomeHero />
      {artState === 'failed' && (
        <button
          type="button"
          className="absolute top-1/2 z-10 p-4 text-sm text-[var(--cabinet-home-ink)]"
          onClick={() => setArtState('loading')}
        >
          图片加载失败，点击重试
        </button>
      )}

      <motion.div className="cabinet-home-stage min-h-0" style={{ opacity: cabinetOpacity }}>
        <CabinetBox
          mode={mode}
          onFoldersReady={onFoldersReady}
          onCabinetDoorChange={handleCabinetDoorChange}
          onCabinetDoorFullyClosed={handleCabinetDoorFullyClosed}
        />
      </motion.div>

      {showProfileDeck && (
        <div
          className={`profile-deck-overlay${profileDeckDocked ? ' profile-deck-overlay--docked' : ''}${profileDeckExiting ? ' profile-deck-overlay--exiting' : ''}${profileDeckDismissed ? ' profile-deck-overlay--dismissed' : ''}${profileDeckDockHomeSnap ? ' profile-deck-overlay--dock-home-snap' : ''}`}
        >
          <div className="profile-deck-veil" aria-hidden />
          {!profileDeckDocked && !profileDeckExiting && (
            <button
              type="button"
              className="profile-deck-outside-hit"
              aria-label="Put profile folder away"
              onClick={() => setProfileDeckDocked(true)}
            />
          )}
          <ProfileDeckStack
            docked={profileDeckDocked}
            homeIntroKey={artState === 'ready' ? profileDeckHomeIntroKey : 0}
            onUndock={() => setProfileDeckDocked(false)}
          />
        </div>
      )}
    </div>
  )
}
