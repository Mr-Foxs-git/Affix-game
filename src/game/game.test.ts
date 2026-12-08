import { describe, expect, it } from 'vitest'
import { MORPHEME_BY_ID, MORPHEMES } from '../data/morphemes'
import { WORDS } from '../data/words'
import { dailyWord, dayNumber } from './daily'
import { isSolved, scoreGuess, slotFeedback } from './feedback'
import { metalFor, starCount } from './scoring'
import { emptyStats, recordDaily } from './storage'

const invisible = WORDS.find((w) => w.word === 'invisible')!
const portable = WORDS.find((w) => w.word === 'portable')!

describe('feedback', () => {
  it('is green for the right part', () => {
    expect(slotFeedback('vis', 'vis')).toBe('green')
  })
  it('is yellow for a different part with the same meaning', () => {
    expect(slotFeedback('un', 'in-not')).toBe('yellow')
    expect(slotFeedback('able', 'ible')).toBe('yellow')
  })
  it('is grey for a different meaning', () => {
    expect(slotFeedback('re', 'in-not')).toBe('grey')
  })
  it('scores the plan example: un- + vis + -able against in- + vis + -ible', () => {
    expect(scoreGuess(['un', 'vis', 'able'], invisible)).toEqual(['yellow', 'green', 'yellow'])
  })
  it('skips slots the word does not use', () => {
    const fb = scoreGuess([null, 'port', 'able'], portable)
    expect(fb).toEqual([null, 'green', 'green'])
    expect(isSolved(fb)).toBe(true)
  })
})

describe('scoring', () => {
  it('gives 7 minus guesses used', () => {
    expect(starCount(1, true)).toBe(6)
    expect(starCount(3, true)).toBe(4)
    expect(starCount(6, true)).toBe(1)
    expect(starCount(6, false)).toBe(0)
  })
  it('drops a metal per hint', () => {
    expect([0, 1, 2, 3, 4].map(metalFor)).toEqual(['platinum', 'gold', 'silver', 'bronze', 'bronze'])
  })
})

describe('streaks', () => {
  it('continues only from yesterday', () => {
    let s = recordDaily(emptyStats(), true, 3, '2026-12-08', '2026-12-07')
    expect(s.currentStreak).toBe(1)
    s = recordDaily(s, true, 2, '2026-12-09', '2026-12-08')
    expect(s.currentStreak).toBe(2)
    s = recordDaily(s, true, 2, '2026-12-11', '2026-12-10')
    expect(s.currentStreak).toBe(1)
    expect(s.bestStreak).toBe(2)
    expect(s.distribution).toEqual([0, 2, 1, 0, 0, 0])
  })
})

describe('content', () => {
  it('every word points at real parts of the right type', () => {
    for (const w of WORDS) {
      const slots = [['prefix', w.prefix], ['root', w.root], ['suffix', w.suffix]] as const
      for (const [type, p] of slots) {
        if (!p) continue
        const m = MORPHEME_BY_ID[p.id]
        expect(m, `${w.word}: ${p.id}`).toBeDefined()
        expect(m.type, `${w.word}: ${p.id}`).toBe(type)
      }
    }
  })
  it('has unique words and morpheme ids', () => {
    expect(new Set(WORDS.map((w) => w.word)).size).toBe(WORDS.length)
    expect(new Set(MORPHEMES.map((m) => m.id)).size).toBe(MORPHEMES.length)
  })
  it('has about 50 or more words', () => {
    expect(WORDS.length).toBeGreaterThanOrEqual(50)
  })
  it('picks the same daily word all day and changes the next day', () => {
    const a = dailyWord(new Date(2026, 11, 8, 8))
    expect(dailyWord(new Date(2026, 11, 8, 22))).toBe(a)
    expect(dailyWord(new Date(2026, 11, 9, 8))).not.toBe(a)
    expect(dayNumber(new Date(2026, 11, 1))).toBe(1)
  })
})
