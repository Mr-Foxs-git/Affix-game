# Affix

*Your daily fix.* (Working name in the plan: Word Parts. Domain: affix-game.com.)

A free daily word puzzle for students aged 10 to 14. Instead of guessing letters, players rebuild a hidden word from its **prefix**, **root** and **suffix**, so every guess teaches what a word part means.

This is the first playable prototype. It runs entirely in the browser, with no accounts and no server.

## How it plays

- A picture clue and the word's shape (which of prefix, root and suffix it uses) start each round. Slots the word doesn't use are striped.
- Pick a part for each slot from the tile bank (Prefixes, Roots, Suffixes tabs) and press **Enter guess**. You get 6 tries.
- Each slot is coloured, with an icon so colour is never the only signal:
  - **Green ✓**: right part.
  - **Yellow ≈**: a different part with the same meaning (un- for in-, -able for -ible).
  - **Grey ×**: wrong part and different meaning.
- **Stars**: 7 minus the guesses used (6 on the first guess, 1 on the sixth). **Hints** (definition, a part's meaning, the root's language, a word with the same root) each drop the stars one metal: platinum → gold → silver → bronze.
- After the round a **learn card** shows each part's meaning and origin, a literal reading ("not + see + able to be") and other words with the same root. The **results** card has a shareable emoji grid, streak and stats.
- **Practice** gives unlimited random words, filtered by level. **My parts** lists every part you've learned. Progress is saved in the browser's local storage.

Laptop keyboard: `1` `2` `3` switch tabs, type to filter tiles, `Enter` picks the first match (or submits a full guess), `Backspace` removes, `Esc` clears the filter.

## Running it

Needs Node.js 20 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # feedback, scoring, streak and content checks
npm run build    # production build in dist/
```

## Where things live

| Path | What it holds |
| --- | --- |
| `src/data/morphemes.ts` | The morpheme bank: form, type, meaning, meaning group (drives yellow), origin, level |
| `src/data/words.ts` | The starter word list (62 words): parts, picture clue, definition, sibling words, difficulty |
| `src/game/feedback.ts` | The green / yellow / grey feedback function |
| `src/game/scoring.ts` | Stars and metals |
| `src/game/daily.ts` | Picks the same daily word for everyone from the local date |
| `src/game/storage.ts` | Local storage for the daily round, stats, streaks and the parts collection |
| `src/components/` | Board and tile bank, learn card, results, how-to-play |

To add a word, add any new parts to `morphemes.ts`, then a line to `words.ts`. Write `"id|display"` when a part is spelled differently inside the word, for example `'in-not|im-'` for *impossible*. `npm test` checks that every word points at real parts of the right type.

## Not in this prototype yet

- The admin panel and hosted database (Supabase) from the plan. Words live in the code for now.
- Picture clues are emoji as placeholders for custom icons.
- Hard mode's free-typing switch and look-alike decoys.
- Reverse, Root Family and Classroom modes.

Built with React, TypeScript, Vite and Tailwind CSS.
