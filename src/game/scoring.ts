import type { Metal } from './types'

export const MAX_GUESSES = 6

/** Stars = 7 minus guesses used (6 on the first guess, 1 on the sixth); 0 if not solved */
export function starCount(guessesUsed: number, solved: boolean): number {
  if (!solved) return 0
  return Math.max(0, MAX_GUESSES + 1 - guessesUsed)
}

/** No hints = platinum, 1 = gold, 2 = silver, 3 or more = bronze */
export function metalFor(hintsUsed: number): Metal {
  if (hintsUsed <= 0) return 'platinum'
  if (hintsUsed === 1) return 'gold'
  if (hintsUsed === 2) return 'silver'
  return 'bronze'
}

export const METAL_ORDER: Metal[] = ['platinum', 'gold', 'silver', 'bronze']
