import React, { useMemo } from 'react';
import { pickTransitionVariant } from '../words/transitions';

function splitGraphemes(text) {
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

const EMPHASIS_RE = /\b(dil|maafi|sorry|sharminda|qeemti|sukoon|dua|dosti|umeed|bhula|normal)\b/i;

/**
 * Synced Words Stage — big centered line, 2 older lines drifting up & fading,
 * next line peeking below, Hinglish SFX bubble, and 9 non-repeating transition variants.
 */
export default function WordsStage({
  prevLines = [],
  activeLine,
  nextLine,
  activeIndex = 0,
  litWordCount = 1,
  moodInfo,
}) {
  const variant = useMemo(() => pickTransitionVariant(activeIndex), [activeIndex]);
  const lineKey = activeLine ? `${activeLine.id}-${activeIndex}` : 'intro';

  const renderActiveContent = () => {
    if (!activeLine) return null;

    const words = activeLine.words && activeLine.words.length > 0
      ? activeLine.words
      : activeLine.text.split(/\s+/);

    if (variant === 'word-rise') {
      return (
        <p key={lineKey} className="lyric-active-line" data-variant={variant}>
          {words.map((w, idx) => (
            <React.Fragment key={`${lineKey}-w-${idx}`}>
              <span className="lyric-word-rise" style={{ animationDelay: `${idx * 65}ms` }}>
                {w}
              </span>
              {idx < words.length - 1 ? ' ' : ''}
            </React.Fragment>
          ))}
        </p>
      );
    }

    if (variant === 'letter-stagger') {
      const graphemes = splitGraphemes(activeLine.text);
      return (
        <p key={lineKey} className="lyric-active-line" data-variant={variant}>
          {graphemes.map((ch, idx) => (
            <span
              key={`${lineKey}-g-${idx}`}
              className="lyric-letter-stagger"
              style={{ animationDelay: `${Math.min(idx * 20, 480)}ms` }}
            >
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </p>
      );
    }

    if (variant === 'karaoke-fill') {
      const litCount = Math.max(1, litWordCount);
      return (
        <p key={lineKey} className="lyric-active-line lyric-variant-karaoke-fill" data-variant={variant}>
          {words.map((w, idx) => (
            <React.Fragment key={`${lineKey}-k-${idx}`}>
              <span className={`lyric-karaoke-word ${idx < litCount ? 'is-lit' : ''}`}>
                {w}
              </span>
              {idx < words.length - 1 ? ' ' : ''}
            </React.Fragment>
          ))}
        </p>
      );
    }

    if (variant === 'scale-pop') {
      return (
        <p key={lineKey} className="lyric-active-line lyric-variant-scale-pop" data-variant={variant}>
          {words.map((w, idx) => {
            const isEmph = EMPHASIS_RE.test(w) || idx === words.length - 1;
            return (
              <React.Fragment key={`${lineKey}-p-${idx}`}>
                <span
                  style={{
                    color: isEmph ? 'var(--gold)' : 'var(--cream)',
                    textDecoration: isEmph ? 'underline rgba(232, 182, 92, 0.5) 2px' : 'none',
                    textUnderlineOffset: '5px',
                  }}
                >
                  {w}
                </span>
                {idx < words.length - 1 ? ' ' : ''}
              </React.Fragment>
            );
          })}
        </p>
      );
    }

    return (
      <p key={lineKey} className={`lyric-active-line lyric-variant-${variant}`} data-variant={variant}>
        {activeLine.text}
      </p>
    );
  };

  return (
    <div
      style={{
        position: 'relative',
        flex: '1 1 auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '10px 6px',
        minHeight: '200px',
      }}
    >
      {/* Hinglish Manga SFX Bubble */}
      {moodInfo?.sfx && (
        <div
          key={moodInfo.id}
          aria-hidden="true"
          className="sorry-font-manga"
          style={{
            position: 'absolute',
            top: '0px',
            right: '4px',
            background: 'var(--cream)',
            color: '#0E2B2B',
            border: '2px solid var(--gold)',
            borderRadius: '14px',
            padding: '2px 10px',
            fontSize: '0.9rem',
            transform: 'rotate(5deg)',
            boxShadow: '3px 3px 0 rgba(232, 182, 92, 0.35)',
            zIndex: 4,
          }}
        >
          {moodInfo.sfx}
        </div>
      )}

      {/* Older lines drifting upward & fading */}
      <div
        aria-hidden="true"
        style={{
          minHeight: '46px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          gap: '4px',
          marginBottom: '12px',
          width: '100%',
        }}
      >
        {prevLines.map((line, i) => {
          const isOlder = prevLines.length === 2 && i === 0;
          return (
            <p
              key={line.id}
              className="sorry-font-lyric"
              style={{
                fontStyle: 'italic',
                fontSize: isOlder ? '0.92rem' : '1.08rem',
                color: 'var(--cream)',
                opacity: isOlder ? 0.25 : 0.5,
                transform: `translateY(${isOlder ? -5 : -2}px)`,
                textAlign: 'center',
                transition: 'opacity 0.38s ease, transform 0.38s ease',
              }}
            >
              {line.text}
            </p>
          );
        })}
      </div>

      {/* Active Words Line */}
      <div style={{ width: '100%', maxWidth: '390px', minHeight: '72px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {renderActiveContent()}
      </div>

      {/* Next line peeking faintly below */}
      <div aria-hidden="true" style={{ minHeight: '28px', marginTop: '12px', width: '100%' }}>
        {nextLine && (
          <p
            className="sorry-font-lyric"
            style={{
              fontStyle: 'italic',
              fontSize: '1rem',
              color: 'var(--cream)',
              opacity: 0.44,
              transform: 'translateY(4px)',
              textAlign: 'center',
              transition: 'opacity 0.38s ease',
            }}
          >
            {nextLine.text}
          </p>
        )}
      </div>
    </div>
  );
}
