import type { Guess } from './types'

export type HintKind = 'definition' | 'meaning' | 'origin' | 'sibling'
export interface Hint {
  kind: HintKind
  text: string
}

// Everything is saved in the browser only: no student accounts.

export interface RoundState {
  word: string
  guesses: Guess[]
  hints: Hint[]
  status: 'playing' | 'won' | 'lost'
}

export interface Stats {
  played: number
  won: number
  currentStreak: number
  bestStreak: number
  /** Date key of the last daily win, used to keep the streak going */
  lastWinDate: string | null
  /** Wins by guess count, index 0 = solved on guess 1 */
  distribution: number[]
}

/** Morpheme id -> date first learned */
export type Collection = Record<string, string>

const PREFIX = 'word-parts:'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Storage full or blocked (some school browsers): the game still works for this visit.
  }
}

export const loadDaily = (dateKey: string) => read<RoundState | null>(`daily:${dateKey}`, null)
export const saveDaily = (dateKey: string, s: RoundState) => write(`daily:${dateKey}`, s)

export const emptyStats = (): Stats => ({
  played: 0,
  won: 0,
  currentStreak: 0,
  bestStreak: 0,
  lastWinDate: null,
  distribution: [0, 0, 0, 0, 0, 0],
})
export const loadStats = () => read<Stats>('stats', emptyStats())
export const saveStats = (s: Stats) => write('stats', s)

export const loadCollection = () => read<Collection>('collection', {})
export const saveCollection = (c: Collection) => write('collection', c)

export const hasSeenHelp = () => read<boolean>('seen-help', false)
export const markHelpSeen = () => write('seen-help', true)

/** Update stats after a daily round ends. `yesterdayKey` keeps the streak. */
export function recordDaily(stats: Stats, won: boolean, guesses: number, todayKey: string, yesterdayKey: string): Stats {
  const next = { ...stats, distribution: [...stats.distribution] }
  next.played += 1
  if (won) {
    next.won += 1
    next.distribution[guesses - 1] += 1
    next.currentStreak = stats.lastWinDate === yesterdayKey ? stats.currentStreak + 1 : 1
    next.bestStreak = Math.max(next.bestStreak, next.currentStreak)
    next.lastWinDate = todayKey
  } else {
    next.currentStreak = 0
  }
  return next
}
