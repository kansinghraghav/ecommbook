import { useModalDialog } from '@/shared/hooks/useModalDialog'
import { CloseIcon } from './CloseIcon'
import { IconButton } from './IconButton'

interface BottomSheetProps {
  open: boolean
  onClose: () => void
  title: string
  /** Sticky footer, typically the primary action. */
  footer?: React.ReactNode
  children: React.ReactNode
}

/**
 * Mobile bottom sheet on the native <dialog> element, which provides focus
 * trapping, Esc-to-close, an inert background and focus restoration.
 */
export function BottomSheet({ open, onClose, title, footer, children }: BottomSheetProps) {
  const dialogRef = useModalDialog(open)

  return (
    // Backdrop click is a mouse convenience only; Esc and the close button cover keyboard users.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={dialogRef}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[85dvh] w-full max-w-none overflow-hidden rounded-t-2xl bg-surface p-0 shadow-overlay backdrop:bg-ink/50 open:flex open:flex-col"
    >
      <div className="flex items-center justify-between border-b border-line py-2 pr-2 pl-4">
        <h2 className="font-sans text-lg font-semibold">{title}</h2>
        <IconButton label={`Close ${title.toLowerCase()}`} onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </div>
      <div className="flex-1 overflow-y-auto p-4">{children}</div>
      {footer && <div className="border-t border-line p-4">{footer}</div>}
    </dialog>
  )
}
