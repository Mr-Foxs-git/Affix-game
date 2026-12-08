import { useEffect, useState } from 'react'
import { morpheme } from '../data/morphemes'
import { msUntilTomorrow } from '../game/daily'
import { scoreGuess } from '../game/feedback'
import { MAX_GUESSES, metalFor, starCount } from '../game/scoring'
import type { Collection, RoundState, Stats } from '../game/storage'
import type { Word } from '../game/types'
import { FEEDBACK_STYLE } from './Game'
import { Modal } from './Modal'
import { Stars, metalTextColor } from './Stars'

const EMOJI = { green: '🟩', yellow: '🟨', grey: '⬜' } as const

export function shareText(title: string, word: Word, round: RoundState): string {
  const solved = round.status === 'won'
  const stars = starCount(round.guesses.length, solved)
  const metal = metalFor(round.hints.length)
  const grid = round.guesses
    .map((g) =>
      scoreGuess(g, word)
        .filter((f) => f !== null)
        .map((f) => EMOJI[f!])
        .join(''),
    )
    .join('\n')
  const score = solved ? `${round.guesses.length}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`
  const starLine = solved ? `${'⭐'.repeat(stars)} ${stars} ${metal} star${stars === 1 ? '' : 's'}` : 'No stars this time'
  return `${title} ${score}\n${starLine}\n${grid}`
}

function useCountdown() {
  const [ms, setMs] = useState(msUntilTomorrow())
  useEffect(() => {
    const t = setInterval(() => setMs(msUntilTomorrow()), 1000)
    return () => clearInterval(t)
  }, [])
  const s = Math.floor(ms / 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`
}

interface Props {
  title: string
  word: Word
  round: RoundState
  stats: Stats | null
  collection: Collection
  mode: 'daily' | 'practice'
  onClose: () => void
  onBack: () => void
  onPractice: () => void
}

export function Results({ title, word, round, stats, collection, mode, onClose, onBack, onPractice }: Props) {
  const solved = round.status === 'won'
  const stars = starCount(round.guesses.length, solved)
  const metal = metalFor(round.hints.length)
  const countdown = useCountdown()
  const [copied, setCopied] = useState(false)
  const feedback = round.guesses.map((g) => scoreGuess(g, word))
  const yellowSaves = feedback.flat().filter((f) => f === 'yellow').length
  const newParts = [word.prefix, word.root, word.suffix].filter((p) => p !== null).map((p) => p!.id)
  const learned = Object.keys(collection)

  const share = async () => {
    const text = shareText(title, word, round)
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ text })
        return
      }
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Share sheet closed or clipboard blocked: nothing to do.
    }
  }

  return (
    <Modal title="Results" onClose={onClose}>
      <div className="flex flex-col gap-4">
        <button onClick={onBack} aria-label="Back to the learn card" className="flex size-11 items-center justify-center rounded-full hover:bg-chip">
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <div className="-mt-2 flex flex-col gap-1.5 text-center">
          <h2 className="font-display text-[34px] font-bold tracking-tight">{solved ? (stars >= 4 ? 'Brilliant!' : 'Nice work!') : 'So close!'}</h2>
          <p className="text-[15px] text-soft">
            {solved ? (
              <>
                You built <b>{word.word}</b> in {round.guesses.length} {round.guesses.length === 1 ? 'guess' : 'guesses'}.
              </>
            ) : (
              <>
                The word was <b>{word.word}</b>. You will get the next one!
              </>
            )}
          </p>
        </div>

        <section aria-label="Share preview" className="flex flex-col items-center gap-2.5 self-center rounded-2xl border border-line bg-white px-5 py-4">
          <span className="font-display text-sm font-bold">
            {title} · {solved ? round.guesses.length : 'X'}/{MAX_GUESSES}
          </span>
          <Stars count={stars} metal={metal} />
          <span className="text-xs font-semibold" style={{ color: metalTextColor(metal) }}>
            {solved ? `${stars} ${metal} star${stars === 1 ? '' : 's'} · ` : ''}
            {round.hints.length === 0 ? 'no hints used' : `${round.hints.length} hint${round.hints.length === 1 ? '' : 's'} used`}
          </span>
          <div className="flex flex-col gap-[5px]">
            {feedback.map((row, r) => (
              <div key={r} className="flex justify-center gap-[5px]">
                {row.map((f, i) =>
                  f ? (
                    <span
                      key={i}
                      aria-label={FEEDBACK_STYLE[f].label}
                      className={`flex size-10 items-center justify-center rounded-lg text-[15px] font-bold ${FEEDBACK_STYLE[f].cls}`}
                    >
                      {FEEDBACK_STYLE[f].icon}
                    </span>
                  ) : null,
                )}
              </div>
            ))}
          </div>
          <span className="text-xs text-muted">
            {stats ? `Streak ${stats.currentStreak}` : 'Practice round'}
            {yellowSaves > 0 ? ` · ${yellowSaves} same-meaning save${yellowSaves === 1 ? '' : 's'}` : ''}
          </span>
        </section>

        <button onClick={share} className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-ink text-[15px] font-semibold text-white">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 3v12M7 8l5-5 5 5M5 14v5h14v-5" />
          </svg>
          {copied ? 'Copied! Paste it anywhere' : 'Share result'}
        </button>

        {stats && (
          <section className="grid grid-cols-4 gap-1.5 text-center">
            {[
              [stats.played, 'Played'],
              [stats.played ? `${Math.round((stats.won / stats.played) * 100)}%` : '0%', 'Solved'],
              [stats.currentStreak, 'Streak'],
              [stats.bestStreak, 'Best'],
            ].map(([v, l]) => (
              <div key={l}>
                <div className="font-display text-2xl font-bold">{v}</div>
                <div className="text-[11px] text-muted">{l}</div>
              </div>
            ))}
          </section>
        )}

        <section className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white px-3.5 py-3">
          <div className="flex items-baseline justify-between">
            <h3 className="text-sm font-semibold">Your parts collection</h3>
            <span className="text-[13px] text-muted">
              <b className="text-ink">{learned.length}</b> learned
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {newParts.map((id) => (
              <span key={id} className="rounded-lg bg-root-bg px-2.5 py-1 font-display text-sm font-bold text-root">
                {morpheme(id).form}
              </span>
            ))}
          </div>
        </section>

        <div className="text-center text-[13px] text-muted">
          {mode === 'daily' ? (
            <>
              Next puzzle in <b className="text-ink tabular-nums">{countdown}</b> ·{' '}
            </>
          ) : null}
          <button onClick={onPractice} className="font-semibold text-[#2563c9] underline-offset-2 hover:underline">
            {mode === 'daily' ? 'Play practice' : 'Next practice word'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
