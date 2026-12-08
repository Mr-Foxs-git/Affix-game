import { useCallback, useEffect, useMemo, useState } from 'react'
import { Game } from './components/Game'
import { Help } from './components/Help'
import { LearnCard, PART_COLOURS } from './components/LearnCard'
import { Results } from './components/Results'
import { MORPHEMES, morpheme } from './data/morphemes'
import { WORDS } from './data/words'
import { dailyWord, dayNumber, localDateKey } from './game/daily'
import {
  type Collection,
  type RoundState,
  type Stats,
  hasSeenHelp,
  loadCollection,
  loadDaily,
  loadStats,
  markHelpSeen,
  recordDaily,
  saveCollection,
  saveDaily,
  saveStats,
} from './game/storage'
import type { Word } from './game/types'

type View = 'daily' | 'practice' | 'parts' | 'stats'
type Overlay = null | 'help' | 'learn' | 'results'
type Level = 0 | 1 | 2 | 3

const LEVEL_NAME = ['Any level', 'Easy', 'Medium', 'Hard'] as const
const newRound = (w: Word): RoundState => ({ word: w.word, guesses: [], hints: [], status: 'playing' })

function randomWord(level: Level, not?: string): Word {
  const pool = WORDS.filter((w) => (level === 0 || w.difficulty === level) && w.word !== not)
  return pool[Math.floor(Math.random() * pool.length)]
}

export default function App() {
  const today = localDateKey()
  const now = new Date()
  const yesterday = localDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))
  const daily = useMemo(() => dailyWord(), [])
  const dailyNo = dayNumber()

  const [view, setView] = useState<View>('daily')
  const [overlay, setOverlay] = useState<Overlay>(() => (hasSeenHelp() ? null : 'help'))
  const [dailyRound, setDailyRound] = useState<RoundState>(() => {
    const saved = loadDaily(today)
    return saved && saved.word === daily.word ? saved : newRound(daily)
  })
  const [stats, setStats] = useState<Stats>(loadStats)
  const [collection, setCollection] = useState<Collection>(loadCollection)
  const [practiceLevel, setPracticeLevel] = useState<Level>(0)
  const [practiceWord, setPracticeWord] = useState<Word>(() => randomWord(0))
  const [practiceRound, setPracticeRound] = useState<RoundState>(() => newRound(practiceWord))

  const inGame = view === 'daily' || view === 'practice'
  const word = view === 'practice' ? practiceWord : daily
  const round = view === 'practice' ? practiceRound : dailyRound
  const title = view === 'practice' ? 'Affix practice' : `Affix #${dailyNo}`

  const learn = useCallback(
    (w: Word) => {
      const next = { ...collection }
      for (const p of [w.prefix, w.root, w.suffix]) if (p && !next[p.id]) next[p.id] = today
      setCollection(next)
      saveCollection(next)
    },
    [collection, today],
  )

  const onDailyChange = (next: RoundState) => {
    setDailyRound(next)
    saveDaily(today, next)
    if (next.status !== 'playing' && dailyRound.status === 'playing') {
      const s = recordDaily(stats, next.status === 'won', next.guesses.length, today, yesterday)
      setStats(s)
      saveStats(s)
      learn(daily)
    }
  }

  const onPracticeChange = (next: RoundState) => {
    setPracticeRound(next)
    if (next.status !== 'playing' && practiceRound.status === 'playing') learn(practiceWord)
  }

  const nextPractice = (level: Level = practiceLevel) => {
    const w = randomWord(level, practiceWord.word)
    setPracticeWord(w)
    setPracticeRound(newRound(w))
    setView('practice')
    setOverlay(null)
  }

  const closeHelp = useCallback(() => {
    markHelpSeen()
    setOverlay(null)
  }, [])
  const closeOverlay = useCallback(() => setOverlay(null), [])
  const showLearn = useCallback(() => setOverlay('learn'), [])

  useEffect(() => {
    document.title = inGame ? `${title} · your daily fix` : 'Affix · your daily fix'
  }, [inGame, title])

  const nav: [View | 'help', string][] = [
    ['daily', 'Daily'],
    ['practice', 'Practice'],
    ['parts', 'My parts'],
    ['stats', 'Stats'],
    ['help', 'How to play'],
  ]

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex min-h-[52px] shrink-0 items-center justify-between gap-3 border-b border-line bg-white px-3 lg:h-[60px] lg:px-8">
        <div className="flex items-baseline gap-3.5">
          <h1 className="font-display text-lg font-bold tracking-tight whitespace-nowrap sm:text-xl lg:text-2xl">Affix</h1>
          <span className="hidden text-[13px] font-medium text-muted italic lg:inline">your daily fix</span>
          <span className="hidden text-[13px] text-muted sm:inline">
            {view === 'daily' ? `Daily #${dailyNo} · ${LEVEL_NAME[daily.difficulty]}` : view === 'practice' ? `Practice · ${LEVEL_NAME[practiceWord.difficulty]}` : ''}
          </span>
        </div>
        <nav className="-mr-1 flex gap-0.5 overflow-x-auto lg:gap-1.5">
          {nav.map(([v, label]) => {
            const current = v === view && overlay !== 'help'
            return (
              <button
                key={v}
                onClick={() => (v === 'help' ? setOverlay('help') : (setView(v), setOverlay(null)))}
                aria-current={current ? 'page' : undefined}
                className={`min-h-10 shrink-0 rounded-[10px] px-2 text-[13px] whitespace-nowrap lg:px-3.5 lg:text-sm ${current ? 'bg-chip font-semibold text-ink' : 'font-medium text-soft hover:bg-chip'} ${v === 'help' ? 'hidden sm:block' : ''}`}
              >
                {label}
              </button>
            )
          })}
          <button onClick={() => setOverlay('help')} aria-label="How to play" className="flex size-10 shrink-0 items-center justify-center rounded-full font-bold text-soft hover:bg-chip sm:hidden">
            ?
          </button>
        </nav>
      </header>

      <main className="min-h-0 flex-1">
        {view === 'practice' && (
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-2 px-3 pt-2 lg:px-8 lg:pt-4">
            <label htmlFor="level" className="text-[13px] font-medium text-soft">
              Level
            </label>
            <select
              id="level"
              value={practiceLevel}
              onChange={(e) => {
                const l = Number(e.target.value) as Level
                setPracticeLevel(l)
                nextPractice(l)
              }}
              className="min-h-9 rounded-lg border border-line-strong bg-white px-2 text-[13px]"
            >
              {LEVEL_NAME.map((n, i) => (
                <option key={n} value={i}>
                  {n}
                </option>
              ))}
            </select>
            <button onClick={() => nextPractice()} className="min-h-9 rounded-lg border border-line-strong bg-white px-3 text-[13px] font-semibold hover:bg-chip">
              New word
            </button>
          </div>
        )}
        {inGame && (
          <div className={view === 'practice' ? 'h-[calc(100%-44px)] lg:h-[calc(100%-52px)]' : 'h-full'}>
            <Game
              key={`${view}:${word.word}`}
              word={word}
              round={round}
              label={view === 'daily' ? `Daily #${dailyNo}` : 'Practice'}
              onChange={view === 'daily' ? onDailyChange : onPracticeChange}
              onShowLearn={showLearn}
            />
          </div>
        )}
        {view === 'parts' && <PartsView collection={collection} />}
        {view === 'stats' && <StatsView stats={stats} />}
      </main>

      {overlay === 'help' && <Help onClose={closeHelp} />}
      {overlay === 'learn' && inGame && <LearnCard word={word} round={round} onClose={closeOverlay} onResults={() => setOverlay('results')} />}
      {overlay === 'results' && inGame && (
        <Results
          title={title}
          word={word}
          round={round}
          stats={view === 'daily' ? stats : null}
          collection={collection}
          mode={view === 'daily' ? 'daily' : 'practice'}
          onClose={closeOverlay}
          onBack={showLearn}
          onPractice={() => nextPractice()}
        />
      )}
    </div>
  )
}

function PartsView({ collection }: { collection: Collection }) {
  const types = ['prefix', 'root', 'suffix'] as const
  const total = MORPHEMES.length
  const learned = Object.keys(collection).length
  return (
    <div className="mx-auto h-full max-w-[960px] overflow-y-auto px-4 py-5 lg:px-8">
      <h2 className="font-display text-3xl font-bold">My parts</h2>
      <p className="mt-1 text-soft">
        You have learned <b className="text-ink">{learned}</b> of {total} parts. Finish a puzzle to add its parts here.
      </p>
      {types.map((t) => {
        const list = MORPHEMES.filter((m) => m.type === t && collection[m.id])
        return (
          <section key={t} className="mt-5">
            <h3 className={`text-sm font-semibold tracking-wider uppercase ${PART_COLOURS[t].text}`}>
              {t === 'prefix' ? 'Prefixes' : t === 'root' ? 'Roots' : 'Suffixes'} · {list.length}
            </h3>
            {list.length === 0 ? (
              <p className="mt-2 text-sm text-muted">None yet.</p>
            ) : (
              <ul className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-2">
                {list.map((m) => (
                  <li key={m.id} className={`rounded-xl border border-line bg-white px-3 py-2`}>
                    <span className={`font-display text-lg font-bold ${PART_COLOURS[t].text}`}>{morpheme(m.id).form}</span>
                    <span className="ml-2 text-sm">“{m.meaning}”</span>
                    <div className="text-xs text-muted">{m.origin}</div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )
      })}
    </div>
  )
}

function StatsView({ stats }: { stats: Stats }) {
  const max = Math.max(1, ...stats.distribution)
  return (
    <div className="mx-auto h-full max-w-[640px] overflow-y-auto px-4 py-5 lg:px-8">
      <h2 className="font-display text-3xl font-bold">Stats</h2>
      <p className="mt-1 text-sm text-muted">Daily puzzles only. Saved in this browser.</p>
      <section className="mt-5 grid grid-cols-4 gap-2 text-center">
        {[
          [stats.played, 'Played'],
          [stats.played ? `${Math.round((stats.won / stats.played) * 100)}%` : '0%', 'Solved'],
          [stats.currentStreak, 'Streak'],
          [stats.bestStreak, 'Best streak'],
        ].map(([v, l]) => (
          <div key={l} className="rounded-xl border border-line bg-white py-3">
            <div className="font-display text-3xl font-bold">{v}</div>
            <div className="text-xs text-muted">{l}</div>
          </div>
        ))}
      </section>
      <h3 className="mt-6 text-sm font-semibold">Guesses to solve</h3>
      <div className="mt-2 flex flex-col gap-1.5">
        {stats.distribution.map((n, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <span className="w-3 font-semibold">{i + 1}</span>
            <div className="h-7 flex-1">
              <div
                className="flex h-full min-w-7 items-center justify-end rounded-md bg-right px-2 text-xs font-bold text-white"
                style={{ width: `${(n / max) * 100}%` }}
              >
                {n}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
