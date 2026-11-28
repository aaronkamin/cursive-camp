import { Lesson, LessonItem, TrackLevel } from '../types';
import { getGlyph } from '../cursive/glyphs';
import { getVocabById } from './vocabulary';

function buildAlphabetPairItems(letters: string[], idPrefix: string): LessonItem[] {
  return letters.map((upper) => {
    const lower = upper.toLowerCase();
    const upperInfo = getGlyph(upper);
    const lowerInfo = getGlyph(lower);
    const shortHint =
      upperInfo && lowerInfo
        ? `Capital ${upper}: ${upperInfo.instruction.split('.')[0]}. Lowercase ${lower}: ${lowerInfo.instruction.split('.')[0]}.`
        : `Watch how capital ${upper} and lowercase ${lower} are written, then trace both.`;
    return {
      id: `${idPrefix}-${lower}`,
      prompt: `${upper} and ${lower}`,
      target: `${upper} ${lower}`,
      hint: shortHint,
    };
  });
}

function buildVocabItems(vocabIds: string[], idPrefix: string): LessonItem[] {
  return vocabIds.map((vid) => {
    const entry = getVocabById(vid);
    const word = entry?.word ?? vid;
    return {
      id: `${idPrefix}-${vid}`,
      prompt: word,
      target: word,
      hint: entry?.cursiveNote ?? `Watch, trace, and practice writing "${word}".`,
      vocabId: vid,
    };
  });
}

/**
 * Optional warm-up bonus lesson tucked quietly away in the Lesson Chooser
 * so students jump straight into real letters and words.
 */
export const BONUS_STROKES_LESSON: Lesson = {
  id: 'bonus-strokes',
  track: 'beginner',
  moduleNumber: 0,
  moduleTitle: 'Optional Warm-Up',
  title: 'Bonus: The Four Basic Strokes',
  subtitle: 'Undercurve, Downcurve, Overcurve, and Slant',
  family: 'undercurve',
  objective:
    'Optional warm-up: practice the four simple building blocks behind every Zaner-Bloser cursive letter.',
  keyPoints: [
    'Hold your pencil or stylus lightly—never squeeze tightly.',
    'Watch the animated pen move once before tracing from the green start dot.',
  ],
  items: [
    {
      id: 'bonus-under',
      prompt: 'Undercurve Stroke',
      target: 'stroke:undercurve',
      hint: 'Glide upward like the curve of a smile from the red line to the dashed midline.',
    },
    {
      id: 'bonus-down',
      prompt: 'Downcurve Stroke',
      target: 'stroke:downcurve',
      hint: 'Curve left and down like the letter c, resting on the red baseline.',
    },
    {
      id: 'bonus-over',
      prompt: 'Overcurve Stroke',
      target: 'stroke:overcurve',
      hint: 'Arch smoothly over like a hill from the red baseline up to the midline and down.',
    },
    {
      id: 'bonus-slant',
      prompt: 'Slant Downstroke',
      target: 'stroke:slant',
      hint: 'Pull a straight, steady line from the top headline to the red baseline.',
    },
  ],
};

export const CURRICULUM: Lesson[] = [
  // =========================================================================
  // BEGINNER (Age 6 / Grades 1–2): Full A–Z + 24 progressive words
  // =========================================================================
  {
    id: 'beg-1-alphabet-am',
    track: 'beginner',
    moduleNumber: 1,
    moduleTitle: 'The Alphabet',
    title: 'Alphabet A–M (Capital & Lowercase)',
    subtitle: 'Aa through Mm',
    family: 'undercurve',
    objective:
      'Watch, trace, and practice writing both the capital and lowercase form of every letter from A to M.',
    keyPoints: [
      'Capital letters stretch all the way from the top blue line down to the red baseline.',
      'Short lowercase letters stay tucked under the dashed middle line.',
    ],
    items: buildAlphabetPairItems('ABCDEFGHIJKLM'.split(''), 'beg-alpha'),
  },
  {
    id: 'beg-2-alphabet-nz',
    track: 'beginner',
    moduleNumber: 1,
    moduleTitle: 'The Alphabet',
    title: 'Alphabet N–Z (Capital & Lowercase)',
    subtitle: 'Nn through Zz',
    family: 'overcurve',
    objective:
      'Finish the whole cursive alphabet by practicing both capital and lowercase letters from N to Z.',
    keyPoints: [
      'Watch how tall stems reach up to the top line and tails like p, q, y, and z dip cleanly below the red line.',
      'Lift at the end to dot i and j, and cross t and x.',
    ],
    items: buildAlphabetPairItems('NOPQRSTUVWXYZ'.split(''), 'beg-alpha'),
  },
  {
    id: 'beg-3-first-words',
    track: 'beginner',
    moduleNumber: 2,
    moduleTitle: 'Word Practice',
    title: 'First 3-Letter Words',
    subtitle: 'cat, sun, hat, cup, map, pen, dog, bug',
    family: 'undercurve',
    objective:
      'Connect letters into friendly three-letter words—watch, trace, check, and move right to the next word.',
    keyPoints: [
      'Keep your pen gliding smoothly across all three letters before lifting to cross t.',
      'After tracing once cleanly, try switching to "Write Alone" to test yourself.',
    ],
    items: buildVocabItems(['cat', 'sun', 'hat', 'cup', 'map', 'pen', 'dog', 'bug'], 'beg-3'),
  },
  {
    id: 'beg-4-nature-words',
    track: 'beginner',
    moduleNumber: 2,
    moduleTitle: 'Word Practice',
    title: 'Nature & Sky Words',
    subtitle: 'leaf, lake, moon, rain, star, bird, tree, frog',
    family: 'downcurve',
    objective:
      'Practice four-letter outdoor words with tall upper loops, round ovals, and smooth connections.',
    keyPoints: [
      'Reach tall loops (l, f, k, b) all the way up to the top blue headline.',
      'Listen to each word and read its meaning to grow your vocabulary.',
    ],
    items: buildVocabItems(['leaf', 'lake', 'moon', 'rain', 'star', 'bird', 'tree', 'frog'], 'beg-4'),
  },
  {
    id: 'beg-5-discovery-words',
    track: 'beginner',
    moduleNumber: 3,
    moduleTitle: 'Word Practice',
    title: 'Home, Water & Outdoors',
    subtitle: 'book, fish, pond, nest, seed, river, cloud, stone',
    family: 'overcurve',
    objective:
      'Build real cursive fluency with four- and five-letter words, including high bridges and double letters.',
    keyPoints: [
      'Stay high at the dashed middle line after b, o, and v.',
      'Keep both e loops open in seed and match tall stems in cloud.',
    ],
    items: buildVocabItems(
      ['book', 'fish', 'pond', 'nest', 'seed', 'river', 'cloud', 'stone'],
      'beg-5',
    ),
  },

  // =========================================================================
  // INTERMEDIATE (Grades 3–4): 24 academic/nature words + Capitals
  // =========================================================================
  {
    id: 'int-1-landscape-words',
    track: 'intermediate',
    moduleNumber: 1,
    moduleTitle: 'Word Practice',
    title: 'Nature & Landscape Words',
    subtitle: 'acorn, birch, meadow, orchard, summit, harbor, canyon, glacier',
    family: 'undercurve',
    objective:
      'Master smooth high-bridge joins (b, o, v, w) and steady spacing across rich outdoor vocabulary.',
    keyPoints: [
      'Stay high near the dashed midline after b, o, v, and w.',
      'Write each entire word smoothly before lifting to dot i or cross t.',
    ],
    items: buildVocabItems(
      ['acorn', 'birch', 'meadow', 'orchard', 'summit', 'harbor', 'canyon', 'glacier'],
      'int-1',
    ),
  },
  {
    id: 'int-2-connecting-capitals',
    track: 'intermediate',
    moduleNumber: 2,
    moduleTitle: 'Uppercase Letters',
    title: 'Connecting Capitals & Names',
    subtitle: 'A, C, E, L, M, R, Atlas',
    family: 'downcurve',
    objective:
      'Write capitals that sweep directly from the baseline into the next lowercase letter without lifting the pen.',
    keyPoints: [
      'Every capital stretches from the top blue headline to the red baseline.',
      'Connecting capitals end with an upward sweep straight into the next letter.',
    ],
    items: [
      { id: 'int-2-A', prompt: 'Uppercase A', target: 'A', hint: 'Wide oval from headline to baseline, retrace down, sweep out.' },
      { id: 'int-2-C', prompt: 'Uppercase C', target: 'C', hint: 'Small headline loop into a full-height curve.' },
      { id: 'int-2-E', prompt: 'Uppercase E', target: 'E', hint: 'Two stacked curves joined by a neat midline loop.' },
      { id: 'int-2-L', prompt: 'Uppercase L', target: 'L', hint: 'Tall upper loop, small baseline loop, forward glide.' },
      { id: 'int-2-M', prompt: 'Uppercase M', target: 'M', hint: 'Cane stem plus two tall even arches.' },
      { id: 'int-2-R', prompt: 'Uppercase R', target: 'R', hint: 'Upper bowl closing at midline, leg down and out.' },
      { id: 'int-2-Atlas', prompt: 'Atlas', target: 'Atlas', hint: 'Connect uppercase A straight into t without lifting.' },
    ],
  },
  {
    id: 'int-3-lift-capitals',
    track: 'intermediate',
    moduleNumber: 2,
    moduleTitle: 'Uppercase Letters',
    title: 'Lift Capitals & Places',
    subtitle: 'B, D, O, S, T, Boston',
    family: 'slant',
    objective:
      'Learn capitals that finish with a brief lift before starting the lowercase letters right beside them.',
    keyPoints: [
      'Lift briefly after B, D, O, S, and T, then start the next letter close beside it.',
    ],
    items: [
      { id: 'int-3-B', prompt: 'Uppercase B', target: 'B', hint: 'Straight stem, two balanced bowls, clean tuck.' },
      { id: 'int-3-D', prompt: 'Uppercase D', target: 'D', hint: 'Slant stem, compact base loop, bold right curve closing at top.' },
      { id: 'int-3-O', prompt: 'Uppercase O', target: 'O', hint: 'Full balanced oval closing with a small top curl.' },
      { id: 'int-3-S', prompt: 'Uppercase S', target: 'S', hint: 'Long swing up to headline, full lower belly resting on baseline.' },
      { id: 'int-3-T', prompt: 'Uppercase T', target: 'T', hint: 'Curved headline cap, steady stem to leftward boat curve.' },
      { id: 'int-3-Boston', prompt: 'Boston', target: 'Boston', hint: 'Lift briefly after B, then write oston in one smooth flow.' },
    ],
  },
  {
    id: 'int-4-navigation-words',
    track: 'intermediate',
    moduleNumber: 3,
    moduleTitle: 'Word Practice',
    title: 'Navigation & Exploration Words',
    subtitle: 'lantern, compass, voyage, island, anchor, beacon, horizon, meridian',
    family: 'overcurve',
    objective:
      'Build endurance across six- to eight-letter geography and maritime words while strengthening spelling.',
    keyPoints: [
      'Slide your forearm gently rightward every few letters so your wrist stays relaxed.',
      'Keep every short letter level with the dashed midline.',
    ],
    items: buildVocabItems(
      ['lantern', 'compass', 'voyage', 'island', 'anchor', 'beacon', 'horizon', 'meridian'],
      'int-4',
    ),
  },
  {
    id: 'int-5-science-history-words',
    track: 'intermediate',
    moduleNumber: 3,
    moduleTitle: 'Word Practice',
    title: 'Science & History Words',
    subtitle: 'quill, fossil, equinox, eclipse, mineral, botanical, manuscript, peninsula',
    family: 'downcurve',
    objective:
      'Write longer multi-syllable academic words with balanced loops, crisp descenders, and consistent slant.',
    keyPoints: [
      'Match descender depths across p, q, g, and f so the bottom edge looks neat.',
      'Finish all connected letters before dotting i and crossing t or x.',
    ],
    items: buildVocabItems(
      ['quill', 'fossil', 'equinox', 'eclipse', 'mineral', 'botanical', 'manuscript', 'peninsula'],
      'int-5',
    ),
  },

  // =========================================================================
  // ADVANCED (Grades 5+): 24 etymology-rich words + Phrase Copywork
  // =========================================================================
  {
    id: 'adv-1-writing-roots',
    track: 'advanced',
    moduleNumber: 1,
    moduleTitle: 'Word Roots',
    title: 'Writing, Language & Records',
    subtitle: 'calligraphy, inscription, postscript, transcribe, chronicle, biography, editorial, eloquent',
    family: 'undercurve',
    objective:
      'Combine disciplined long-word fluency with Greek and Latin writing roots (scrib, script, graph, chron).',
    keyPoints: [
      'Notice how root patterns like s-c-r-i-p-t and g-r-a-p-h repeat across scholarly words.',
      'Finish the whole word cleanly before dotting i’s and crossing t’s.',
    ],
    items: buildVocabItems(
      [
        'calligraphy',
        'inscription',
        'postscript',
        'transcribe',
        'chronicle',
        'biography',
        'editorial',
        'eloquent',
      ],
      'adv-1',
    ),
  },
  {
    id: 'adv-2-earth-science',
    track: 'advanced',
    moduleNumber: 2,
    moduleTitle: 'Academic Fluency',
    title: 'Earth, Maps & Scientific Inquiry',
    subtitle: 'cartography, topography, archipelago, atmosphere, hemisphere, observatory, hypothesis, equilibrium',
    family: 'downcurve',
    objective:
      'Maintain uniform spacing, slant, and descender depth across ten- to twelve-letter academic words.',
    keyPoints: [
      'Keep parallel slant angles on tall stems and descender pairs.',
      'Control high-exit letters (b, o, v) smoothly without rushing.',
    ],
    items: buildVocabItems(
      [
        'cartography',
        'topography',
        'archipelago',
        'atmosphere',
        'hemisphere',
        'observatory',
        'hypothesis',
        'equilibrium',
      ],
      'adv-2',
    ),
  },
  {
    id: 'adv-3-character-craft',
    track: 'advanced',
    moduleNumber: 2,
    moduleTitle: 'Academic Fluency',
    title: 'Character, Thought & Craft',
    subtitle: 'meticulous, perseverance, integrity, curiosity, resilient, heritage, luminous, solitude',
    family: 'overcurve',
    objective:
      'Refine rhythm, tight legibility, and precision vocabulary under Advanced evaluation standards.',
    keyPoints: [
      'Challenge yourself to complete at least one clean pass in Write Alone mode.',
    ],
    items: buildVocabItems(
      [
        'meticulous',
        'perseverance',
        'integrity',
        'curiosity',
        'resilient',
        'heritage',
        'luminous',
        'solitude',
      ],
      'adv-3',
    ),
  },
  {
    id: 'adv-4-copywork',
    track: 'advanced',
    moduleNumber: 3,
    moduleTitle: 'Phrases',
    title: 'Phrase Copywork & Spacing',
    subtitle: 'Clear script, Steady hand, Read history, Quiet river, Bright lantern',
    family: 'slant',
    objective:
      'Maintain uniform word spacing, crisp capital entries, and steady baseline alignment across two-word phrases.',
    keyPoints: [
      'Leave roughly the width of one lowercase o between words.',
    ],
    items: [
      { id: 'adv-4-p1', prompt: 'Clear script', target: 'Clear script', hint: 'Connect C into l; leave one letter-width space before script.' },
      { id: 'adv-4-p2', prompt: 'Steady hand', target: 'Steady hand', hint: 'Lift after S, then keep steady baseline alignment across both words.' },
      { id: 'adv-4-p3', prompt: 'Read history', target: 'Read history', hint: 'Connect R smoothly into e; match tall loops on d and h.' },
      { id: 'adv-4-p4', prompt: 'Quiet river', target: 'Quiet river', hint: 'Glide smoothly out of Q; keep v-to-e high in river.' },
      { id: 'adv-4-p5', prompt: 'Bright lantern', target: 'Bright lantern', hint: 'Lift briefly after B, then keep tall stems balanced across both words.' },
    ],
  },
];

export function getLessonsByTrack(track: TrackLevel): Lesson[] {
  return CURRICULUM.filter((l) => l.track === track);
}

export function getLessonById(id: string): Lesson | undefined {
  if (id === BONUS_STROKES_LESSON.id) return BONUS_STROKES_LESSON;
  return CURRICULUM.find((l) => l.id === id);
}
