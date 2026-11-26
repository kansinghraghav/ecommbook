import { cn } from '@/shared/lib/cn'

export interface BadgeProps {
  tone?: 'accent' | 'primary' | 'neutral'
  children: React.ReactNode
  className?: string
}

const tones = {
  accent: 'bg-accent text-white',
  primary: 'bg-primary text-white',
  neutral: 'bg-sand text-ink',
}

export function Badge({ tone = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide uppercase',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
