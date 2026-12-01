import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, ArrowLeft, Heart } from 'lucide-react';
import { SORRY_COPY } from '../copy';

function LetterCard({ card, index }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisible(true);
        }
      },
      { threshold: 0.22 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const revealClass = `reveal-${card.reveal || 'wipe-diagonal'}`;
  const isAlternate = index % 2 === 1;

  return (
    <article
      ref={ref}
      className={`sorry-letter-card ${revealClass} ${visible ? 'is-visible' : ''}`}
      style={{
        scrollSnapAlign: 'center',
        width: '100%',
        maxWidth: '390px',
        margin: '0 auto',
        background: isAlternate ? 'rgba(255, 251, 242, 0.96)' : 'rgba(251, 246, 236, 0.96)',
      }}
    >
      {/* Subtle manga corner lines */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '64px',
          height: '64px',
          opacity: 0.14,
          background: 'repeating-linear-gradient(-45deg, #1C1A2E 0 2px, transparent 2px 7px)',
          clipPath: 'polygon(100% 0, 0 0, 100% 100%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <span
          className="sorry-font-hand"
          style={{
            fontSize: '0.84rem',
            fontWeight: 700,
            color: '#6C3F31',
            letterSpacing: '0.03em',
          }}
        >
          {card.panelTag}
        </span>

        {card.sfx && (
          <span
            className="sorry-font-manga"
            style={{
              fontSize: '0.88rem',
              background: '#FCE09B',
              color: '#1C1A2E',
              padding: '2px 10px',
              borderRadius: '9999px',
              border: '1.5px solid #1C1A2E',
              transform: 'rotate(-3deg)',
            }}
          >
            {card.sfx}
          </span>
        )}
      </div>

      <p
        className="sorry-font-lyric"
        style={{
          fontStyle: 'italic',
          fontWeight: 600,
          fontSize: 'clamp(1.28rem, 4.8vw, 1.52rem)',
          lineHeight: 1.42,
          color: '#1D1B2A',
        }}
      >
        {card.text}
      </p>
    </article>
  );
}

/**
 * Scroll-Snap Letter Section
 * Each Hinglish/Urdu message is a manga-panel / paper card revealed via IntersectionObserver.
 * Ends with a quiet closing line, "- Aapka dost" sign-off, and soft Replay button.
 */
export default function SorryLetter({ onReplay, onBack, onReachClosing }) {
  const closingRef = useRef(null);
  const hasTriggeredFadeRef = useRef(false);

  useEffect(() => {
    const el = closingRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasTriggeredFadeRef.current) {
          hasTriggeredFadeRef.current = true;
          onReachClosing?.();
        }
      },
      { threshold: 0.45 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [onReachClosing]);

  return (
    <section
      id="sorry-letter-section"
      aria-label="Heartfelt letter cards"
      style={{
        position: 'relative',
        zIndex: 10,
        padding: '32px 16px calc(110px + env(safe-area-inset-bottom, 0px)) 16px',
        maxWidth: '460px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '22px',
      }}
    >
      {/* Section Header */}
      <div style={{ textAlign: 'center', marginBottom: '6px', scrollSnapAlign: 'start' }}>
        <span
          className="sorry-font-hand"
          style={{
            display: 'inline-block',
            fontSize: '1.05rem',
            color: '#FCE09B',
            background: 'rgba(13, 16, 33, 0.5)',
            border: '1px solid rgba(232, 185, 104, 0.35)',
            padding: '5px 16px',
            borderRadius: '9999px',
          }}
        >
          Chhota Sa Khat · {SORRY_COPY.headerBadge}
        </span>
      </div>

      {SORRY_COPY.cards.map((card, idx) => (
        <LetterCard key={card.id} card={card} index={idx} />
      ))}

      {/* Quiet Closing & Replay */}
      <div
        ref={closingRef}
        style={{
          scrollSnapAlign: 'center',
          background: 'rgba(13, 16, 33, 0.62)',
          backdropFilter: 'blur(8px)',
          border: '1.5px solid rgba(232, 185, 104, 0.42)',
          borderRadius: '22px',
          padding: '28px 22px',
          textAlign: 'center',
          maxWidth: '390px',
          width: '100%',
          margin: '8px auto 0 auto',
        }}
      >
        <Heart size={22} color="#E8B968" style={{ margin: '0 auto 12px auto' }} />
        <p
          className="sorry-font-lyric"
          style={{
            fontStyle: 'italic',
            fontSize: 'clamp(1.2rem, 4.5vw, 1.42rem)',
            lineHeight: 1.5,
            color: '#FBF6EC',
            marginBottom: '12px',
          }}
        >
          {SORRY_COPY.closingLine}
        </p>
        <p
          className="sorry-font-hand"
          style={{
            fontSize: '1.35rem',
            color: '#FCE09B',
            marginBottom: '24px',
          }}
        >
          {SORRY_COPY.signOff}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={onReplay}
            style={{
              minHeight: '46px',
              minWidth: '140px',
              padding: '10px 22px',
              borderRadius: '9999px',
              background: 'linear-gradient(135deg, #E8B968, #D19444)',
              color: '#141528',
              fontWeight: 700,
              fontSize: '0.95rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 8px 20px rgba(232, 185, 104, 0.28)',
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
              background: 'rgba(251, 246, 236, 0.1)',
              border: '1px solid rgba(251, 246, 236, 0.28)',
              color: '#FBF6EC',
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
    </section>
  );
}
