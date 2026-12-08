export type PartType = 'prefix' | 'root' | 'suffix'

export interface Morpheme {
  id: string
  /** How the tile is written in the bank, e.g. "in-", "vis", "-ible" */
  form: string
  type: PartType
  meaning: string
  /** Parts that share a group count as "same meaning" (yellow) */
  group: string
  origin: string
  /** 1 = Easy, 2 = Medium, 3 = Hard */
  level: 1 | 2 | 3
  /** Other spellings, e.g. im-, il-, ir- for in- */
  variants?: string[]
}

/** One answer slot: the morpheme id plus how it is spelled inside this word */
export interface AnswerPart {
  id: string
  display?: string
}

export interface Word {
  word: string
  prefix: AnswerPart | null
  root: AnswerPart
  suffix: AnswerPart | null
  /** Picture clue (emoji for the prototype) and its spoken label */
  picture: string
  pictureLabel: string
  definition: string
  siblings: string[]
  difficulty: 1 | 2 | 3
}

export type Feedback = 'green' | 'yellow' | 'grey'

/** A guess has one morpheme id per slot; null where the word has no part */
export type Guess = [string | null, string | null, string | null]

export type Metal = 'platinum' | 'gold' | 'silver' | 'bronze'
