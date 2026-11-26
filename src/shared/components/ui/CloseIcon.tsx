export interface CloseIconProps {
  className?: string
  strokeWidth?: number
}

/** Decorative "×" icon. Put the accessible name on the button that contains it. */
export function CloseIcon({ className = 'size-6', strokeWidth = 1.75 }: CloseIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}
