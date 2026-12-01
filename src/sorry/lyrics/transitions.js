/**
 * Deterministic Lyric Transition Variants (9 distinct variants).
 * Never repeats the same variant twice in a row.
 */
export const LYRIC_TRANSITION_VARIANTS = [
  'word-rise',
  'clip-wipe',
  'scale-pop',
  'karaoke-fill',
  'letter-stagger',
  'skew-slide',
  'scroll-unroll',
  'blur-sharp',
  'ink-brush',
];

export function pickTransitionVariant(lineIndex) {
  if (typeof lineIndex !== 'number' || lineIndex < 0) {
    return LYRIC_TRANSITION_VARIANTS[0];
  }
  return LYRIC_TRANSITION_VARIANTS[lineIndex % LYRIC_TRANSITION_VARIANTS.length];
}
