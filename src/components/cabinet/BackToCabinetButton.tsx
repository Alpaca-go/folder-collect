import { useLayoutEffect, useRef, useState, type RefObject } from 'react'

interface BackToCabinetButtonProps {
  onClick: () => void
  scrolled: boolean
  scrollRef: RefObject<HTMLElement>
}

export default function BackToCabinetButton({ onClick, scrolled, scrollRef }: BackToCabinetButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [overlaps, setOverlaps] = useState(false)

  useLayoutEffect(() => {
    const button = buttonRef.current
    const list = scrollRef.current
    if (!button || !list) return

    // Track the visible pill, excluding the extra vertical tap area.
    let observer: IntersectionObserver | undefined
    const resize = new ResizeObserver(() => {
      observer?.disconnect()
      const rect = button.getBoundingClientRect()
      const inset = parseFloat(getComputedStyle(button, '::before').top)
      const margins = [rect.top + inset, innerWidth - rect.right, innerHeight - rect.bottom + inset, rect.left]
      const hits = new Set<Element>()
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) hits.add(entry.target)
          else hits.delete(entry.target)
        }
        setOverlaps(hits.size > 0)
      }, { rootMargin: margins.map(value => `${-value}px`).join(' ') })
      list.querySelectorAll('[data-folder-index]').forEach(folder => observer?.observe(folder))
    })
    resize.observe(button)
    resize.observe(list)
    return () => {
      resize.disconnect()
      observer?.disconnect()
    }
  }, [scrollRef])

  return (
    <button
      ref={buttonRef}
      data-overlaps-folder={overlaps || undefined}
      type="button"
      onClick={onClick}
      className={`cabinet-home-back${scrolled ? ' cabinet-home-back--scrolled' : ''}`}
      data-purpose="cabinet-back"
    >
      <svg className="cabinet-home-back-icon" viewBox="6 2 12 20" aria-hidden>
        <path
          d="M16,22L6,12L16,2l1.78,1.77L9.55,12l8.23,8.23L16,22Z"
          fill="currentColor"
        />
      </svg>
      <span className="cabinet-home-back-label">back to cabinet</span>
    </button>
  )
}
