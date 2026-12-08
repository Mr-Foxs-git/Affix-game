import { morpheme } from '../data/morphemes'
import { SLOT_TYPES, answerParts, displayForm } from '../game/feedback'
import type { RoundState } from '../game/storage'
import type { PartType, Word } from '../game/types'
import { Modal } from './Modal'

export const PART_COLOURS: Record<PartType, { text: string; bg: string; border: string }> = {
  prefix: { text: 'text-prefix', bg: 'bg-prefix-bg', border: 'border-[#2563c9]' },
  root: { text: 'text-root', bg: 'bg-root-bg', border: 'border-right' },
  suffix: { text: 'text-suffix', bg: 'bg-suffix-bg', border: 'border-[#b8860b]' },
}

const strip = (s: string) => s.replace(/-/g, '')

export function LearnCard({ word, round, onClose, onResults }: { word: Word; round: RoundState; onClose: () => void; onResults: () => void }) {
  const parts = answerParts(word)
    .map((p, i) => (p ? { p, type: SLOT_TYPES[i], m: morpheme(p.id) } : null))
    .filter((x) => x !== null)

  const status =
    round.status === 'won' ? `Solved in ${round.guesses.length} of 6` : round.status === 'lost' ? 'Not solved this time' : 'Learn card'

  return (
    <Modal title={`Learn: ${word.word}`} onClose={onClose}>
      <div className="flex flex-col gap-3.5">
        <p className={`px-12 pt-3 text-center text-[13px] font-semibold ${round.status === 'won' ? 'text-right' : 'text-muted'}`}>{status}</p>
        <div className="text-center">
          <h2 className="font-display text-[40px] leading-tight font-bold tracking-tight">
            {parts.map(({ p, type }) => (
              <span key={type} className={PART_COLOURS[type].text}>
                {strip(displayForm(p))}
              </span>
            ))}
          </h2>
          <p className="text-sm text-muted">{word.definition}</p>
        </div>

        <div className="flex gap-1.5">
          {parts.map(({ p, type }) => (
            <div key={type} className={`flex-1 rounded-xl border-[1.5px] p-2.5 text-center ${PART_COLOURS[type].bg} ${PART_COLOURS[type].border}`}>
              <div className={`font-display text-[22px] font-bold ${PART_COLOURS[type].text}`}>{displayForm(p)}</div>
              <div className="mt-0.5 text-[10.5px] font-semibold tracking-wider text-muted uppercase">{type}</div>
            </div>
          ))}
        </div>

        <section className="rounded-2xl border border-line bg-white px-3.5 py-1">
          {parts.map(({ p, type, m }, i) => (
            <div key={type} className={`grid grid-cols-[72px_1fr] gap-2.5 py-2.5 ${i < parts.length - 1 ? 'border-b border-chip' : ''}`}>
              <span className={`font-display font-bold ${PART_COLOURS[type].text}`}>{displayForm(p)}</span>
              <div>
                <div className="text-sm font-semibold">“{m.meaning}”</div>
                <div className="text-xs text-muted">
                  {m.origin}
                  {p.display && p.display !== m.form ? `. A spelling of ${m.form}` : ''}
                  {m.variants && !p.display ? `. Also spelled ${m.variants.join(', ')}` : ''}
                </div>
              </div>
            </div>
          ))}
        </section>

        <div className="flex flex-col gap-1 rounded-2xl bg-ink px-3.5 py-3 text-white">
          <span className="text-[10.5px] font-semibold tracking-wider text-[#c9ccd1] uppercase">Read it literally</span>
          <span className="text-[17px] font-semibold">{parts.map(({ m }) => m.meaning.split(',')[0]).join(' + ')}</span>
        </div>

        <section className="flex flex-col gap-2">
          <h3 className="text-[13px] font-semibold">
            More words with <span className="text-root">{morpheme(word.root.id).form}</span>
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {word.siblings.map((s) => (
              <span key={s} className="rounded-full border border-line-strong bg-white px-3 py-1.5 text-[13px]">
                {s}
              </span>
            ))}
          </div>
        </section>

        <button onClick={onResults} className="mt-1 min-h-12 rounded-xl bg-ink text-sm font-semibold text-white">
          See results
        </button>
      </div>
    </Modal>
  )
}
