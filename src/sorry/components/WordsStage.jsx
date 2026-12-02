import React, { useEffect, useMemo, useRef } from 'react';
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
 * Synced Words Stage with Slow GPU-Friendly Read-Along Gold Highlight + Reading Dot.
 * - Base layer: 45% dim ghost cream (rgba(251, 245, 230, 0.45)).
 * - Gold overlay layer: revealed word-by-word with soft letter-by-letter feel via clip-path.
 * - Glowing reading dot glides along the baseline under the active word (transform only).
 * - Entrance variants control HOW a line appears; finished prevLines stay lit in gold.
 */
export default React.memo(function WordsStage({
  prevLines = [],
  activeLine,
  nextLine,
  activeIndex = 0,
  moodInfo,
  subscribeFrame,
  onDotXChange,
  isVisible = true,
}) {
  const variant = useMemo(() => pickTransitionVariant(activeIndex), [activeIndex]);
  const lineKey = activeLine ? `${activeLine.id}-${activeIndex}` : 'intro';

  const lineWrapRef = useRef(null);
  const goldWordRefs = useRef([]);
  const wordBoxRefs = useRef([]);
  const dotRef = useRef(null);
  const layoutCacheRef = useRef({ lineKey: '', boxes: [], wrapWidth: 320 });
  const prevFillRef = useRef([]);
  const lastUpdateNowRef = useRef(0);

  // Measure word boxes once per line / resize (never inside rAF)
  useEffect(() => {
    const wordCount = activeLine?.words?.length || 0;
    goldWordRefs.current.length = wordCount;
    wordBoxRefs.current.length = wordCount;
    prevFillRef.current = new Array(wordCount).fill(-1);

    const measure = () => {
      const wrap = lineWrapRef.current;
      if (!wrap) return;
      const wrapRect = wrap.getBoundingClientRect();
      const boxes = wordBoxRefs.current.map((el) => {
        if (!el) return { x: 0, y: 0, w: 0, h: 0 };
        const r = el.getBoundingClientRect();
        return {
          x: r.left - wrapRect.left,
          y: r.bottom - wrapRect.top + 3,
          w: r.width,
          h: r.height,
        };
      });
      layoutCacheRef.current = {
        lineKey,
        boxes,
        wrapWidth: Math.max(1, wrapRect.width),
      };
    };

    const raf = window.requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, [lineKey, activeLine]);

  // Subscribe to read-along progress directly without React re-renders
  useEffect(() => {
    if (!subscribeFrame || !activeLine || !isVisible) return undefined;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    return subscribeFrame((frame) => {
      if (frame.activeLine?.id !== activeLine.id) return;
      const now = performance.now();
      if (now - lastUpdateNowRef.current < 28 && frame.highlightProgress < 0.99 && frame.highlightProgress > 0.01) {
        return;
      }
      lastUpdateNowRef.current = now;

      const p = frame.highlightProgress;
      const ranges = activeLine.wordRanges || [];
      const boxes = layoutCacheRef.current.boxes;
      const wrapW = layoutCacheRef.current.wrapWidth;

      let dotX = 0;
      let dotY = 0;
      let hasDot = false;

      for (let i = 0; i < ranges.length; i += 1) {
        const range = ranges[i];
        const span = Math.max(0.001, range.end - range.start);
        let wordFill = Math.min(1, Math.max(0, (p - range.start) / span));

        if (reducedMotion) {
          wordFill = wordFill >= 0.4 ? 1 : 0;
        }

        // Only mutate DOM clipPath when this word's fill meaningfully changed
        const quantized = Math.round(wordFill * 100);
        if (prevFillRef.current[i] !== quantized) {
          prevFillRef.current[i] = quantized;
          const goldEl = goldWordRefs.current[i];
          if (goldEl) {
            goldEl.style.clipPath = `inset(0 ${100 - quantized}% 0 0)`;
          }
        }

        const box = boxes[i];
        if (box && box.w > 0 && p >= range.start && (p <= range.end || i === ranges.length - 1)) {
          dotX = box.x + box.w * wordFill;
          dotY = box.y;
          hasDot = true;
        }
      }

      if (!hasDot && boxes.length > 0) {
        const last = boxes[boxes.length - 1];
        dotX = last.x + last.w;
        dotY = last.y;
        hasDot = true;
      }

      if (dotRef.current && hasDot) {
        dotRef.current.style.transform = `translate3d(${dotX.toFixed(1)}px, ${dotY.toFixed(1)}px, 0)`;
        dotRef.current.style.opacity = p > 0.005 ? '1' : '0';
      }

      if (onDotXChange && hasDot) {
        const normX = Math.max(-1, Math.min(1, (dotX / wrapW) * 2 - 1));
        onDotXChange(normX);
      }
    });
  }, [subscribeFrame, activeLine, onDotXChange, isVisible]);

  const words = activeLine?.words || [];

  const renderWord = (word, idx, isEmph = false) => (
    <React.Fragment key={`${lineKey}-rw-${idx}`}>
      <span
        ref={(el) => {
          wordBoxRefs.current[idx] = el;
        }}
        className={`read-word ${variant === 'word-rise' ? 'lyric-word-rise' : ''}`}
        style={
          variant === 'word-rise'
            ? { animationDelay: `${idx * 55}ms` }
            : undefined
        }
      >
        <span className="read-word-ghost">{word}</span>
        <span
          ref={(el) => {
            goldWordRefs.current[idx] = el;
          }}
          aria-hidden="true"
          className={`read-word-gold ${isEmph ? 'is-emph' : ''}`}
        >
          {word}
        </span>
      </span>
      {idx < words.length - 1 ? ' ' : ''}
    </React.Fragment>
  );

  const renderActiveContent = () => {
    if (!activeLine) return null;

    if (variant === 'letter-stagger') {
      // Render word-by-word read-along wrappers with soft staggered letter feel on entry
      let charCounter = 0;
      return (
        <p key={lineKey} className="lyric-active-line" data-variant={variant}>
          {words.map((word, wIdx) => {
            const graphemes = splitGraphemes(word);
            return (
              <React.Fragment key={`${lineKey}-ls-${wIdx}`}>
                <span
                  ref={(el) => {
                    wordBoxRefs.current[wIdx] = el;
                  }}
                  className="read-word"
                >
                  <span className="read-word-ghost">
                    {graphemes.map((ch, gIdx) => {
                      const d = Math.min((charCounter++) * 18, 420);
                      return (
                        <span key={gIdx} className="lyric-letter-stagger" style={{ animationDelay: `${d}ms` }}>
                          {ch}
                        </span>
                      );
                    })}
                  </span>
                  <span
                    ref={(el) => {
                      goldWordRefs.current[wIdx] = el;
                    }}
                    aria-hidden="true"
                    className="read-word-gold"
                  >
                    {word}
                  </span>
                </span>
                {wIdx < words.length - 1 ? ' ' : ''}
              </React.Fragment>
            );
          })}
        </p>
      );
    }

    if (variant === 'scale-pop') {
      return (
        <p key={lineKey} className="lyric-active-line lyric-variant-scale-pop" data-variant={variant}>
          {words.map((w, idx) => renderWord(w, idx, EMPHASIS_RE.test(w) || idx === words.length - 1))}
        </p>
      );
    }

    const entranceClass = variant === 'word-rise' ? '' : `lyric-variant-${variant}`;
    return (
      <p key={lineKey} className={`lyric-active-line ${entranceClass}`} data-variant={variant}>
        {words.map((w, idx) => renderWord(w, idx, false))}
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
        padding: '8px 6px',
        minHeight: '190px',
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
            fontSize: '0.88rem',
            transform: 'rotate(5deg)',
            boxShadow: '3px 3px 0 rgba(232, 182, 92, 0.35)',
            zIndex: 4,
          }}
        >
          {moodInfo.sfx}
        </div>
      )}

      {/* Older lines stay lit in gold while drifting upward & fading */}
      <div
        aria-hidden="true"
        style={{
          minHeight: '44px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          gap: '4px',
          marginBottom: '10px',
          width: '100%',
        }}
      >
        {prevLines.map((line, i) => {
          const isOlder = prevLines.length === 2 && i === 0;
          return (
            <p
              key={line.id}
              className="sorry-font-lyric sorry-prev-line-lit"
              style={{
                fontStyle: 'italic',
                fontSize: isOlder ? '0.9rem' : '1.04rem',
                color: 'var(--gold)',
                opacity: isOlder ? 0.32 : 0.62,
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

      {/* Active Words Line + Baseline Traveling Reading Dot */}
      <div
        ref={lineWrapRef}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '390px',
          minHeight: '72px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {renderActiveContent()}
        <span ref={dotRef} className="reading-dot" aria-hidden="true" />
      </div>

      {/* Next line peeking faintly below */}
      <div aria-hidden="true" style={{ minHeight: '26px', marginTop: '12px', width: '100%' }}>
        {nextLine && (
          <p
            className="sorry-font-lyric"
            style={{
              fontStyle: 'italic',
              fontSize: '0.98rem',
              color: 'var(--cream)',
              opacity: 0.42,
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
});
