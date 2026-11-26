/**
 * Canonical form used for matching: lower-case, accents removed, apostrophes
 * dropped and every other symbol treated as a word break.
 * "The Cartographer’s Daughter" → "the cartographers daughter", "Sci-Fi" → "sci fi".
 */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
