import { useEffect, useMemo, useRef, useState } from 'react'
import { MORPHEMES, morpheme } from '../data/morphemes'
import { SLOT_TYPES, answerIds, answerParts, displayForm, isSolved, scoreGuess } from '../game/feedback'
import { MAX_GUESSES, metalFor } from '../game/scoring'
import type { HintKind, RoundState } from '../game/storage'
import type { Feedback, Guess, Morpheme, PartType, Word } from '../game/types'

const TAB_LABEL: Record<PartType, string> = { prefix: 'Prefixes', root: 'Roots', suffix: 'Suffixes' }
const SLOT_LABEL: Record<PartType, string> = { prefix: 'Prefix', root: 'Root', suffix: 'Suffix' }

export const FEEDBACK_STYLE: Record<Feedback, { cls: string; icon: string; label: string }> = {
  green: { cls: 'bg-right text-white', icon: '✓', label: 'right part' },
  yellow: { cls: 'bg-close text-ink', icon: '≈', label: 'same meaning' },
  grey: { cls: 'bg-miss text-white', icon: '×', label: 'not in word' },
}

const HINTS: { kind: HintKind; label: string }[] = [
  { kind: 'definition', label: 'Show definition' },
  { kind: 'meaning', label: 'Reveal a part’s meaning' },
  { kind: 'origin', label: 'Reveal the root’s language' },
  { kind: 'sibling', label: 'Show a word with the same root' },
]

interface Props {
  word: Word
  round: RoundState
  label: string
  onChange: (next: RoundState) => void
  onShowLearn: () => void
}

const emptyGuess = (): Guess => [null, null, null]

/** Tooltip for a part: its meaning and where it comes from */
export const partTitle = (m: Morpheme) => `${m.form} means “${m.meaning}” · from ${m.origin}`

export function Game({ word, round, label, onChange, onShowLearn }: Props) {
  const answer = useMemo(() => answerIds(word), [word])
  const active = answer.map((a) => a !== null)
  // Parts already found (green) carry over to the next guess.
  const carryGreens = (guesses: Guess[]): Guess => {
    const last = guesses[guesses.length - 1]
    if (!last) return emptyGuess()
    const fb = scoreGuess(last, word)
    return last.map((id, i) => (fb[i] === 'green' ? id : null)) as Guess
  }
  const [current, setCurrent] = useState<Guess>(() => carryGreens(round.guesses))
  const firstOpen = (g: Guess) => {
    // Root first: it carries the core meaning, so it is the most useful place to start.
    const i = [1, 0, 2].find((idx) => active[idx] && g[idx] === null)
    return i === undefined ? null : SLOT_TYPES[i]
  }
  const [tab, setTab] = useState<PartType>(() => firstOpen(carryGreens(round.guesses)) ?? 'root')
  const [filter, setFilter] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [shake, setShake] = useState(0)
  const [hintsOpen, setHintsOpen] = useState(false)
  const filterRef = useRef<HTMLInputElement>(null)
  const playing = round.status === 'playing'

  useEffect(() => {
    if (!message) return
    const t = setTimeout(() => setMessage(null), 2200)
    return () => clearTimeout(t)
  }, [message])

  const feedback = useMemo(() => round.guesses.map((g) => scoreGuess(g, word)), [round.guesses, word])

  // Best colour each tile has earned so far, for fading used tiles in the bank.
  const tileStatus = useMemo(() => {
    const rank: Record<Feedback, number> = { grey: 0, yellow: 1, green: 2 }
    const map: Record<string, Feedback> = {}
    round.guesses.forEach((g, gi) =>
      g.forEach((id, si) => {
        const f = feedback[gi][si]
        if (!id || !f) return
        if (!map[id] || rank[f] > rank[map[id]]) map[id] = f
      }),
    )
    return map
  }, [round.guesses, feedback])

  // The bank shows every part up to the word's level (plus the answer's parts).
  const bankLevel = Math.max(word.difficulty, ...answer.filter(Boolean).map((id) => morpheme(id!).level))
  const bank = useMemo(() => {
    const q = filter.trim().toLowerCase().replace(/-/g, '')
    return MORPHEMES.filter((m) => m.type === tab && m.level <= bankLevel)
      .filter((m) => !q || m.form.replace(/-/g, '').startsWith(q) || m.meaning.toLowerCase().includes(q))
      .sort((a, b) => a.form.replace(/-/g, '').localeCompare(b.form.replace(/-/g, '')))
  }, [tab, bankLevel, filter])
  const tabCount = (t: PartType) => MORPHEMES.filter((m) => m.type === t && m.level <= bankLevel).length

  const place = (m: Morpheme) => {
      if (!playing) return
      const idx = SLOT_TYPES.indexOf(m.type)
      if (!active[idx]) {
        setMessage(`This word has no ${m.type}.`)
        return
      }
      const next = [...current] as Guess
      next[idx] = m.id
      setCurrent(next)
      setFilter('')
      const open = firstOpen(next)
      if (open) setTab(open)
  }

  const removeAt = (idx: number) => {
    if (!playing || current[idx] === null) return
    const next = [...current] as Guess
    next[idx] = null
    setCurrent(next)
    setTab(SLOT_TYPES[idx])
  }

  const removeLast = () => {
    for (let i = 2; i >= 0; i--) {
      if (current[i] !== null) return removeAt(i)
    }
  }

  const submit = () => {
    if (!playing) return
    if (active.some((on, i) => on && current[i] === null)) {
      setMessage('Fill every part of the word first.')
      setShake((s) => s + 1)
      return
    }
    if (round.guesses.some((g) => g.every((id, i) => id === current[i]))) {
      setMessage('You already tried that one.')
      setShake((s) => s + 1)
      return
    }
    const guesses = [...round.guesses, current]
    const solved = isSolved(scoreGuess(current, word))
    const status = solved ? 'won' : guesses.length >= MAX_GUESSES ? 'lost' : 'playing'
    onChange({ ...round, guesses, status })
    const carried = carryGreens(guesses)
    setCurrent(carried)
    setTab(firstOpen(carried) ?? 'root')
    if (status !== 'playing') setTimeout(onShowLearn, 900)
  }

  const takeHint = (kind: HintKind) => {
    if (!playing || round.hints.some((h) => h.kind === kind)) return
    let text = ''
    if (kind === 'definition') text = `“${word.definition}”`
    if (kind === 'origin') text = `The root comes from ${morpheme(word.root.id).origin}.`
    if (kind === 'sibling') text = `Same root as “${word.siblings[0]}”.`
    if (kind === 'meaning') {
      // Reveal the first part the player has not got green yet.
      const last = feedback[feedback.length - 1]
      const parts = answerParts(word)
      const idx = parts.findIndex((p, i) => p && (!last || last[i] !== 'green'))
      const p = parts[idx === -1 ? 1 : idx]!
      const t = SLOT_TYPES[idx === -1 ? 1 : idx]
      text = `The ${t} means “${morpheme(p.id).meaning}”.`
    }
    onChange({ ...round, hints: [...round.hints, { kind, text }] })
    setHintsOpen(false)
  }

  // Keyboard: 1/2/3 switch tabs, letters filter, Enter places or guesses, Backspace removes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (document.querySelector('[role="dialog"]')) return
      const target = e.target as HTMLElement
      const inFilter = target === filterRef.current
      if (!inFilter && target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return
      if (['1', '2', '3'].includes(e.key)) {
        e.preventDefault()
        setTab(SLOT_TYPES[Number(e.key) - 1])
        setFilter('')
        return
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        if (filter.trim() && bank.length > 0) place(bank[0])
        else submit()
        return
      }
      if (e.key === 'Escape') {
        setFilter('')
        return
      }
      if (inFilter) return
      if (e.key === 'Backspace') {
        e.preventDefault()
        if (filter) setFilter((f) => f.slice(0, -1))
        else removeLast()
        return
      }
      if (/^[a-zA-Z-]$/.test(e.key) && playing) {
        e.preventDefault()
        setFilter((f) => f + e.key.toLowerCase())
        filterRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const metal = metalFor(round.hints.length)
  const usedKinds = new Set(round.hints.map((h) => h.kind))

  return (
    <div className="mx-auto grid h-full min-h-0 w-full max-w-[1280px] grid-rows-[auto_minmax(0,1fr)] gap-3 px-3 pt-3 pb-3 lg:grid-cols-[minmax(0,540px)_minmax(0,1fr)] lg:grid-rows-1 lg:gap-8 lg:px-8 lg:py-7">
      {/* ---------- Board ---------- */}
      <section aria-label="Board" className="flex min-h-0 flex-col gap-2 lg:gap-3.5">
        <div className="flex flex-col items-center gap-1 rounded-2xl border border-line bg-white px-3 py-2 text-center lg:gap-2.5 lg:py-4">
          <span className="text-[11px] font-semibold tracking-wider text-muted uppercase">
            {label} · picture clue
          </span>
          <div
            role="img"
            aria-label={`Picture clue: ${word.pictureLabel}`}
            className="flex size-16 items-center justify-center rounded-2xl bg-chip text-[42px] leading-none shadow-[inset_0_0_0_1px_#e3e3de] lg:size-[116px] lg:text-[78px]"
          >
            {word.picture}
          </div>
          <span className="text-[13px] font-medium text-soft">
            Build the word: {answerParts(word).map((p, i) => (p ? SLOT_LABEL[SLOT_TYPES[i]].toLowerCase() : null)).filter(Boolean).join(' + ')}
          </span>
          {round.hints.length > 0 && (
            <ul className="flex flex-col gap-0.5 text-[13px] font-semibold text-ink lg:text-sm">
              {round.hints.map((h) => (
                <li key={h.kind}>{h.text}</li>
              ))}
            </ul>
          )}
          {playing && usedKinds.size < HINTS.length && (
            <button
              onClick={() => setHintsOpen((o) => !o)}
              aria-expanded={hintsOpen}
              className="min-h-8 rounded-full border border-line-strong bg-white px-3 text-[13px] font-medium hover:bg-chip"
            >
              {hintsOpen ? 'Hide hints' : `Need a hint? (stars drop to ${metalFor(round.hints.length + 1)})`}
            </button>
          )}
        </div>

        {hintsOpen && playing && (
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-line bg-white p-2">
            {HINTS.map((h) => (
              <button
                key={h.kind}
                disabled={usedKinds.has(h.kind)}
                onClick={() => takeHint(h.kind)}
                className="min-h-11 rounded-lg border border-line-strong px-2 text-left text-[13px] font-medium hover:bg-chip disabled:border-transparent disabled:bg-chip disabled:text-muted"
              >
                {h.label}
              </button>
            ))}
            <p className="col-span-2 px-1 text-xs text-muted">
              Each hint drops your stars one metal: platinum, gold, silver, bronze. Now: <b className="capitalize">{metal}</b>.
            </p>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-semibold tracking-wider text-muted uppercase">
          {SLOT_TYPES.map((t, i) => (
            <span key={t} className={active[i] ? '' : 'opacity-50'}>
              {SLOT_LABEL[t]}
            </span>
          ))}
        </div>

        <div className="grid min-h-0 flex-1 grid-rows-6 gap-1.5 lg:max-h-[352px] lg:gap-2">
          {Array.from({ length: MAX_GUESSES }, (_, r) => {
            const done = r < round.guesses.length
            const isCurrent = r === round.guesses.length && playing
            const row = done ? round.guesses[r] : isCurrent ? current : emptyGuess()
            return (
              <div key={isCurrent ? `current-${shake}` : r} className={`grid grid-cols-3 gap-1.5 lg:gap-2 ${isCurrent && shake ? 'animate-shake' : ''}`}>
                {SLOT_TYPES.map((t, i) => {
                  const base = 'relative flex h-full min-h-9 max-h-[52px] items-center justify-center rounded-[10px] box-border font-display text-lg font-bold lg:text-[22px]'
                  if (!active[i]) {
                    return (
                      <div
                        key={t}
                        aria-label={`No ${t} in this word`}
                        className={`${base} border border-dashed border-line bg-[repeating-linear-gradient(135deg,#efefea_0_6px,#f7f7f4_6px_12px)]`}
                      />
                    )
                  }
                  const id = row[i]
                  if (done && id) {
                    const f = feedback[r][i]!
                    const st = FEEDBACK_STYLE[f]
                    const m = morpheme(id)
                    const text = f === 'green' ? displayForm(answerParts(word)[i]!) : m.form
                    return (
                      <div
                        key={t}
                        title={partTitle(m)}
                        className={`${base} ${st.cls} animate-flip`}
                        style={{ animationDelay: `${i * 90}ms` }}
                      >
                        <span>{text}</span>
                        <span aria-label={st.label} className="absolute top-1 right-2 text-xs font-bold">
                          {st.icon}
                        </span>
                      </div>
                    )
                  }
                  if (isCurrent && id) {
                    return (
                      <button
                        key={t}
                        onClick={() => removeAt(i)}
                        aria-label={`Remove ${morpheme(id).form}`}
                        title={partTitle(morpheme(id))}
                        className={`${base} animate-pop border-2 ${tileStatus[id] === 'green' && answer[i] === id ? 'border-right bg-root-bg text-root' : 'border-ink bg-white'} hover:bg-chip`}
                      >
                        {morpheme(id).form}
                      </button>
                    )
                  }
                  const isCursor = isCurrent && tab === t
                  if (isCurrent) {
                    return (
                      <button
                        key={t}
                        onClick={() => {
                          setTab(t)
                          setFilter('')
                        }}
                        aria-label={`Choose a ${t}`}
                        className={`${base} bg-white hover:bg-chip ${isCursor ? 'border-2 border-dashed border-[#8a8f98]' : 'border-[1.5px] border-line'}`}
                      />
                    )
                  }
                  return (
                    <div
                      key={t}
                      className={`${base} bg-white ${isCursor ? 'border-2 border-dashed border-[#8a8f98]' : 'border-[1.5px] border-line'}`}
                    />
                  )
                })}
              </div>
            )
          })}
        </div>

        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] font-medium sm:text-xs text-soft lg:gap-4">
          {(['green', 'yellow', 'grey'] as const).map((f) => (
            <span key={f} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={`flex size-5 items-center justify-center rounded-md text-[11px] font-bold ${FEEDBACK_STYLE[f].cls}`}>
                {FEEDBACK_STYLE[f].icon}
              </span>
              <span className="hidden sm:inline">{f === 'green' ? 'Green:' : f === 'yellow' ? 'Yellow:' : 'Grey:'}</span>
              {f === 'green' ? 'right part' : f === 'yellow' ? 'same meaning' : 'not in word'}
            </span>
          ))}
        </div>

        {message && (
          <div role="status" className="pointer-events-none fixed inset-x-0 top-20 z-30 flex justify-center">
            <span className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white shadow-lg">{message}</span>
          </div>
        )}
      </section>

      {/* ---------- Tile bank ---------- */}
      <section aria-label="Tile bank" className="flex min-h-0 flex-col gap-2.5 rounded-2xl border border-line bg-white p-2.5 lg:gap-3.5 lg:p-[18px]">
        {playing ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div role="tablist" aria-label="Part type" className="grid w-full grid-cols-3 gap-1 rounded-[10px] bg-chip p-[3px] sm:w-[400px]">
                {SLOT_TYPES.map((t, i) => (
                  <button
                    key={t}
                    role="tab"
                    aria-selected={tab === t}
                    onClick={() => {
                      setTab(t)
                      setFilter('')
                    }}
                    className={`min-h-9 rounded-lg text-sm ${tab === t ? 'bg-white font-semibold text-ink shadow-sm' : 'font-medium text-muted'} ${active[i] ? '' : 'opacity-50'}`}
                  >
                    {TAB_LABEL[t]} <kbd className="hidden lg:inline">{i + 1}</kbd>
                  </button>
                ))}
              </div>
              <label className="hidden min-h-10 w-[220px] items-center gap-2 rounded-[10px] border border-line-strong px-3 text-[13px] text-muted lg:flex">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-4-4" />
                </svg>
                <input
                  ref={filterRef}
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Type to filter"
                  aria-label="Filter parts"
                  className="w-full bg-transparent text-ink outline-none"
                />
              </label>
            </div>
            <div className="text-[13px] text-muted">
              {filter ? `${bank.length} match${bank.length === 1 ? '' : 'es'} for “${filter}” · Enter picks the first` : `All ${tabCount(tab)} ${TAB_LABEL[tab].toLowerCase()}`}
              {!active[SLOT_TYPES.indexOf(tab)] && ` · this word has no ${tab}`}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto pr-1">
              <div className="grid grid-cols-[repeat(auto-fill,minmax(86px,1fr))] content-start gap-1.5 lg:grid-cols-[repeat(auto-fill,minmax(100px,1fr))] lg:gap-2">
                {bank.map((m) => {
                  const st = tileStatus[m.id]
                  const cls =
                    st === 'grey'
                      ? 'bg-[#e7e7e2] text-[#6b7078] line-through border-transparent'
                      : st === 'yellow'
                        ? 'bg-suffix-bg text-suffix border-transparent'
                        : st === 'green'
                          ? 'bg-root-bg text-root border-transparent'
                          : 'bg-white text-ink border-line-strong hover:border-ink'
                  const inSlot = current[SLOT_TYPES.indexOf(m.type)] === m.id
                  return (
                    <button
                      key={m.id}
                      data-tile={m.form}
                      onClick={() => place(m)}
                      title={partTitle(m)}
                      aria-label={`${m.form}${st ? `, ${FEEDBACK_STYLE[st].label}` : ''}`}
                      className={`min-h-11 rounded-[10px] border-[1.5px] font-display text-[17px] font-bold lg:min-h-[52px] lg:text-[19px] ${cls} ${inSlot ? 'ring-2 ring-ink ring-offset-1' : ''}`}
                    >
                      {m.form}
                    </button>
                  )
                })}
                {bank.length === 0 && <p className="col-span-full py-4 text-sm text-muted">No parts match. Press Esc to clear.</p>}
              </div>
            </div>
            <div className="flex flex-col gap-2.5">
              <div className="hidden flex-wrap gap-3.5 text-xs text-soft lg:flex">
                <span><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> switch tabs</span>
                <span>Type to filter</span>
                <span><kbd>Tab</kbd> move between tiles</span>
                <span><kbd>Backspace</kbd> remove</span>
                <span><kbd>Enter</kbd> guess</span>
              </div>
              <div className="grid grid-cols-[1fr_2fr] gap-2">
                <button onClick={removeLast} className="min-h-12 rounded-[10px] border border-line-strong bg-white text-[15px] font-semibold hover:bg-chip">
                  Delete
                </button>
                <button onClick={submit} className="min-h-12 rounded-[10px] bg-ink text-[15px] font-semibold text-white hover:bg-[#333]">
                  Enter guess
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-4 text-center">
            <p className="font-display text-2xl font-bold">{round.status === 'won' ? 'Solved!' : 'Out of guesses'}</p>
            <p className="text-soft">
              The word was <b>{word.word}</b>: {answerParts(word).filter(Boolean).map((p) => displayForm(p!)).join(' + ')}
            </p>
            <button onClick={onShowLearn} className="min-h-12 rounded-[10px] bg-ink px-6 text-[15px] font-semibold text-white">
              See what it means
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
