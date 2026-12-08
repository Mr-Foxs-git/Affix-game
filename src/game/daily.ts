import { WORDS } from '../data/words'
import type { Word } from './types'

// Day 1 of the daily puzzle. Changing this re-numbers every puzzle.
const EPOCH = new Date(2026, 11, 1) // 1 Dec 2026, local time

export function localDateKey(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function dayNumber(d = new Date()): number {
  const start = new Date(EPOCH.getFullYear(), EPOCH.getMonth(), EPOCH.getDate())
  const today = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  return Math.round((today.getTime() - start.getTime()) / 86_400_000) + 1
}

// A fixed shuffle so consecutive days mix difficulties, the same for everyone.
function seededOrder(n: number, seed: number): number[] {
  const order = Array.from({ length: n }, (_, i) => i)
  let s = seed
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

const ORDER = seededOrder(WORDS.length, 20261201)

export function dailyWord(d = new Date()): Word {
  const n = dayNumber(d)
  const idx = ((n - 1) % WORDS.length + WORDS.length) % WORDS.length
  return WORDS[ORDER[idx]]
}

export function msUntilTomorrow(d = new Date()): number {
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)
  return t.getTime() - d.getTime()
}
