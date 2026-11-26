import { useEffect, useRef } from 'react'

/**
 * Keeps a native <dialog> in sync with `open` state. showModal() provides focus trapping,
 * Esc-to-close, an inert background and focus restoration, so none of that is reimplemented.
 */
export function useModalDialog(open: boolean) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return ref
}
