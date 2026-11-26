import type { CSSProperties } from 'react'
import { cn } from '@/shared/lib/cn'

export interface BookCoverProps {
  title: string
  author: string
  theme: { background: string; foreground: string; accent: string }
  /** When the surrounding card already names the book, hide the cover from assistive tech. */
  decorative?: boolean
  className?: string
}

/**
 * Typographic placeholder cover. Rendered with CSS (no network, no layout shift)
 * and sized with container-query units so text scales with the cover width.
 */
export function BookCover({ title, author, theme, decorative = false, className }: BookCoverProps) {
  const style: CSSProperties = {
    backgroundColor: theme.background,
    color: theme.foreground,
    containerType: 'inline-size',
  }

  return (
    <div
      className={cn('relative aspect-[2/3] w-full overflow-hidden rounded-[4px] shadow-sm', className)}
      style={style}
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': `Cover of ${title} by ${author}` })}
    >
      {/* Spine highlight */}
      <span
        className="absolute inset-y-0 left-0 w-[6%] bg-black/15"
        style={{ boxShadow: 'inset -1px 0 0 rgb(255 255 255 / 0.18)' }}
      />
      <div className="flex h-full flex-col justify-between p-[12%] pr-[9%] pl-[16%]">
        <span className="block h-[2%] w-[22%] rounded-full" style={{ backgroundColor: theme.accent }} />
        <p
          className="font-serif leading-[1.1] font-semibold text-balance [overflow-wrap:anywhere]"
          style={{ fontSize: '9.5cqw', display: '-webkit-box', WebkitLineClamp: 5, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
        >
          {title}
        </p>
        <p
          className="font-sans font-medium tracking-wide uppercase [overflow-wrap:anywhere]"
          style={{ fontSize: '7.5cqw', color: theme.accent, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
        >
          {author}
        </p>
      </div>
    </div>
  )
}
