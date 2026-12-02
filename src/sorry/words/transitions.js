/**
 * Deterministic Word Line Transition Variants (9 distinct variants).
 * Never repeats the same variant twice in a row.
 */
export const WORD_TRANSITION_VARIANTS = [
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
    return WORD_TRANSITION_VARIANTS[0];
  }
  return WORD_TRANSITION_VARIANTS[lineIndex % WORD_TRANSITION_VARIANTS.length];
}
