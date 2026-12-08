import type { AnswerPart, Word } from '../game/types'

// Starter word list. A part is written "id" or "id|display" when the part is
// spelled differently inside the word (in- becomes im- in "impossible").
function part(spec: string | null): AnswerPart | null {
  if (!spec) return null
  const [id, display] = spec.split('|')
  return display ? { id, display } : { id }
}

function w(
  word: string,
  [p, r, s]: [string | null, string, string | null],
  picture: string,
  pictureLabel: string,
  definition: string,
  siblings: string[],
  difficulty: 1 | 2 | 3,
): Word {
  return { word, prefix: part(p), root: part(r)!, suffix: part(s), picture, pictureLabel, definition, siblings, difficulty }
}

export const WORDS: Word[] = [
  // ---------- Easy ----------
  w('unbreakable', ['un', 'break', 'able'], '🛡️', 'a shield that nothing can crack', 'Not able to be broken', ['breakfast', 'breakage', 'heartbreak'], 1),
  w('portable', [null, 'port', 'able'], '🎒', 'a backpack', 'Easy to carry around', ['transport', 'export', 'porter', 'support'], 1),
  w('disagree', ['dis', 'agree', null], '🙅', 'a person shaking their head', 'To have a different opinion', ['agreement', 'agreeable'], 1),
  w('unhappy', ['un', 'happy', null], '😞', 'a sad face', 'Not glad; sad', ['happiness', 'happily'], 1),
  w('kindness', [null, 'kind', 'ness'], '🤝', 'two hands helping', 'Being caring and gentle to others', ['kindly', 'unkind'], 1),
  w('hopeless', [null, 'hope', 'less'], '😩', 'a person giving up', 'Without any hope', ['hopeful', 'hopefully'], 1),
  w('careful', [null, 'care', 'ful'], '🧐', 'someone looking closely', 'Paying close attention to avoid mistakes', ['careless', 'caring', 'carefree'], 1),
  w('fearless', [null, 'fear', 'less'], '🦁', 'a brave lion', 'Without fear; very brave', ['fearful', 'fearsome'], 1),
  w('joyful', [null, 'joy', 'ful'], '🥳', 'a party face', 'Full of great happiness', ['enjoy', 'joyous'], 1),
  w('replay', ['re', 'play', null], '🔁', 'a repeat arrow', 'To play again', ['player', 'playful', 'display'], 1),
  w('preview', ['pre', 'view', null], '🎬', 'a film clapper', 'To see something before others do', ['review', 'viewer', 'interview'], 1),
  w('rewrite', ['re', 'write', null], '✏️', 'a pencil', 'To write again', ['writer', 'handwriting'], 1),
  w('misread', ['mis', 'read', null], '📖', 'an open book', 'To read wrongly', ['reader', 'readable', 'reread'], 1),
  w('overcook', ['over', 'cook', null], '🍳', 'a frying pan', 'To cook for too long', ['cooker', 'undercook'], 1),
  w('teacher', [null, 'teach', 'er'], '🧑‍🏫', 'a teacher at a board', 'A person who helps others learn', ['teaching', 'teachable'], 1),
  w('actor', [null, 'act', 'or'], '🎭', 'theatre masks', 'A person who performs in plays or films', ['action', 'active', 'react'], 1),
  w('artist', [null, 'art', 'ist'], '🎨', 'a paint palette', 'A person who makes art', ['artwork', 'artistic'], 1),
  w('bicycle', ['bi', 'cycle', null], '🚲', 'a bicycle', 'A two-wheeled machine you ride', ['cyclist', 'recycle', 'cyclone'], 1),
  w('tricycle', ['tri', 'cycle', null], '🛺', 'a three-wheeled vehicle', 'A three-wheeled machine you ride', ['triangle', 'tripod', 'bicycle'], 1),
  w('disappear', ['dis', 'appear', null], '🫥', 'a fading face', 'To go out of sight', ['appearance', 'reappear'], 1),
  w('superhero', ['super', 'hero', null], '🦸', 'a superhero', 'A hero with amazing powers', ['heroic', 'heroine', 'superstar'], 1),
  w('underground', ['under', 'ground', null], '🚇', 'an underground train', 'Below the surface of the earth', ['groundwork', 'background'], 1),
  w('helpful', [null, 'help', 'ful'], '🙋', 'someone offering to help', 'Full of help; useful to others', ['helper', 'helpless'], 1),
  w('useless', [null, 'use', 'less'], '🗑️', 'a rubbish bin', 'Without any use', ['useful', 'user', 'reuse'], 1),
  w('happiness', [null, 'happy|happi', 'ness'], '😊', 'a smiling face', 'The state of being glad', ['unhappy', 'happily'], 1),

  // ---------- Medium ----------
  w('invisible', ['in-not', 'vis', 'ible'], '🙈', 'a monkey covering its eyes', 'Not able to be seen', ['vision', 'visible', 'revise', 'supervise'], 2),
  w('transport', ['trans', 'port', null], '🚚', 'a delivery truck', 'To carry from one place to another', ['portable', 'export', 'import'], 2),
  w('export', ['ex', 'port', null], '🚢', 'a cargo ship', 'To send goods out to another country', ['portable', 'transport', 'porter'], 2),
  w('dangerous', [null, 'danger', 'ous'], '⚠️', 'a warning sign', 'Full of danger; likely to cause harm', ['endanger', 'danger'], 2),
  w('famous', [null, 'fame|fam', 'ous'], '🌟', 'a star', 'Known by many people', ['fame', 'infamous'], 2),
  w('biology', [null, 'bio', 'logy'], '🧬', 'a strand of DNA', 'The study of living things', ['biography', 'antibiotic', 'biome'], 2),
  w('geology', [null, 'geo', 'logy'], '🌋', 'a volcano', 'The study of rocks and the Earth', ['geography', 'geometry'], 2),
  w('autograph', ['auto', 'graph', null], '✍️', 'a hand signing', 'A famous person’s signature', ['paragraph', 'photograph', 'graphic'], 2),
  w('telephone', ['tele', 'phone', null], '☎️', 'an old telephone', 'A machine for talking to someone far away', ['microphone', 'headphones', 'phonics'], 2),
  w('telescope', ['tele', 'scope', null], '🔭', 'a telescope', 'A tool for seeing things far away', ['microscope', 'periscope'], 2),
  w('microscope', ['micro', 'scope', null], '🔬', 'a microscope', 'A tool for seeing very small things', ['telescope', 'microchip'], 2),
  w('microphone', ['micro', 'phone', null], '🎤', 'a microphone', 'A device that picks up sound', ['telephone', 'saxophone'], 2),
  w('predict', ['pre', 'dict', null], '🔮', 'a crystal ball', 'To say what will happen before it happens', ['dictionary', 'dictate', 'verdict'], 2),
  w('unicorn', ['uni', 'corn', null], '🦄', 'a unicorn', 'A magical horse with one horn', ['unicycle', 'uniform', 'cornet'], 2),
  w('semicircle', ['semi', 'circle', null], '🌗', 'half a moon', 'Half of a circle', ['circular', 'circus'], 2),
  w('submarine', ['sub', 'marine', null], '🤿', 'a diver going under the sea', 'A ship that travels under the sea', ['marina', 'mariner', 'subway'], 2),
  w('antifreeze', ['anti', 'freeze', null], '🧊', 'an ice cube', 'A liquid that stops water from freezing', ['freezer', 'antibiotic'], 2),
  w('cooperate', ['co', 'operate', null], '🤜', 'a fist bump', 'To work together', ['operation', 'operator'], 2),
  w('reaction', ['re', 'act', 'ion'], '💥', 'a bang', 'Something done in response', ['actor', 'active', 'action'], 2),
  w('transform', ['trans', 'form', null], '🦋', 'a butterfly', 'To change completely in shape or form', ['formation', 'reform', 'uniform'], 2),
  w('uniform', ['uni', 'form', null], '👮', 'a police officer in uniform', 'Clothes that everyone in a group wears the same', ['transform', 'unicorn', 'formula'], 2),
  w('impossible', ['in-not|im-', 'poss', 'ible'], '🚫', 'a no sign', 'Not able to happen or be done', ['possible', 'possibility'], 2),
  w('illegal', ['in-not|il-', 'leg', 'al'], '🚓', 'a police car', 'Against the law', ['legal', 'legislation'], 2),
  w('active', [null, 'act', 'ive'], '🏃', 'a runner', 'Always busy and moving', ['actor', 'action', 'react'], 2),
  w('heroic', [null, 'hero', 'ic'], '🏅', 'a medal', 'Very brave, like a hero', ['superhero', 'heroine'], 2),
  w('simplify', [null, 'simple|simpl', 'ify'], '🧩', 'a puzzle piece', 'To make easier to understand', ['simply', 'simplicity'], 2),
  w('respect', ['re', 'spect', null], '🙇', 'a person bowing', 'To look up to someone and admire them', ['inspect', 'spectator', 'spectacles'], 2),
  w('multitask', ['multi', 'task', null], '🤹', 'a juggler', 'To do many jobs at the same time', ['multiply', 'multicoloured'], 2),

  // ---------- Hard ----------
  w('interrupt', ['inter', 'rupt', null], '✋', 'a raised hand', 'To break into someone’s speech', ['erupt', 'disrupt', 'rupture'], 3),
  w('erupt', ['ex|e-', 'rupt', null], '🌋', 'a volcano', 'To burst out suddenly', ['interrupt', 'bankrupt', 'abrupt'], 3),
  w('contradict', ['contra', 'dict', null], '🗯️', 'an angry speech bubble', 'To say the opposite of what someone said', ['predict', 'dictionary', 'verdict'], 3),
  w('postpone', ['post', 'pone', null], '📅', 'a calendar', 'To put off until later', ['component', 'opponent', 'postscript'], 3),
  w('nonfiction', ['non', 'fict', 'ion'], '📚', 'a stack of books', 'Writing about real facts and events', ['fiction', 'fictional'], 3),
  w('destruction', ['de', 'struct', 'ion'], '🏚️', 'a ruined house', 'The act of wrecking something completely', ['structure', 'instruct', 'construction'], 3),
  w('construction', ['co|con-', 'struct', 'ion'], '🏗️', 'a building crane', 'The act of building something', ['structure', 'destruction', 'instruct'], 3),
  w('inaudible', ['in-not', 'aud', 'ible'], '🔇', 'a muted speaker', 'Too quiet to be heard', ['audio', 'audience', 'audition'], 3),
]
