import { cn } from '@/shared/lib/cn'

type ContainerProps<T extends React.ElementType> = {
  as?: T
  className?: string
} & Omit<React.ComponentPropsWithoutRef<T>, 'as' | 'className'>

/** Centres content to the 1280px max width with responsive gutters. */
export function Container<T extends React.ElementType = 'div'>({ as, className, ...props }: ContainerProps<T>) {
  const Component: React.ElementType = as ?? 'div'
  return <Component className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8', className)} {...props} />
}
