interface BackToCabinetButtonProps {
  onClick: () => void
  scrolled: boolean
}

export default function BackToCabinetButton({ onClick, scrolled }: BackToCabinetButtonProps) {
  return (
    <button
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
