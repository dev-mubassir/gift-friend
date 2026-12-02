import React from 'react';
import { RotateCcw, ArrowLeft } from 'lucide-react';
import { SORRY_COPY } from '../copy';

/**
 * 7 Letter Chapters revealed via ONE shared IntersectionObserver (in SorryPage)
 * + progressive-enhancement CSS animation-timeline: view().
 * Each chapter uses contain: layout paint and zero backdrop-filter.
 */
const SorryLetter = React.memo(function SorryLetter({
  revealedIds,
  registerChapterRef,
  registerClosingRef,
  onReplay,
  onBack,
  theme = 'teal-lanterns',
}) {
  const isDusk = theme === 'golden-dusk';

  return (
    <div
      id="sorry-letter-section"
      aria-label="Letter chapters"
      style={{
        padding: '12px 16px calc(108px + env(safe-area-inset-bottom, 0px)) 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '22px',
      }}
    >
      {SORRY_COPY.chapters.map((chapter, idx) => {
        const isVisible = revealedIds.has(String(chapter.id));
        const revealClass = `reveal-${chapter.reveal || 'wipe-diagonal'}`;
        return (
          <article
            key={chapter.id}
            ref={(el) => registerChapterRef(chapter.id, el)}
            data-chapter-id={chapter.id}
            data-chapter-mood={chapter.mood}
            className={`sorry-chapter-card ${revealClass} ${isVisible ? 'is-visible' : ''}`}
            style={{
              background: idx % 2 === 1 ? '#FFFDF7' : 'var(--cream)',
            }}
          >
            {/* Subtle manga corner hatch */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: '58px',
                height: '58px',
                opacity: 0.13,
                background: 'repeating-linear-gradient(-45deg, #0E2B2B 0 2px, transparent 2px 7px)',
                clipPath: 'polygon(100% 0, 0 0, 100% 100%)',
                pointerEvents: 'none',
              }}
            />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span
                className="sorry-font-hand"
                style={{
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  color: '#34584E',
                  letterSpacing: '0.02em',
                }}
              >
                {chapter.tag}
              </span>

              {chapter.sfx && (
                <span
                  className="sorry-font-manga"
                  style={{
                    fontSize: '0.86rem',
                    background: 'var(--gold)',
                    color: '#0E2B2B',
                    padding: '2px 10px',
                    borderRadius: '9999px',
                    border: '1.5px solid #0E2B2B',
                    transform: 'rotate(-3deg)',
                  }}
                >
                  {chapter.sfx}
                </span>
              )}
            </div>

            <p
              className="sorry-font-lyric"
              style={{
                fontStyle: 'italic',
                fontWeight: 600,
                fontSize: 'clamp(1.26rem, 4.7vw, 1.48rem)',
                lineHeight: 1.42,
                color: '#122828',
              }}
            >
              {chapter.text}
            </p>
          </article>
        );
      })}

      {/* Closing Card (no backdrop-filter for smooth 4x CPU scroll) */}
      <div
        ref={registerClosingRef}
        data-chapter-id="closing"
        data-chapter-mood="laughing"
        style={{
          contain: 'layout paint',
          scrollSnapAlign: 'start',
          background: isDusk ? '#27223B' : '#103232',
          border: '1.5px solid rgba(232, 182, 92, 0.5)',
          borderRadius: '22px',
          padding: '26px 20px',
          textAlign: 'center',
          boxShadow: '0 14px 28px rgba(4, 15, 15, 0.45)',
        }}
      >
        <p
          className="sorry-font-lyric"
          style={{
            fontStyle: 'italic',
            fontSize: 'clamp(1.18rem, 4.4vw, 1.38rem)',
            lineHeight: 1.5,
            color: 'var(--cream)',
            marginBottom: '12px',
          }}
        >
          {SORRY_COPY.closingLine}
        </p>
        <p className="sorry-font-hand" style={{ fontSize: '1.32rem', color: 'var(--gold)', marginBottom: '22px' }}>
          {SORRY_COPY.signOff}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={onReplay}
            style={{
              minHeight: '46px',
              minWidth: '140px',
              padding: '10px 20px',
              borderRadius: '9999px',
              background: 'linear-gradient(135deg, #E8B65C, #D0923E)',
              color: '#0E2B2B',
              fontWeight: 700,
              fontSize: '0.94rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <RotateCcw size={16} />
            <span>{SORRY_COPY.replayButton}</span>
          </button>

          <button
            type="button"
            onClick={onBack}
            style={{
              minHeight: '46px',
              minWidth: '124px',
              padding: '10px 18px',
              borderRadius: '9999px',
              background: 'rgba(251, 245, 230, 0.12)',
              border: '1px solid rgba(251, 245, 230, 0.32)',
              color: 'var(--cream)',
              fontWeight: 500,
              fontSize: '0.9rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            <ArrowLeft size={15} />
            <span>{SORRY_COPY.backButton}</span>
          </button>
        </div>
      </div>
    </div>
  );
});

export default SorryLetter;
