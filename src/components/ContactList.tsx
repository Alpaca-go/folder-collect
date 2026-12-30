import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { contacts } from '../data/contacts'
import { INACTIVE_DIVE_Y, type FolderMode } from './FolderCard'
import StackFolderItem from './StackFolderItem'
import type { PileFocusScrimState } from './FolderInnerCards'
import { useElasticFolderStack } from '../hooks/useElasticFolderStack'
import { getMaxRevealSteps, getRevealStep } from '../utils/folderRevealOrder'
import { FOLDER_ASPECT_RATIO } from '../config/folderImageLayout'
import { folderOffsetToDockPeek } from '../utils/folderDockOffset'
import { MORPH_FOLDER_COUNT } from '../utils/folderMorph'
import {
  generateSpreadCardLayouts,
  hashFolderSeed,
  type SpreadCardLayout,
} from '../utils/innerCardSpread'
import {
  FLAP_CLOSE_SETTLE_MS,
  INNER_CARDS,
  SPREAD_PROMOTE,
  innerCardPocketFlapStartMs,
  innerCardsForProjectId,
  innerPocketTrioCount,
  innerPocketSpreadCount,
} from '../config/folderDesign'
import { spreadClusterOriginFromHost } from '../utils/pocketCardGeometry'
import { innerPocketArtForProjectId } from '../config/folderInnerCardArt'
import { volumeNumberForProjectId } from '../data/portfolioProjects'
import CabinetHomeHero from './cabinet/CabinetHomeHero'
import BackToCabinetButton from './cabinet/BackToCabinetButton'

const FOLD_DURATION_MS = innerCardPocketFlapStartMs() + FLAP_CLOSE_SETTLE_MS
/** Portal cards spin / retract one after another — the tail runs past the base duration. */
const SPREAD_CARD_STAGGER_SPAN_MS =
  (INNER_CARDS.length - 1) * SPREAD_PROMOTE.centerSpinStaggerSec * 1000
const RETURN_DURATION_MS = 560
/** How early (ms) stack siblings may start revealing before return spring ends. */
const REVEAL_OVERLAP_MS = 48
const REVEAL_DURATION_MS = 420
const REVEAL_STAGGER_MS = 52
const TAIL_ENTER_BATCH = 2

type ClosePhase = 'folding' | 'returning' | 'revealing' | null

type SpreadTimelinePhase = 'hold' | 'centerSpin' | 'gather' | 'settled' | 'retract'
type SpreadPromoteStyle = 'centerSpin' | 'scatter'

interface SpreadRetractOptions {
  onComplete?: () => void
  /** Lift the folder back up while the cards return. Defaults to on for a close. */
  undock?: boolean
}

interface ContactListProps {
  onBack: () => void
  stackHidden?: boolean
  contentHidden?: boolean
  measureOnly?: boolean
  morphCoverActive?: boolean
  listRevealCount?: number | null
  listRevealActive?: boolean
  compactHeader?: boolean
  /** After drawer morph: show home hero instead of “contact files” title. */
  showHomeHero?: boolean
}

export default function ContactList({
  onBack,
  stackHidden = false,
  contentHidden = false,
  measureOnly = false,
  morphCoverActive = false,
  listRevealCount = null,
  listRevealActive = false,
  compactHeader = false,
  showHomeHero = false,
}: ContactListProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [exitIds, setExitIds] = useState<Set<string>>(() => new Set())
  const [listScrolled, setListScrolled] = useState(false)
  /** Drives close animation after activeId clears so scroll/taps unlock while the folder animates shut. */
  const [closingId, setClosingId] = useState<string | null>(null)
  const [centerOffsetY, setCenterOffsetY] = useState(0)
  const [closePhase, setClosePhase] = useState<ClosePhase>(null)
  /** After the preview, dock the folder while keeping the cards in place. */
  const [folderDocked, setFolderDocked] = useState(false)
  const [spreadPhase, setSpreadPhase] = useState<SpreadTimelinePhase | null>(null)
  const [spreadPromoteStyle, setSpreadPromoteStyle] = useState<SpreadPromoteStyle | null>(null)
  const [spreadLayouts, setSpreadLayouts] = useState<SpreadCardLayout[] | null>(null)
  const [spreadOrigin, setSpreadOrigin] = useState<{ x: number; y: number } | null>(null)
  const [dockPinBaselineY, setDockPinBaselineY] = useState<number | null>(null)
  const [spreadRetractUndock, setSpreadRetractUndock] = useState(false)
  const [pileFocusScrim, setPileFocusScrim] = useState<PileFocusScrimState>({
    active: false,
    dismissing: false,
  })
  const viewHostRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLElement>(null)
  const closeTimersRef = useRef<ReturnType<typeof setTimeout>[]>([])
  const spreadTimersRef = useRef<ReturnType<typeof setTimeout>[]>([])
  const dockSinkRef = useRef(0)
  const spreadRetractRef = useRef<(options?: SpreadRetractOptions) => void>(() => {})

  const blockPageScroll = Boolean(activeId)
  const elasticEnabled = !measureOnly && !activeId && !listRevealActive
  const stackContacts = measureOnly ? contacts.slice(0, MORPH_FOLDER_COUNT) : contacts

  const {
    elasticOffsets,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    suppressNextClick,
  } = useElasticFolderStack({
    containerRef: scrollRef,
    itemCount: stackContacts.length,
    enabled: elasticEnabled,
  })

  const clearCloseTimers = () => {
    closeTimersRef.current.forEach(clearTimeout)
    closeTimersRef.current = []
  }

  const clearSpreadTimers = () => {
    spreadTimersRef.current.forEach(clearTimeout)
    spreadTimersRef.current = []
  }

  useEffect(
    () => () => {
      clearCloseTimers()
      clearSpreadTimers()
    },
    [],
  )

  const resetDockState = () => {
    clearSpreadTimers()
    setSpreadPhase(null)
    setSpreadPromoteStyle(null)
    setSpreadLayouts(null)
    setSpreadOrigin(null)
    setFolderDocked(false)
    setDockPinBaselineY(null)
    dockSinkRef.current = 0
  }

  spreadRetractRef.current = ({
    onComplete,
    undock = Boolean(onComplete),
  }: SpreadRetractOptions = {}) => {
    clearSpreadTimers()
    const sink = dockSinkRef.current
    flushSync(() => {
      setSpreadRetractUndock(undock)
      setSpreadPhase('retract')
    })
    if (undock) {
      setCenterOffsetY((prev) => prev - sink)
    }
    spreadTimersRef.current.push(
      window.setTimeout(() => {
        setSpreadRetractUndock(false)
        if (onComplete) onComplete()
        else setSpreadPhase('hold')
      }, SPREAD_PROMOTE.undockDurationMs + SPREAD_CARD_STAGGER_SPAN_MS),
    )
  }

  const handleSpinComplete = () => {
    setSpreadPhase((phase) => phase === 'centerSpin' ? 'settled' : phase)
  }

  const beginStackCloseSequence = (contactId: string) => {
    const activeIndex = contacts.findIndex((contact) => contact.id === contactId)
    const maxRevealSteps = activeIndex >= 0 ? getMaxRevealSteps(activeIndex, contacts.length) : 0
    const totalRevealMs = REVEAL_DURATION_MS + maxRevealSteps * REVEAL_STAGGER_MS
    const returnStartMs = FOLD_DURATION_MS
    const returnEndMs = returnStartMs + RETURN_DURATION_MS
    const revealStartMs = returnEndMs - REVEAL_OVERLAP_MS

    resetDockState()
    dockSinkRef.current = 0
    setClosingId(contactId)
    setActiveId(null)
    setClosePhase('folding')

    closeTimersRef.current.push(
      window.setTimeout(() => {
        setCenterOffsetY(0)
        setClosePhase('returning')
      }, returnStartMs),
    )

    closeTimersRef.current.push(
      window.setTimeout(() => {
        setClosePhase('revealing')
      }, revealStartMs),
    )

    closeTimersRef.current.push(
      window.setTimeout(() => {
        setClosingId(null)
        setClosePhase(null)
      }, revealStartMs + totalRevealMs),
    )
  }

  /**
   * Tail after the page-center pause — one backdrop tap plays both segments:
   * 1. the cards slide back into the pocket while the folder stays docked,
   * 2. the pocket layer takes over, then the folder floats up and closes itself.
   */
  const beginDockShowcaseExit = (contactId: string) => {
    spreadRetractRef.current({
      undock: false,
      onComplete: () => {
        setSpreadPhase('hold')
        spreadTimersRef.current.push(
          window.setTimeout(() => {
            spreadRetractRef.current({
              undock: true,
              onComplete: () => beginStackCloseSequence(contactId),
            })
          }, 0),
        )
      },
    })
  }

  const handleClose = () => {
    if (!activeId || closePhase || spreadPhase === 'retract') return
    /** Let the portal focus mask dismiss the enlarged card before retracting the spread. */
    if (pileFocusScrim.active && !pileFocusScrim.dismissing) return

    if (folderDocked && spreadLayouts) {
      /** Parked at page center: play the full tail instead of jumping straight to the close. */
      if (spreadPhase === 'settled') {
        beginDockShowcaseExit(activeId)
        return
      }
      spreadRetractRef.current({ onComplete: () => beginStackCloseSequence(activeId) })
      return
    }

    beginStackCloseSequence(activeId)
  }

  const folderOffsetToViewportCenter = (container: HTMLElement, folderEl: HTMLElement) => {
    const containerRect = container.getBoundingClientRect()
    const folderRect = folderEl.getBoundingClientRect()
    return (
      containerRect.top +
      containerRect.height / 2 -
      (folderRect.top + folderRect.height / 2)
    )
  }

  const handleActivate = (id: string, element: HTMLElement) => {
    if (activeId) return

    if (closePhase) {
      clearCloseTimers()
      setClosingId(null)
      setClosePhase(null)
      setCenterOffsetY(0)
      resetDockState()
    }

    const container = scrollRef.current
    if (!container) return

    // Only sheets that can cross the viewport during the dive need a spring.
    // Keep every layout slot, including the sheets above a scrolled viewport.
    const viewport = container.getBoundingClientRect()
    const visible = new Set<string>()
    for (const sheet of container.querySelectorAll<HTMLElement>('[data-project-id]')) {
      const rect = sheet.getBoundingClientRect()
      const margin = 40
      if (rect.top < viewport.bottom + margin && rect.bottom + INACTIVE_DIVE_Y > viewport.top - margin) {
        visible.add(sheet.dataset.projectId!)
      }
    }
    setExitIds(visible)

    // Pocket order is back to front. Start the visible trio before the other
    // sheets mount, without prefetching anything during a scroll or loading MP4s.
    const trio = innerPocketTrioCount(innerCardsForProjectId(id))
    for (const art of innerPocketArtForProjectId(id).slice(-trio).reverse()) {
      if (!art.src) continue
      const image = new Image()
      image.fetchPriority = 'high'
      image.src = art.src
      void image.decode().catch(() => { /* The mounted img still handles loading. */ })
    }

    resetDockState()
    setCenterOffsetY(folderOffsetToViewportCenter(container, element))
    setActiveId(id)
  }

  const handleDockFolder = (id: string, element: HTMLElement) => {
    if (activeId !== id || folderDocked || closePhase) return

    const container = scrollRef.current
    if (!container) return

    const cardEls = [...element.querySelectorAll<HTMLElement>('[data-inner-pocket-card]')]
    const pocketLayout = innerCardsForProjectId(id)
    if (cardEls.length < pocketLayout.length) return

    const host = viewHostRef.current
    if (!host) return

    const baselineY = centerOffsetY

    flushSync(() => {
      setDockPinBaselineY(baselineY)
      setSpreadOrigin(spreadClusterOriginFromHost(host))
      setSpreadLayouts(
        generateSpreadCardLayouts(hashFolderSeed(id), innerPocketSpreadCount(pocketLayout)),
      )
      setSpreadPromoteStyle('centerSpin')
      setSpreadPhase('hold')
      setFolderDocked(true)
    })

    const dockSink = folderOffsetToDockPeek(container, element)
    dockSinkRef.current = dockSink
    flushSync(() => {
      setCenterOffsetY((prev) => prev + dockSink)
    })

    spreadTimersRef.current.push(
      window.setTimeout(() => setSpreadPhase('centerSpin'), SPREAD_PROMOTE.folderDockSettleMs),
    )
  }

  const focusedFolderId = activeId ?? closingId

  const getMode = (id: string): FolderMode => {
    if (!focusedFolderId) return 'default'

    if (id === focusedFolderId) {
      if (closePhase === 'folding') return 'closing'
      if (closePhase === 'returning' || closePhase === 'revealing') return 'returning'
      return 'active'
    }

    if (closePhase === 'revealing') return 'revealing'
    return exitIds.has(id) ? 'inactive' : 'offscreen'
  }

  const activeIndex = focusedFolderId
    ? contacts.findIndex((contact) => contact.id === focusedFolderId)
    : -1
  const isOverlayOpen = Boolean(activeId)
  /** Docked center-spin cards paint scrim in the portal — skip the scroll-layer mask to avoid banding. */
  const portalSpreadScrim =
    folderDocked &&
    spreadLayouts != null &&
    spreadPhase != null &&
    spreadPhase !== 'hold'
  /** Hero / title copy hides while a folder is focused; returns during stack sibling reveal. */
  const upperCopyHidden = Boolean(focusedFolderId) && closePhase !== 'revealing'
  const upperCopyRevealing = closePhase === 'revealing'
  /** On close, siblings stay in stack slots (no dive) until reveal — avoids a second visible row. */
  const stackSiblingsCollapsed =
    closePhase === 'folding' || closePhase === 'returning' || closePhase === 'revealing'

  const hideStack = stackHidden && !measureOnly
  const hideContent = contentHidden || measureOnly
  const useNativeScroll = !elasticEnabled

  /** Keep every folder in layout; only opacity changes to avoid stack jumping. */
  const getFolderPresentation = (index: number) => {
    if (measureOnly) {
      return { hidden: true, entering: false }
    }

    if (hideStack) {
      return { hidden: true, entering: false }
    }

    if (morphCoverActive && index < MORPH_FOLDER_COUNT) {
      return { hidden: true, entering: false }
    }

    if (listRevealActive && listRevealCount !== null) {
      if (index < MORPH_FOLDER_COUNT && morphCoverActive) {
        return { hidden: true, entering: false }
      }

      if (index < MORPH_FOLDER_COUNT) {
        return { hidden: false, entering: false }
      }

      if (index < listRevealCount) {
        return {
          hidden: false,
          entering: index >= MORPH_FOLDER_COUNT && index >= listRevealCount - TAIL_ENTER_BATCH,
        }
      }

      return { hidden: true, entering: false }
    }

    return { hidden: false, entering: false }
  }

  return (
    <div
      ref={viewHostRef}
      className={`relative flex-1 min-h-0${measureOnly ? ' folder-stack-measure-root' : ''}${
        folderDocked ? ' folder-view--docked' : ''
      }`}
    >
      {!hideContent && !upperCopyHidden && (
        <BackToCabinetButton onClick={onBack} scrolled={listScrolled} scrollRef={scrollRef} />
      )}
      <main
        ref={scrollRef}
        className={`relative h-full w-full no-scrollbar overscroll-contain pb-[var(--app-pad-bottom)] ${
          showHomeHero ? '' : 'pt-[var(--app-pad-top)]'
        }${
          folderDocked ? ' folder-scroll--docked' : ''
        }${
          upperCopyHidden ? ' folder-scroll--upper-copy-hidden' : ''
        }${
          upperCopyRevealing ? ' folder-scroll--upper-copy-revealing' : ''
        } ${
          /**
           * Stay a scroll box while a folder is open: `overflow: visible` would drop the
           * element's scroll offset and snap the whole stack back to the top.
           */
          blockPageScroll
            ? 'overflow-hidden touch-pan-y folder-scroll--overlay-open'
            : useNativeScroll
              ? 'overflow-y-auto touch-pan-y'
              : 'overflow-y-auto touch-none'
        }`}
        data-purpose="files-scroll-container"
        onScroll={(event) => setListScrolled(event.currentTarget.scrollTop > 0)}
        onPointerDownCapture={onPointerDown}
        onPointerMoveCapture={onPointerMove}
        onPointerUpCapture={onPointerUp}
        onPointerCancelCapture={onPointerUp}
      >
        <div
          aria-hidden={!pileFocusScrim.active || portalSpreadScrim}
          className="folder-pile-focus-page-mask"
          data-purpose="pile-focus-page-mask"
          style={{
            opacity:
              pileFocusScrim.active && !portalSpreadScrim
              ? pileFocusScrim.dismissing
                ? 0
                : SPREAD_PROMOTE.pileFocusMaskOpacity
              : 0,
            transition: pileFocusScrim.dismissing
              ? `opacity ${SPREAD_PROMOTE.centerFocusDurationSec}s cubic-bezier(0.33, 0, 0.18, 1)`
              : 'opacity 0.32s ease-out',
          }}
        />
        {isOverlayOpen && !closePhase && (
          <button
            type="button"
            aria-label="Close folder"
            className="folder-close-backdrop fixed inset-0 z-[10] cursor-default border-0 bg-transparent p-0"
            onClick={handleClose}
          />
        )}

        <div
          className={`folder-files-layout${showHomeHero ? ' folder-files-layout--home-hero' : ''}`}
        >
          {showHomeHero ? (
            <section
              className={`cabinet-home-hero-region relative shrink-0 select-none${
                hideContent ? ' invisible' : ''
              }`}
              data-purpose="title-slot"
              aria-hidden={hideContent}
            >
              <CabinetHomeHero inlinePad={false} />
            </section>
          ) : (
            <section
              className={`app-inline-pad relative shrink-0 pb-2 pt-4 select-none${
                hideContent ? ' invisible' : ''
              }`}
              data-purpose="title-slot"
              aria-hidden={hideContent}
            >
              <h1 className="mt-11 text-[clamp(15px,4.5vw,18px)] font-normal tracking-tight text-neutral-900 lowercase pl-1">
                contact files
              </h1>
            </section>
          )}

          {!compactHeader && !showHomeHero && (
            <div
              className="folder-files-hero-reserve app-inline-pad"
              data-purpose="folder-files-hero-reserve"
              aria-hidden={hideContent}
            />
          )}

          <div
            className={`relative z-[50] flex flex-col w-full folder-stack ${
              isOverlayOpen && !closePhase ? 'pointer-events-none' : ''
            }${hideStack ? ' invisible' : ''}`}
            id="cards-stack"
            aria-hidden={hideStack}
          >
            {stackContacts.map((contact, index) => {
            const revealStep =
              closePhase === 'revealing' && activeIndex >= 0
                ? getRevealStep(index, activeIndex)
                : -1

            const { hidden: folderHidden, entering: folderEntering } = getFolderPresentation(index)

            if (measureOnly) {
              return (
                <div
                  key={contact.id}
                  data-folder-index={index}
                  className="elastic-folder-wrapper opacity-0 pointer-events-none"
                >
                  <div
                    data-purpose="contact-card"
                    className="relative w-full shrink-0 select-none [container-type:inline-size]"
                    style={{ aspectRatio: FOLDER_ASPECT_RATIO }}
                  />
                </div>
              )
            }

            return (
              <StackFolderItem
                key={contact.id}
                projectId={contact.id}
                volumeNumber={volumeNumberForProjectId(contact.id)}
                stackIndex={index}
                name={contact.name}
                isLast={index === contacts.length - 1}
                mode={getMode(contact.id)}
                centerOffsetY={focusedFolderId === contact.id ? centerOffsetY : 0}
                revealDelay={revealStep >= 0 ? revealStep * REVEAL_STAGGER_MS : 0}
                elasticOffset={elasticOffsets[index]}
                shouldSuppressActivate={suppressNextClick}
                onActivate={(el) => handleActivate(contact.id, el)}
                onDockFolder={(el) => handleDockFolder(contact.id, el)}
                onSpinComplete={handleSpinComplete}
                focusAboveOverlay={activeId === contact.id && !closePhase}
                folderDocked={folderDocked && activeId === contact.id}
                dockPinBaselineY={
                  folderDocked && activeId === contact.id ? dockPinBaselineY : null
                }
                itemHidden={folderHidden}
                itemEntering={folderEntering}
                stackSiblingCollapsed={
                  stackSiblingsCollapsed && contact.id !== focusedFolderId
                }
                pocketInnerCards={contact.id === focusedFolderId}
                spreadPhase={
                  activeId === contact.id ? spreadPhase : null
                }
                spreadPromoteStyle={
                  activeId === contact.id ? spreadPromoteStyle : null
                }
                spreadLayouts={
                  activeId === contact.id ? spreadLayouts : null
                }
                spreadOrigin={activeId === contact.id ? spreadOrigin : null}
                spreadPortalRoot={viewHostRef.current}
                centerYSyncUndock={
                  contact.id === activeId && spreadPhase === 'retract' && spreadRetractUndock
                }
                dockSinkPx={
                  activeId === contact.id ? dockSinkRef.current : 0
                }
                spreadRetractUndock={
                  activeId === contact.id && spreadRetractUndock
                }
                innerCards={innerCardsForProjectId(contact.id)}
                innerCardArt={innerPocketArtForProjectId(contact.id)}
                onPileCardFocusChange={
                  activeId === contact.id ? setPileFocusScrim : undefined
                }
                onSettledSpreadBackdropClick={
                  activeId === contact.id ? handleClose : undefined
                }
              />
            )
          })}
          </div>
        </div>
      </main>

    </div>
  )
}
