import { morpheme } from '../data/morphemes'
import type { AnswerPart, Feedback, Guess, Word } from './types'

export const SLOT_TYPES = ['prefix', 'root', 'suffix'] as const

export function answerParts(word: Word): [AnswerPart | null, AnswerPart | null, AnswerPart | null] {
  return [word.prefix, word.root, word.suffix]
}

export function answerIds(word: Word): Guess {
  return answerParts(word).map((p) => p?.id ?? null) as Guess
}

/**
 * Score one slot: green when the morpheme is right, yellow when it is a
 * different morpheme with the same meaning group, grey otherwise.
 */
export function slotFeedback(guessId: string, answerId: string): Feedback {
  if (guessId === answerId) return 'green'
  if (morpheme(guessId).group === morpheme(answerId).group) return 'yellow'
  return 'grey'
}

/** Feedback for a whole guess. Slots the word does not use come back null. */
export function scoreGuess(guess: Guess, word: Word): (Feedback | null)[] {
  const answer = answerIds(word)
  return answer.map((a, i) => {
    if (a === null) return null
    const g = guess[i]
    if (g === null) throw new Error('Guess is missing a part')
    return slotFeedback(g, a)
  })
}

export function isSolved(feedback: (Feedback | null)[]): boolean {
  return feedback.every((f) => f === null || f === 'green')
}

/** How a part is spelled in this word (im- in impossible), else its bank form */
export function displayForm(part: AnswerPart): string {
  return part.display ?? morpheme(part.id).form
}
