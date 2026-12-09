import { FEEDBACK_STYLE } from './Game'
import { Modal } from './Modal'
import { Stars } from './Stars'

function Example({ parts }: { parts: [string, 'green' | 'yellow' | 'grey'][] }) {
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {parts.map(([t, f]) => (
        <div key={t} className={`relative flex h-11 items-center justify-center rounded-[10px] font-display text-lg font-bold ${FEEDBACK_STYLE[f].cls}`}>
          {t}
          <span className="absolute top-1 right-2 text-xs">{FEEDBACK_STYLE[f].icon}</span>
        </div>
      ))}
    </div>
  )
}

export function Help({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="How to play" onClose={onClose}>
      <div className="flex flex-col gap-3.5 pt-2 text-[15px] text-soft">
        <h2 className="font-display text-3xl font-bold text-ink">How to play Affix</h2>
        <p>
          Build the hidden word from its <b className="text-prefix">prefix</b>, <b className="text-root">root</b> and <b className="text-suffix">suffix</b>. Look at the picture clue, pick a part
          for each slot from the tile bank, then press <b>Enter guess</b>. You have 6 tries.
        </p>
        <p>Start with the root: it carries the word’s core meaning. Striped slots mean the word does not have that part. Parts you get right stay filled in for your next guess.</p>
        <p className="font-semibold text-ink">Example: the word is invisible (in- + vis + -ible)</p>
        <Example parts={[['un-', 'yellow'], ['vis', 'green'], ['-able', 'yellow']]} />
        <ul className="flex flex-col gap-1.5 text-sm">
          <li><b className="text-right">✓ Green</b>: right part in the right place (vis).</li>
          <li><b className="text-[#9a6b00]">≈ Yellow</b>: wrong part, but it means the same thing (un- and in- both mean “not”).</li>
          <li><b className="text-miss">× Grey</b>: that part, and its meaning, are not in the word.</li>
        </ul>
        <div className="flex flex-col gap-2 rounded-xl border border-line bg-white p-3">
          <p className="font-semibold text-ink">Stars</p>
          <p className="text-sm">Fewer guesses earn more stars: 6 stars on your first guess, 1 star on your sixth.</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <Stars count={4} metal="platinum" size={18} />
            <span>solved on guess 3 with no hints = 4 platinum stars</span>
          </div>
          <p className="text-sm">Each hint drops your stars one metal: platinum, then gold, silver and bronze.</p>
        </div>
        <p className="text-sm">
          On a laptop: press <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> for prefixes, roots and suffixes, type to filter the tiles, <kbd>Enter</kbd> to pick or guess and <kbd>Backspace</kbd> to remove.
        </p>
        <p className="text-sm">A new daily word arrives every day. Practice mode has unlimited words.</p>
        <button onClick={onClose} className="min-h-12 rounded-xl bg-ink text-sm font-semibold text-white">
          Let’s play
        </button>
      </div>
    </Modal>
  )
}
