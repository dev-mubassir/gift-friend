import React, { useMemo } from 'react';
import { pickTransitionVariant } from '../lyrics/transitions';

function splitGraphemes(text) {
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

const EMPHASIS_RE = /\b(dil|maafi|sorry|sharminda|qeemti|sukoon|dua|please)\b/i;

/**
 * Lyrics Stage — LYRICS ARE THE STAR.
 * Centered active line, 2 previous lines drifting upward & fading,
 * faint next line peeking below, plus manga SFX bubble.
 */
export default function LyricsStage({
  prevLines = [],
  activeLine,
  nextLine,
  activeIndex,
  activeWordIndex = -1,
  lineProgress = 0,
  mood,
  isPlaceholder = false,
  hasStarted = false,
}) {
  const variant = useMemo(() => pickTransitionVariant(activeIndex), [activeIndex]);
  const lineKey = activeLine ? `${activeLine.id}-${activeIndex}` : 'intro';

  const renderActiveContent = () => {
    if (!activeLine) {
      return (
        <p className="lyric-active-line lyric-variant-blur-sharp" style={{ opacity: 0.85, fontSize: 'clamp(1.25rem, 5vw, 1.65rem)' }}>
          {hasStarted ? 'Sun rahi hain aap... ♪' : 'Taiyaar... ♪'}
        </p>
      );
    }

    const words = activeLine.words && activeLine.words.length > 0
      ? activeLine.words
      : activeLine.text.split(/\s+/).map((t) => ({ text: t, time: null }));

    if (variant === 'word-rise') {
      return (
        <p key={lineKey} className="lyric-active-line" data-variant={variant}>
          {words.map((w, idx) => (
            <React.Fragment key={`${lineKey}-w-${idx}`}>
              <span
                className="lyric-word-rise"
                style={{ animationDelay: `${idx * 75}ms` }}
              >
                {w.text}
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
              style={{ animationDelay: `${Math.min(idx * 24, 520)}ms` }}
            >
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </p>
      );
    }

    if (variant === 'karaoke-fill') {
      const litCount =
        activeWordIndex >= 0
          ? activeWordIndex + 1
          : Math.ceil(lineProgress * words.length);
      return (
        <p key={lineKey} className="lyric-active-line lyric-variant-karaoke-fill" data-variant={variant}>
          {words.map((w, idx) => (
            <React.Fragment key={`${lineKey}-k-${idx}`}>
              <span className={`lyric-karaoke-word ${idx < litCount ? 'is-lit' : ''}`}>
                {w.text}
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
            const isEmph = EMPHASIS_RE.test(w.text) || idx === words.length - 1;
            return (
              <React.Fragment key={`${lineKey}-p-${idx}`}>
                <span
                  style={{
                    color: isEmph ? '#FCE09B' : '#FFFDF7',
                    textDecoration: isEmph ? 'underline rgba(232, 185, 104, 0.45) 2px' : 'none',
                    textUnderlineOffset: '5px',
                  }}
                >
                  {w.text}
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
        padding: '12px 8px',
        minHeight: '210px',
      }}
    >
      {/* Hinglish Manga SFX Bubble */}
      {mood?.sfx && (
        <div
          key={mood.id}
          aria-hidden="true"
          className="sorry-font-manga"
          style={{
            position: 'absolute',
            top: '2px',
            right: '6px',
            background: '#FBF6EC',
            color: '#1C1A2E',
            border: '2px solid #E8B968',
            borderRadius: '14px',
            padding: '3px 11px',
            fontSize: '0.92rem',
            transform: 'rotate(5deg)',
            boxShadow: '3px 3px 0 rgba(232, 185, 104, 0.35)',
            zIndex: 4,
          }}
        >
          {mood.sfx}
        </div>
      )}

      {/* Placeholder notice badge (subtle, clear) */}
      {isPlaceholder && (
        <span
          style={{
            fontSize: '0.68rem',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: 'rgba(252, 224, 155, 0.78)',
            background: 'rgba(13, 16, 33, 0.45)',
            border: '1px solid rgba(232, 185, 104, 0.28)',
            padding: '2px 10px',
            borderRadius: '9999px',
            marginBottom: '10px',
          }}
        >
          Placeholder LRC · {variant}
        </span>
      )}

      {/* Previous lines drifting upward */}
      <div
        aria-hidden="true"
        style={{
          minHeight: '44px',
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
                color: 'rgba(251, 246, 236, 0.72)',
                opacity: isOlder ? 0.28 : 0.5,
                transform: `translateY(${isOlder ? -6 : -2}px)`,
                textAlign: 'center',
                transition: 'opacity 0.4s ease, transform 0.4s ease',
              }}
            >
              {line.text}
            </p>
          );
        })}
      </div>

      {/* Active Lyric Line */}
      <div style={{ width: '100%', maxWidth: '390px', minHeight: '74px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {renderActiveContent()}
      </div>

      {/* Next line peeking faintly below */}
      <div
        aria-hidden="true"
        style={{
          minHeight: '28px',
          marginTop: '12px',
          width: '100%',
        }}
      >
        {nextLine && (
          <p
            className="sorry-font-lyric"
            style={{
              fontStyle: 'italic',
              fontSize: '1.02rem',
              color: 'rgba(251, 246, 236, 0.45)',
              transform: 'translateY(4px)',
              textAlign: 'center',
              transition: 'opacity 0.4s ease',
            }}
          >
            {nextLine.text}
          </p>
        )}
      </div>
    </div>
  );
}
