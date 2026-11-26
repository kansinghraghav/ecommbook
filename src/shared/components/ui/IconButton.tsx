import { cn } from '@/shared/lib/cn'

export interface IconButtonProps extends React.ComponentProps<'button'> {
  /** Required: icon-only buttons need an accessible name. */
  label: string
}

export function IconButton({ label, className, type = 'button', children, ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(
        'relative inline-flex size-11 items-center justify-center rounded-md text-ink transition-colors duration-150 hover:bg-sand',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
