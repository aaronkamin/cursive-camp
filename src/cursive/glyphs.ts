import { GlyphDefinition } from '../types';

/**
 * Zaner-Bloser Cursive Glyph Registry
 *
 * Canonical vertical coordinate space:
 *   y = 0    Headline (top of capitals & tall loops b, f, h, k, l)
 *   y = 14   Mid-ascender peak (d, t)
 *   y = 50   Midline (x-height)
 *   y = 82   Standard baseline-exit join anchor
 *   y = 100  Baseline
 *   y = 150  Descender line (g, j, p, q, y, z, f)
 *
 * Slant shear is applied uniformly by the geometry compiler so all stems share
 * an identical rightward angle and baseline join anchors align seamlessly.
 */
export const GLYPHS: Record<string, GlyphDefinition> = {
  // =========================================================================
  // FOUR FOUNDATIONAL ZANER-BLOSER STROKES
  // =========================================================================
  'stroke:undercurve': {
    key: 'stroke:undercurve',
    label: 'Undercurve',
    width: 110,
    family: 'undercurve',
    exitType: 'lift',
    entryType: 'none',
    instruction:
      'Begin on the baseline and swing smoothly forward and upward like a smile, rising to the midline.',
    strokes: [
      [
        { x: 10, y: 100 },
        { x: 45, y: 96 },
        { x: 78, y: 78 },
        { x: 100, y: 50 },
      ],
    ],
  },
  'stroke:downcurve': {
    key: 'stroke:downcurve',
    label: 'Downcurve',
    width: 96,
    family: 'downcurve',
    exitType: 'lift',
    entryType: 'none',
    instruction:
      'Begin just below the midline, curve left and downward like the letter c, and rest cleanly on the baseline.',
    strokes: [
      [
        { x: 72, y: 54 },
        { x: 44, y: 50 },
        { x: 22, y: 72 },
        { x: 34, y: 98 },
        { x: 74, y: 94 },
      ],
    ],
  },
  'stroke:overcurve': {
    key: 'stroke:overcurve',
    label: 'Overcurve',
    width: 110,
    family: 'overcurve',
    exitType: 'lift',
    entryType: 'none',
    instruction:
      'Begin on the baseline and arch smoothly upward and over like a hill, finishing downward toward the baseline.',
    strokes: [
      [
        { x: 12, y: 100 },
        { x: 36, y: 60 },
        { x: 66, y: 50 },
        { x: 88, y: 74 },
        { x: 96, y: 100 },
      ],
    ],
  },
  'stroke:slant': {
    key: 'stroke:slant',
    label: 'Slant',
    width: 80,
    family: 'slant',
    exitType: 'lift',
    entryType: 'none',
    instruction:
      'Pull a straight, steady downstroke from the headline cleanly to the baseline along the cursive slant.',
    strokes: [
      [
        { x: 42, y: 4 },
        { x: 42, y: 52 },
        { x: 42, y: 100 },
      ],
    ],
  },

  // =========================================================================
  // LOWERCASE LETTERS (a - z)
  // =========================================================================
  a: {
    key: 'a',
    label: 'Lowercase a',
    width: 52,
    family: 'downcurve',
    entryType: 'top',
    exitType: 'baseline',
    instruction:
      'Curve up and over to the midline, reverse into a round downcurve oval touching the baseline, close at the top, retrace down, and finish with an undercurve.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 16, y: 56 },
        { x: 34, y: 53, cusp: true },
        { x: 18, y: 50 },
        { x: 8, y: 74 },
        { x: 18, y: 100 },
        { x: 33, y: 82 },
        { x: 36, y: 52, cusp: true },
        { x: 35, y: 84 },
        { x: 41, y: 100 },
        { x: 52, y: 82 },
      ],
    ],
  },

  b: {
    key: 'b',
    label: 'Lowercase b',
    width: 52,
    family: 'undercurve',
    entryType: 'baseline',
    exitType: 'top',
    instruction:
      'Sweep an undercurve tall to the headline, loop left and pull straight down to the baseline, swing up to the midline, and finish with a brief high sidestroke.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 18, y: 46 },
        { x: 26, y: 4 },
        { x: 16, y: 2 },
        { x: 11, y: 26 },
        { x: 12, y: 76 },
        { x: 18, y: 100 },
        { x: 34, y: 92 },
        { x: 40, y: 66 },
        { x: 35, y: 52, cusp: true },
        { x: 42, y: 56 },
        { x: 52, y: 54 },
      ],
    ],
  },

  c: {
    key: 'c',
    label: 'Lowercase c',
    width: 46,
    family: 'downcurve',
    entryType: 'top',
    exitType: 'baseline',
    instruction:
      'Approach the midline with a small hook, reverse left into a clean downcurve to the baseline, and sweep out with an undercurve.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 16, y: 56 },
        { x: 34, y: 54, cusp: true },
        { x: 18, y: 50 },
        { x: 9, y: 74 },
        { x: 20, y: 100 },
        { x: 37, y: 96 },
        { x: 46, y: 82 },
      ],
    ],
  },

  d: {
    key: 'd',
    label: 'Lowercase d',
    width: 52,
    family: 'downcurve',
    entryType: 'top',
    exitType: 'baseline',
    instruction:
      'Form the same oval as a, then extend straight up toward the headline (no loop), retrace smoothly down to the baseline, and sweep out.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 16, y: 56 },
        { x: 34, y: 53, cusp: true },
        { x: 18, y: 50 },
        { x: 8, y: 74 },
        { x: 18, y: 100 },
        { x: 34, y: 76 },
        { x: 36, y: 14, cusp: true },
        { x: 35, y: 74 },
        { x: 40, y: 100 },
        { x: 52, y: 82 },
      ],
    ],
  },

  e: {
    key: 'e',
    label: 'Lowercase e',
    width: 44,
    family: 'undercurve',
    entryType: 'baseline',
    exitType: 'baseline',
    instruction:
      'Swing an undercurve to the midline, loop cleanly back to the left so the opening stays visible, touch the baseline, and exit upward.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 18, y: 70 },
        { x: 26, y: 52 },
        { x: 17, y: 50 },
        { x: 10, y: 72 },
        { x: 19, y: 100 },
        { x: 35, y: 95 },
        { x: 44, y: 82 },
      ],
    ],
  },

  f: {
    key: 'f',
    label: 'Lowercase f',
    width: 50,
    family: 'undercurve',
    entryType: 'baseline',
    exitType: 'baseline',
    instruction:
      'Make a tall upper loop to the headline, pull straight down through the baseline to the descender line, loop forward (right) to close at the baseline, and sweep out.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 18, y: 42 },
        { x: 28, y: 4 },
        { x: 18, y: 2 },
        { x: 13, y: 30 },
        { x: 15, y: 100 },
        { x: 15, y: 146 },
        { x: 26, y: 148 },
        { x: 32, y: 126 },
        { x: 20, y: 100, cusp: true },
        { x: 35, y: 96 },
        { x: 50, y: 82 },
      ],
    ],
  },

  g: {
    key: 'g',
    label: 'Lowercase g',
    width: 52,
    family: 'downcurve',
    entryType: 'top',
    exitType: 'baseline',
    instruction:
      'Form a closed downcurve oval, pull straight down to the descender line, loop left, and cross cleanly right at the baseline.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 16, y: 56 },
        { x: 34, y: 53, cusp: true },
        { x: 18, y: 50 },
        { x: 8, y: 74 },
        { x: 18, y: 99 },
        { x: 34, y: 78 },
        { x: 36, y: 52, cusp: true },
        { x: 34, y: 106 },
        { x: 30, y: 146 },
        { x: 18, y: 148 },
        { x: 15, y: 128 },
        { x: 34, y: 100 },
        { x: 52, y: 82 },
      ],
    ],
  },

  h: {
    key: 'h',
    label: 'Lowercase h',
    width: 54,
    family: 'undercurve',
    entryType: 'baseline',
    exitType: 'baseline',
    instruction:
      'Sweep a tall upper loop to the headline, pull straight down to the baseline, retrace upward into an overcurve arch to the midline, down to the baseline, and exit.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 18, y: 42 },
        { x: 26, y: 4 },
        { x: 16, y: 2 },
        { x: 11, y: 30 },
        { x: 12, y: 100, cusp: true },
        { x: 16, y: 66 },
        { x: 29, y: 50 },
        { x: 37, y: 66 },
        { x: 38, y: 94 },
        { x: 44, y: 100 },
        { x: 54, y: 82 },
      ],
    ],
  },

  i: {
    key: 'i',
    label: 'Lowercase i',
    width: 38,
    family: 'undercurve',
    entryType: 'baseline',
    exitType: 'baseline',
    instruction:
      'Swing an undercurve up to a crisp peak at the midline, retrace down to the baseline, exit with an undercurve, then lift to place a neat dot above.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 12, y: 68 },
        { x: 19, y: 50, cusp: true },
        { x: 18, y: 82 },
        { x: 23, y: 100 },
        { x: 38, y: 82 },
      ],
      [{ x: 20, y: 32 }],
    ],
  },

  j: {
    key: 'j',
    label: 'Lowercase j',
    width: 42,
    family: 'undercurve',
    entryType: 'baseline',
    exitType: 'baseline',
    instruction:
      'Undercurve to the midline, pull straight down to the descender line, loop left across the baseline, exit upward, then lift to dot.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 14, y: 66 },
        { x: 22, y: 50, cusp: true },
        { x: 22, y: 106 },
        { x: 18, y: 146 },
        { x: 8, y: 148 },
        { x: 6, y: 128 },
        { x: 22, y: 100 },
        { x: 42, y: 82 },
      ],
      [{ x: 23, y: 32 }],
    ],
  },

  k: {
    key: 'k',
    label: 'Lowercase k',
    width: 54,
    family: 'undercurve',
    entryType: 'baseline',
    exitType: 'baseline',
    instruction:
      'Make a tall upper loop down to the baseline, retrace up to the midline, tuck a small curved knot inward to the stem, then slant down to the baseline and exit.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 18, y: 42 },
        { x: 26, y: 4 },
        { x: 16, y: 2 },
        { x: 11, y: 30 },
        { x: 12, y: 100, cusp: true },
        { x: 16, y: 66 },
        { x: 28, y: 51 },
        { x: 37, y: 58 },
        { x: 24, y: 74, cusp: true },
        { x: 34, y: 86 },
        { x: 41, y: 100 },
        { x: 54, y: 82 },
      ],
    ],
  },

  l: {
    key: 'l',
    label: 'Lowercase l',
    width: 44,
    family: 'undercurve',
    entryType: 'baseline',
    exitType: 'baseline',
    instruction:
      'Sweep smoothly up to the headline, make an open top loop leaning right, pull straight to the baseline, and finish with an undercurve.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 18, y: 46 },
        { x: 27, y: 4 },
        { x: 17, y: 2 },
        { x: 12, y: 32 },
        { x: 14, y: 82 },
        { x: 22, y: 100 },
        { x: 36, y: 94 },
        { x: 44, y: 82 },
      ],
    ],
  },

  m: {
    key: 'm',
    label: 'Lowercase m',
    width: 76,
    family: 'overcurve',
    entryType: 'baseline',
    exitType: 'baseline',
    instruction:
      'Form three even overcurve humps touching the midline and baseline—retracing smoothly up each stem—and finish with an undercurve.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 8, y: 56 },
        { x: 16, y: 50 },
        { x: 22, y: 66 },
        { x: 22, y: 100, cusp: true },
        { x: 25, y: 66 },
        { x: 35, y: 50 },
        { x: 42, y: 66 },
        { x: 42, y: 100, cusp: true },
        { x: 45, y: 66 },
        { x: 55, y: 50 },
        { x: 62, y: 66 },
        { x: 63, y: 96 },
        { x: 68, y: 100 },
        { x: 76, y: 82 },
      ],
    ],
  },

  n: {
    key: 'n',
    label: 'Lowercase n',
    width: 56,
    family: 'overcurve',
    entryType: 'baseline',
    exitType: 'baseline',
    instruction:
      'Form two balanced overcurve humps reaching the midline, pulling straight down to the baseline each time, and finish with an undercurve.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 9, y: 56 },
        { x: 17, y: 50 },
        { x: 23, y: 66 },
        { x: 23, y: 100, cusp: true },
        { x: 27, y: 66 },
        { x: 37, y: 50 },
        { x: 43, y: 66 },
        { x: 44, y: 95 },
        { x: 49, y: 100 },
        { x: 56, y: 82 },
      ],
    ],
  },

  o: {
    key: 'o',
    label: 'Lowercase o',
    width: 50,
    family: 'downcurve',
    entryType: 'top',
    exitType: 'top',
    instruction:
      'Curve into a round downcurve oval touching the baseline, close cleanly at the midline, and finish with a high top-exit bridge.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 16, y: 56 },
        { x: 32, y: 52, cusp: true },
        { x: 16, y: 50 },
        { x: 8, y: 75 },
        { x: 19, y: 100 },
        { x: 34, y: 86 },
        { x: 35, y: 56 },
        { x: 31, y: 51, cusp: true },
        { x: 40, y: 55 },
        { x: 50, y: 54 },
      ],
    ],
  },

  p: {
    key: 'p',
    label: 'Lowercase p',
    width: 54,
    family: 'undercurve',
    entryType: 'baseline',
    exitType: 'baseline',
    instruction:
      'Sweep an undercurve just above the midline, pull straight down to the descender line, retrace back up, round the bowl forward to the baseline, and exit.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 14, y: 62 },
        { x: 20, y: 40, cusp: true },
        { x: 18, y: 146, cusp: true },
        { x: 20, y: 74 },
        { x: 28, y: 51 },
        { x: 40, y: 62 },
        { x: 39, y: 88 },
        { x: 26, y: 100, cusp: true },
        { x: 42, y: 96 },
        { x: 54, y: 82 },
      ],
    ],
  },

  q: {
    key: 'q',
    label: 'Lowercase q',
    width: 52,
    family: 'downcurve',
    entryType: 'top',
    exitType: 'baseline',
    instruction:
      'Form an oval like a, pull down to the descender line, loop forward (to the right) back to the baseline, and sweep out.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 16, y: 56 },
        { x: 34, y: 53, cusp: true },
        { x: 18, y: 50 },
        { x: 8, y: 74 },
        { x: 18, y: 99 },
        { x: 34, y: 78 },
        { x: 35, y: 52, cusp: true },
        { x: 33, y: 146 },
        { x: 43, y: 146 },
        { x: 46, y: 124 },
        { x: 34, y: 100, cusp: true },
        { x: 44, y: 96 },
        { x: 52, y: 82 },
      ],
    ],
  },

  r: {
    key: 'r',
    label: 'Lowercase r',
    width: 46,
    family: 'undercurve',
    entryType: 'baseline',
    exitType: 'baseline',
    instruction:
      'Swing an undercurve to the midline, dip slightly across a flat little roof to the right, slant down to the baseline, and exit.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 13, y: 64 },
        { x: 18, y: 49, cusp: true },
        { x: 24, y: 56 },
        { x: 33, y: 52, cusp: true },
        { x: 31, y: 84 },
        { x: 36, y: 100 },
        { x: 46, y: 82 },
      ],
    ],
  },

  s: {
    key: 's',
    label: 'Lowercase s',
    width: 46,
    family: 'undercurve',
    entryType: 'baseline',
    exitType: 'baseline',
    instruction:
      'Swing an undercurve to a crisp point at the midline, curve forward into a full sail-shaped belly resting on the baseline, tuck back to the stem, and exit.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 14, y: 66 },
        { x: 21, y: 49, cusp: true },
        { x: 32, y: 68 },
        { x: 33, y: 91 },
        { x: 20, y: 100 },
        { x: 12, y: 93, cusp: true },
        { x: 30, y: 98 },
        { x: 46, y: 82 },
      ],
    ],
  },

  t: {
    key: 't',
    label: 'Lowercase t',
    width: 44,
    family: 'undercurve',
    entryType: 'baseline',
    exitType: 'baseline',
    instruction:
      'Sweep an undercurve tall toward the headline without looping, retrace straight down to the baseline, exit with an undercurve, then lift to cross neatly.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 15, y: 58 },
        { x: 23, y: 14, cusp: true },
        { x: 21, y: 78 },
        { x: 28, y: 100 },
        { x: 44, y: 82 },
      ],
      [
        { x: 10, y: 36 },
        { x: 34, y: 36 },
      ],
    ],
  },

  u: {
    key: 'u',
    label: 'Lowercase u',
    width: 54,
    family: 'undercurve',
    entryType: 'baseline',
    exitType: 'baseline',
    instruction:
      'Undercurve to the midline, pull down to the baseline, undercurve to a second midline peak, retrace down to the baseline, and sweep out.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 12, y: 68 },
        { x: 17, y: 50, cusp: true },
        { x: 16, y: 86 },
        { x: 23, y: 100 },
        { x: 34, y: 78 },
        { x: 39, y: 50, cusp: true },
        { x: 38, y: 84 },
        { x: 44, y: 100 },
        { x: 54, y: 82 },
      ],
    ],
  },

  v: {
    key: 'v',
    label: 'Lowercase v',
    width: 52,
    family: 'overcurve',
    entryType: 'baseline',
    exitType: 'top',
    instruction:
      'Arch with a gentle overcurve to the midline, swing down to a rounded valley on the baseline, rise back to the midline, and finish with a high top-exit bridge.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 8, y: 56 },
        { x: 17, y: 51 },
        { x: 22, y: 78 },
        { x: 29, y: 100 },
        { x: 39, y: 80 },
        { x: 42, y: 52, cusp: true },
        { x: 47, y: 55 },
        { x: 52, y: 54 },
      ],
    ],
  },

  w: {
    key: 'w',
    label: 'Lowercase w',
    width: 68,
    family: 'undercurve',
    entryType: 'baseline',
    exitType: 'top',
    instruction:
      'Form two smooth undercurve bowls touching the baseline, rise to the midline, and finish with a high top-exit bridge.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 11, y: 66 },
        { x: 16, y: 50, cusp: true },
        { x: 16, y: 88 },
        { x: 23, y: 100 },
        { x: 33, y: 78 },
        { x: 37, y: 50, cusp: true },
        { x: 37, y: 88 },
        { x: 45, y: 100 },
        { x: 55, y: 78 },
        { x: 58, y: 52, cusp: true },
        { x: 63, y: 55 },
        { x: 68, y: 54 },
      ],
    ],
  },

  x: {
    key: 'x',
    label: 'Lowercase x',
    width: 52,
    family: 'overcurve',
    entryType: 'baseline',
    exitType: 'baseline',
    instruction:
      'Overcurve to the midline, slant down to the baseline, sweep out with an undercurve, then lift to draw a crisp upward-right crossbar.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 9, y: 56 },
        { x: 18, y: 50 },
        { x: 26, y: 76 },
        { x: 34, y: 100 },
        { x: 45, y: 94 },
        { x: 52, y: 82 },
      ],
      [
        { x: 14, y: 96 },
        { x: 38, y: 52 },
      ],
    ],
  },

  y: {
    key: 'y',
    label: 'Lowercase y',
    width: 54,
    family: 'overcurve',
    entryType: 'baseline',
    exitType: 'baseline',
    instruction:
      'Overcurve to the midline, dip to a rounded bowl on the baseline, rise to the midline, pull straight down to the descender line, and loop left through the baseline.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 8, y: 56 },
        { x: 16, y: 50 },
        { x: 19, y: 84 },
        { x: 25, y: 100 },
        { x: 35, y: 78 },
        { x: 39, y: 50, cusp: true },
        { x: 37, y: 106 },
        { x: 33, y: 146 },
        { x: 22, y: 148 },
        { x: 19, y: 128 },
        { x: 36, y: 100 },
        { x: 54, y: 82 },
      ],
    ],
  },

  z: {
    key: 'z',
    label: 'Lowercase z',
    width: 52,
    family: 'overcurve',
    entryType: 'baseline',
    exitType: 'baseline',
    instruction:
      'Overcurve to the midline, pull down to the baseline, form a small rounded shoulder, drop to the descender line, and loop left across the baseline.',
    strokes: [
      [
        { x: 0, y: 82 },
        { x: 10, y: 54 },
        { x: 24, y: 50 },
        { x: 26, y: 74 },
        { x: 18, y: 96, cusp: true },
        { x: 28, y: 86 },
        { x: 34, y: 102 },
        { x: 31, y: 146 },
        { x: 20, y: 148 },
        { x: 17, y: 128 },
        { x: 34, y: 100 },
        { x: 52, y: 82 },
      ],
    ],
  },

  // =========================================================================
  // UPPERCASE LETTERS (A - Z) — Zaner-Bloser Simplified Capitals
  // =========================================================================
  A: {
    key: 'A',
    label: 'Uppercase A',
    width: 68,
    family: 'downcurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'baseline',
    instruction:
      'Begin at the headline, sweep a wide downcurve oval to the baseline, close back at the headline, retrace down to the baseline, and join forward.',
    strokes: [
      [
        { x: 46, y: 4 },
        { x: 22, y: 20 },
        { x: 10, y: 64 },
        { x: 22, y: 100 },
        { x: 42, y: 66 },
        { x: 50, y: 4, cusp: true },
        { x: 48, y: 76 },
        { x: 54, y: 100 },
        { x: 68, y: 82 },
      ],
    ],
  },

  B: {
    key: 'B',
    label: 'Uppercase B',
    width: 68,
    family: 'undercurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'lift',
    instruction:
      'Pull a straight stem from headline to baseline, retrace up, form two balanced rightward bowls meeting at the midline, and tuck inward cleanly.',
    strokes: [
      [
        { x: 14, y: 34 },
        { x: 24, y: 4, cusp: true },
        { x: 22, y: 100, cusp: true },
        { x: 25, y: 20 },
        { x: 44, y: 4 },
        { x: 56, y: 24 },
        { x: 42, y: 48, cusp: true },
        { x: 60, y: 72 },
        { x: 50, y: 98 },
        { x: 28, y: 98 },
        { x: 34, y: 84 },
      ],
    ],
  },

  C: {
    key: 'C',
    label: 'Uppercase C',
    width: 62,
    family: 'downcurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'baseline',
    instruction:
      'Start with a small opening loop near the headline, sweep down and around in a generous downcurve to the baseline, and exit smoothly.',
    strokes: [
      [
        { x: 44, y: 22 },
        { x: 50, y: 8 },
        { x: 38, y: 2 },
        { x: 16, y: 28 },
        { x: 10, y: 70 },
        { x: 26, y: 100 },
        { x: 48, y: 96 },
        { x: 62, y: 82 },
      ],
    ],
  },

  D: {
    key: 'D',
    label: 'Uppercase D',
    width: 68,
    family: 'slant',
    isUppercase: true,
    entryType: 'none',
    exitType: 'lift',
    instruction:
      'Slant down from the headline to the baseline, make a compact base loop, sweep boldly up the right curve to close at the headline, and finish with a soft tuck.',
    strokes: [
      [
        { x: 32, y: 4 },
        { x: 24, y: 66 },
        { x: 14, y: 100 },
        { x: 8, y: 90 },
        { x: 20, y: 88 },
        { x: 44, y: 100 },
        { x: 60, y: 64 },
        { x: 56, y: 16 },
        { x: 34, y: 4 },
        { x: 24, y: 18 },
      ],
    ],
  },

  E: {
    key: 'E',
    label: 'Uppercase E',
    width: 60,
    family: 'downcurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'baseline',
    instruction:
      'Form two stacked leftward downcurves connected by a small middle loop at the midline, rest cleanly on the baseline, and sweep out.',
    strokes: [
      [
        { x: 46, y: 12 },
        { x: 34, y: 4 },
        { x: 18, y: 24 },
        { x: 28, y: 48 },
        { x: 38, y: 46 },
        { x: 32, y: 54 },
        { x: 12, y: 74 },
        { x: 22, y: 100 },
        { x: 46, y: 96 },
        { x: 60, y: 82 },
      ],
    ],
  },

  F: {
    key: 'F',
    label: 'Uppercase F',
    width: 64,
    family: 'slant',
    isUppercase: true,
    entryType: 'none',
    exitType: 'lift',
    instruction:
      'Draw the curved cap across the headline, slant down to the baseline with a graceful leftward boat curve, then lift to place a short midline crossbar.',
    strokes: [
      [
        { x: 14, y: 16 },
        { x: 36, y: 4 },
        { x: 58, y: 8 },
      ],
      [
        { x: 36, y: 8 },
        { x: 32, y: 62 },
        { x: 24, y: 98 },
        { x: 10, y: 96 },
        { x: 16, y: 84 },
      ],
      [
        { x: 22, y: 54 },
        { x: 46, y: 54 },
      ],
    ],
  },

  G: {
    key: 'G',
    label: 'Uppercase G',
    width: 70,
    family: 'undercurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'lift',
    instruction:
      'Sweep an undercurve up to a headline loop, curve boldly around the left down to the baseline, rise to a crisp midline point, and finish with a short boat sweep.',
    strokes: [
      [
        { x: 10, y: 94 },
        { x: 30, y: 50 },
        { x: 40, y: 4 },
        { x: 26, y: 4 },
        { x: 12, y: 48 },
        { x: 20, y: 98 },
        { x: 46, y: 94 },
        { x: 58, y: 52, cusp: true },
        { x: 36, y: 54 },
        { x: 30, y: 64 },
        { x: 50, y: 66 },
      ],
    ],
  },

  H: {
    key: 'H',
    label: 'Uppercase H',
    width: 74,
    family: 'overcurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'baseline',
    instruction:
      'Draw the left cane stem to the baseline, lift to draw the right stem down to the baseline, retrace up to the midline, loop smoothly across the left stem, and sweep out.',
    strokes: [
      [
        { x: 6, y: 20 },
        { x: 18, y: 4 },
        { x: 22, y: 34 },
        { x: 14, y: 100 },
      ],
      [
        { x: 56, y: 4 },
        { x: 48, y: 100, cusp: true },
        { x: 52, y: 54 },
        { x: 20, y: 54 },
        { x: 16, y: 62 },
        { x: 36, y: 64 },
        { x: 54, y: 96 },
        { x: 74, y: 82 },
      ],
    ],
  },

  I: {
    key: 'I',
    label: 'Uppercase I',
    width: 62,
    family: 'undercurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'lift',
    instruction:
      'Start on the baseline, swing up and left to the headline, pull gracefully down the right edge to the baseline, and finish with a clean boat curve.',
    strokes: [
      [
        { x: 14, y: 96 },
        { x: 16, y: 48 },
        { x: 30, y: 4 },
        { x: 46, y: 8 },
        { x: 44, y: 54 },
        { x: 32, y: 98 },
        { x: 14, y: 96 },
        { x: 10, y: 86 },
        { x: 26, y: 84 },
      ],
    ],
  },

  J: {
    key: 'J',
    label: 'Uppercase J',
    width: 58,
    family: 'undercurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'baseline',
    instruction:
      'Swing up from the baseline to the headline, pull straight through the baseline to the descender line, loop left across the baseline, and exit.',
    strokes: [
      [
        { x: 12, y: 94 },
        { x: 18, y: 40 },
        { x: 34, y: 4 },
        { x: 44, y: 14 },
        { x: 34, y: 96 },
        { x: 28, y: 146 },
        { x: 14, y: 146 },
        { x: 12, y: 126 },
        { x: 34, y: 100 },
        { x: 58, y: 82 },
      ],
    ],
  },

  K: {
    key: 'K',
    label: 'Uppercase K',
    width: 70,
    family: 'overcurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'baseline',
    instruction:
      'Draw the left cane stem, then lift to start at the top right, curve inward to kiss the middle of the stem, kick down to the baseline, and sweep out.',
    strokes: [
      [
        { x: 8, y: 22 },
        { x: 18, y: 4 },
        { x: 22, y: 34 },
        { x: 16, y: 100 },
      ],
      [
        { x: 56, y: 6 },
        { x: 38, y: 34 },
        { x: 22, y: 52, cusp: true },
        { x: 38, y: 72 },
        { x: 52, y: 100 },
        { x: 70, y: 82 },
      ],
    ],
  },

  L: {
    key: 'L',
    label: 'Uppercase L',
    width: 68,
    family: 'undercurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'baseline',
    instruction:
      'Start near the midline, swing up to a tall headline loop, drop down to a small leftward loop on the baseline, and glide across into the next letter.',
    strokes: [
      [
        { x: 16, y: 52 },
        { x: 36, y: 24 },
        { x: 40, y: 4 },
        { x: 28, y: 6 },
        { x: 20, y: 54 },
        { x: 12, y: 96 },
        { x: 20, y: 100 },
        { x: 28, y: 90 },
        { x: 18, y: 88 },
        { x: 38, y: 100 },
        { x: 56, y: 96 },
        { x: 68, y: 82 },
      ],
    ],
  },

  M: {
    key: 'M',
    label: 'Uppercase M',
    width: 88,
    family: 'overcurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'baseline',
    instruction:
      'Form a tall cane stem, then add two even overcurve arches from headline to baseline—keeping spacing rhythmic—and finish with an undercurve.',
    strokes: [
      [
        { x: 8, y: 24 },
        { x: 18, y: 4 },
        { x: 22, y: 40 },
        { x: 16, y: 100, cusp: true },
        { x: 26, y: 34 },
        { x: 38, y: 8 },
        { x: 44, y: 40 },
        { x: 40, y: 100, cusp: true },
        { x: 50, y: 34 },
        { x: 62, y: 8 },
        { x: 68, y: 44 },
        { x: 68, y: 94 },
        { x: 74, y: 100 },
        { x: 88, y: 82 },
      ],
    ],
  },

  N: {
    key: 'N',
    label: 'Uppercase N',
    width: 72,
    family: 'overcurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'baseline',
    instruction:
      'Form a tall cane stem down to the baseline, retrace up into one tall overcurve arch down to the baseline, and sweep out.',
    strokes: [
      [
        { x: 8, y: 24 },
        { x: 18, y: 4 },
        { x: 22, y: 40 },
        { x: 16, y: 100, cusp: true },
        { x: 28, y: 34 },
        { x: 42, y: 8 },
        { x: 50, y: 42 },
        { x: 50, y: 94 },
        { x: 58, y: 100 },
        { x: 72, y: 82 },
      ],
    ],
  },

  O: {
    key: 'O',
    label: 'Uppercase O',
    width: 68,
    family: 'downcurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'lift',
    instruction:
      'Draw one full, balanced downcurve oval touching headline and baseline, closing smoothly at the top with a short inward curl.',
    strokes: [
      [
        { x: 42, y: 4 },
        { x: 18, y: 22 },
        { x: 10, y: 64 },
        { x: 26, y: 100 },
        { x: 52, y: 86 },
        { x: 58, y: 38 },
        { x: 44, y: 4 },
        { x: 30, y: 16 },
        { x: 44, y: 26 },
      ],
    ],
  },

  P: {
    key: 'P',
    label: 'Uppercase P',
    width: 64,
    family: 'undercurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'lift',
    instruction:
      'Pull a crisp stem to the baseline, retrace up to the headline, and round a single generous upper bowl resting cleanly at the midline.',
    strokes: [
      [
        { x: 14, y: 34 },
        { x: 24, y: 4, cusp: true },
        { x: 20, y: 100, cusp: true },
        { x: 25, y: 22 },
        { x: 44, y: 4 },
        { x: 58, y: 26 },
        { x: 48, y: 52 },
        { x: 26, y: 52 },
      ],
    ],
  },

  Q: {
    key: 'Q',
    label: 'Uppercase Q',
    width: 68,
    family: 'downcurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'baseline',
    instruction:
      'Form a tall oval like O, tuck a small loop at the lower left on the baseline, and glide across the baseline into the next letter.',
    strokes: [
      [
        { x: 42, y: 4 },
        { x: 18, y: 22 },
        { x: 10, y: 66 },
        { x: 26, y: 98 },
        { x: 52, y: 82 },
        { x: 56, y: 34 },
        { x: 42, y: 4 },
      ],
      [
        { x: 34, y: 86 },
        { x: 48, y: 100 },
        { x: 68, y: 84 },
      ],
    ],
  },

  R: {
    key: 'R',
    label: 'Uppercase R',
    width: 68,
    family: 'undercurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'baseline',
    instruction:
      'Begin just like uppercase P, close the upper bowl at the midline, then kick smoothly down to the baseline and exit with an undercurve.',
    strokes: [
      [
        { x: 14, y: 34 },
        { x: 24, y: 4, cusp: true },
        { x: 20, y: 100, cusp: true },
        { x: 25, y: 22 },
        { x: 44, y: 4 },
        { x: 56, y: 26 },
        { x: 42, y: 50 },
        { x: 30, y: 52, cusp: true },
        { x: 44, y: 74 },
        { x: 54, y: 100 },
        { x: 68, y: 82 },
      ],
    ],
  },

  S: {
    key: 'S',
    label: 'Uppercase S',
    width: 64,
    family: 'undercurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'lift',
    instruction:
      'Swing a long undercurve from baseline to a headline loop, curve boldly rightward into a full lower belly resting on the baseline, and tuck inward.',
    strokes: [
      [
        { x: 10, y: 96 },
        { x: 28, y: 52 },
        { x: 38, y: 4 },
        { x: 26, y: 6 },
        { x: 26, y: 36 },
        { x: 48, y: 68 },
        { x: 42, y: 98 },
        { x: 20, y: 98 },
        { x: 14, y: 84 },
        { x: 28, y: 82 },
      ],
    ],
  },

  T: {
    key: 'T',
    label: 'Uppercase T',
    width: 64,
    family: 'slant',
    isUppercase: true,
    entryType: 'none',
    exitType: 'lift',
    instruction:
      'Draw a graceful curved cap along the headline, then pull a steady stem down to a leftward boat curve on the baseline.',
    strokes: [
      [
        { x: 12, y: 16 },
        { x: 36, y: 4 },
        { x: 58, y: 8 },
      ],
      [
        { x: 36, y: 8 },
        { x: 32, y: 62 },
        { x: 24, y: 98 },
        { x: 10, y: 96 },
        { x: 16, y: 84 },
      ],
    ],
  },

  U: {
    key: 'U',
    label: 'Uppercase U',
    width: 72,
    family: 'overcurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'baseline',
    instruction:
      'Begin with a cane arch at the headline, sweep down into a deep rounded bowl touching the baseline, rise straight to the headline, retrace down, and exit.',
    strokes: [
      [
        { x: 8, y: 22 },
        { x: 18, y: 4 },
        { x: 20, y: 62 },
        { x: 32, y: 100 },
        { x: 50, y: 68 },
        { x: 54, y: 6, cusp: true },
        { x: 52, y: 78 },
        { x: 58, y: 100 },
        { x: 72, y: 82 },
      ],
    ],
  },

  V: {
    key: 'V',
    label: 'Uppercase V',
    width: 68,
    family: 'overcurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'lift',
    instruction:
      'Cane entry at the headline, sweep smoothly down to a rounded point on the baseline, and curve gracefully back up to the headline.',
    strokes: [
      [
        { x: 8, y: 22 },
        { x: 18, y: 4 },
        { x: 24, y: 64 },
        { x: 34, y: 100 },
        { x: 48, y: 58 },
        { x: 58, y: 8 },
        { x: 64, y: 14 },
      ],
    ],
  },

  W: {
    key: 'W',
    label: 'Uppercase W',
    width: 84,
    family: 'overcurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'lift',
    instruction:
      'Form two deep, balanced valleys touching the baseline, rising cleanly to the headline in the center and finishing with a high flourish.',
    strokes: [
      [
        { x: 8, y: 22 },
        { x: 18, y: 4 },
        { x: 22, y: 70 },
        { x: 28, y: 100 },
        { x: 40, y: 56 },
        { x: 46, y: 10, cusp: true },
        { x: 48, y: 70 },
        { x: 56, y: 100 },
        { x: 70, y: 56 },
        { x: 78, y: 8 },
      ],
    ],
  },

  X: {
    key: 'X',
    label: 'Uppercase X',
    width: 68,
    family: 'overcurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'lift',
    instruction:
      'Draw a graceful diagonal cane curve from top-left to bottom-right, then lift and cross cleanly from top-right to bottom-left.',
    strokes: [
      [
        { x: 10, y: 18 },
        { x: 22, y: 4 },
        { x: 36, y: 52 },
        { x: 50, y: 100 },
        { x: 60, y: 88 },
      ],
      [
        { x: 56, y: 8 },
        { x: 34, y: 54 },
        { x: 14, y: 98 },
      ],
    ],
  },

  Y: {
    key: 'Y',
    label: 'Uppercase Y',
    width: 68,
    family: 'overcurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'baseline',
    instruction:
      'Begin like uppercase U, rise to the headline, pull straight down to the descender line, loop left across the baseline, and sweep out.',
    strokes: [
      [
        { x: 8, y: 22 },
        { x: 18, y: 4 },
        { x: 20, y: 64 },
        { x: 30, y: 98 },
        { x: 46, y: 64 },
        { x: 50, y: 6, cusp: true },
        { x: 46, y: 102 },
        { x: 42, y: 146 },
        { x: 28, y: 148 },
        { x: 24, y: 128 },
        { x: 44, y: 100 },
        { x: 68, y: 82 },
      ],
    ],
  },

  Z: {
    key: 'Z',
    label: 'Uppercase Z',
    width: 66,
    family: 'overcurve',
    isUppercase: true,
    entryType: 'none',
    exitType: 'baseline',
    instruction:
      'Form a wide top arch at the headline, slant to the baseline with a small tuck, drop to the descender line, and loop left through the baseline.',
    strokes: [
      [
        { x: 12, y: 20 },
        { x: 30, y: 4 },
        { x: 48, y: 12 },
        { x: 36, y: 54 },
        { x: 18, y: 92, cusp: true },
        { x: 32, y: 84 },
        { x: 42, y: 102 },
        { x: 38, y: 146 },
        { x: 24, y: 148 },
        { x: 20, y: 128 },
        { x: 40, y: 100 },
        { x: 66, y: 82 },
      ],
    ],
  },

  // =========================================================================
  // PUNCTUATION (for sentences & historical passages)
  // =========================================================================
  '.': {
    key: '.',
    label: 'Period',
    width: 20,
    family: 'slant',
    entryType: 'none',
    exitType: 'lift',
    instruction: 'Place a crisp period neatly on the baseline.',
    strokes: [[{ x: 8, y: 97 }]],
  },
  ',': {
    key: ',',
    label: 'Comma',
    width: 22,
    family: 'downcurve',
    entryType: 'none',
    exitType: 'lift',
    instruction: 'Start on the baseline and curve gently downward.',
    strokes: [
      [
        { x: 10, y: 96 },
        { x: 9, y: 106 },
        { x: 5, y: 114 },
      ],
    ],
  },
  "'": {
    key: "'",
    label: 'Apostrophe',
    width: 18,
    family: 'downcurve',
    entryType: 'none',
    exitType: 'lift',
    instruction: 'Place a light curved mark near the headline.',
    strokes: [
      [
        { x: 9, y: 20 },
        { x: 7, y: 34 },
      ],
    ],
  },
  '-': {
    key: '-',
    label: 'Hyphen',
    width: 28,
    family: 'slant',
    entryType: 'none',
    exitType: 'lift',
    instruction: 'Draw a short horizontal dash between midline and baseline.',
    strokes: [
      [
        { x: 6, y: 74 },
        { x: 22, y: 74 },
      ],
    ],
  },
  '!': {
    key: '!',
    label: 'Exclamation Mark',
    width: 24,
    family: 'slant',
    entryType: 'none',
    exitType: 'lift',
    instruction: 'Pull a vertical stroke down and place a dot on the baseline.',
    strokes: [
      [
        { x: 12, y: 8 },
        { x: 12, y: 76 },
      ],
      [{ x: 12, y: 96 }],
    ],
  },
  '?': {
    key: '?',
    label: 'Question Mark',
    width: 34,
    family: 'downcurve',
    entryType: 'none',
    exitType: 'lift',
    instruction: 'Curve smoothly over the top, stem down, and dot at the baseline.',
    strokes: [
      [
        { x: 8, y: 24 },
        { x: 20, y: 6 },
        { x: 30, y: 22 },
        { x: 18, y: 52 },
        { x: 16, y: 76 },
      ],
      [{ x: 16, y: 96 }],
    ],
  },
};

export const LOWERCASE_LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');
export const UPPERCASE_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function getGlyph(key: string): GlyphDefinition | undefined {
  return GLYPHS[key];
}
