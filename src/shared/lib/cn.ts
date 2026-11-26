type ClassValue = string | false | null | undefined

/** Joins truthy class names. Keeps conditional styling readable without a dependency. */
export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(' ')
}
