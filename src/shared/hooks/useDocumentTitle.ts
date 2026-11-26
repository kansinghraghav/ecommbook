import { useEffect } from 'react'

const SITE_NAME = 'Folio'

/**
 * Sets the tab title (and what screen readers announce on navigation) to "<title> | Folio".
 * Pass undefined while the title is not known yet. The title that was in place before
 * (the default from index.html) is restored when the page unmounts.
 */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    if (!title) return
    const previous = document.title
    document.title = `${title} | ${SITE_NAME}`
    return () => {
      document.title = previous
    }
  }, [title])
}
