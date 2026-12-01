import React, { useState } from 'react';

/**
 * Original Chibi Anime-Style Character + Origami Bird Sidekick
 * Built 100% with layered inline SVG and CSS mood classes.
 * Tapping triggers a cute blush, floating heart, and gentle haptic vibration.
 */
export default function ChibiCharacter({ moodId = 'sorry-bow' }) {
  const [tapHearts, setTapHearts] = useState([]);
  const [tapBlush, setTapBlush] = useState(false);

  const handleTap = () => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(25);
    }
    setTapBlush(true);
    const id = Date.now() + Math.random();
    setTapHearts((prev) => [...prev.slice(-4), id]);
    window.setTimeout(() => {
      setTapHearts((prev) => prev.filter((item) => item !== id));
    }, 950);
    window.setTimeout(() => {
      setTapBlush(false);
    }, 1100);
  };

  const isBow = moodId === 'sorry-bow';
  const isTeary = moodId === 'teary';
  const isNervous = moodId === 'nervous';
  const isBlush = moodId === 'blush' || tapBlush;
  const isDetermined = moodId === 'determined';
  const isRelieved = moodId === 'relieved-smile';
  const isHopeful = moodId === 'hopeful';

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '4px',
        margin: '0 auto',
        zIndex: 12,
      }}
    >
      {/* Floating heart pops on tap */}
      {tapHearts.map((id) => (
        <span
          key={id}
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '6px',
            left: '50%',
            fontSize: '1.15rem',
            color: '#F59BB1',
            pointerEvents: 'none',
            zIndex: 20,
            animation: 'popHeartFloat 0.95s ease-out forwards',
          }}
        >
          ♡
        </span>
      ))}

      {/* Main interactive character button (>= 44px touch target) */}
      <button
        type="button"
        onClick={handleTap}
        aria-label="Cute character companion, tap for a gentle reaction"
        className={`mood-${moodId}`}
        style={{
          position: 'relative',
          width: '132px',
          height: '132px',
          minWidth: '44px',
          minHeight: '44px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'transparent',
          borderRadius: '50%',
        }}
      >
        <svg
          viewBox="0 0 180 180"
          width="132"
          height="132"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ overflow: 'visible' }}
        >
          {/* Soft floor shadow */}
          <ellipse cx="90" cy="164" rx="34" ry="7" fill="rgba(7, 9, 20, 0.45)" />

          <g className="chibi-body-group">
            {/* Back hair silhouette */}
            <g className="chibi-hair-group">
              <path
                d="M46 72 C42 42, 64 26, 90 26 C116 26, 138 42, 134 72 C136 92, 128 104, 120 108 L60 108 C52 104, 44 92, 46 72 Z"
                fill="#222544"
                stroke="#121429"
                strokeWidth="2.5"
              />
            </g>

            {/* Cozy oversized sweater / hoodie body */}
            <path
              d="M64 112 C62 112, 54 134, 56 154 C56 158, 124 158, 124 154 C126 134, 118 112, 116 112 Z"
              fill="#E8B968"
              stroke="#19182B"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Hoodie collar & drawstring */}
            <path
              d="M74 114 Q90 124 106 114"
              stroke="#19182B"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="#FBF6EC"
            />
            <line x1="84" y1="120" x2="83" y2="134" stroke="#FBF6EC" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="96" y1="120" x2="97" y2="134" stroke="#FBF6EC" strokeWidth="2.2" strokeLinecap="round" />

            {/* Hands (clasped / apologetic when bowing, gentle wave otherwise) */}
            {isBow ? (
              <g>
                <circle cx="84" cy="136" r="7" fill="#FFE6D5" stroke="#19182B" strokeWidth="2.2" />
                <circle cx="96" cy="136" r="7" fill="#FFE6D5" stroke="#19182B" strokeWidth="2.2" />
              </g>
            ) : (
              <g>
                <circle cx="57" cy="135" r="7" fill="#FFE6D5" stroke="#19182B" strokeWidth="2.2" />
                <circle cx="123" cy={isHopeful || isRelieved ? '122' : '135'} r="7" fill="#FFE6D5" stroke="#19182B" strokeWidth="2.2" />
              </g>
            )}

            {/* Head */}
            <ellipse
              cx="90"
              cy="75"
              rx="38"
              ry="35"
              fill="#FFE6D5"
              stroke="#19182B"
              strokeWidth="2.5"
            />

            {/* Ears */}
            <ellipse cx="51" cy="79" rx="5.5" ry="7" fill="#FFE6D5" stroke="#19182B" strokeWidth="2.2" />
            <ellipse cx="129" cy="79" rx="5.5" ry="7" fill="#FFE6D5" stroke="#19182B" strokeWidth="2.2" />

            {/* Blush cheeks */}
            <ellipse
              cx="65"
              cy="86"
              rx={isBlush ? '9.5' : '7'}
              ry={isBlush ? '5' : '3.6'}
              fill="#F48AA4"
              opacity={isBlush ? '0.78' : '0.42'}
            />
            <ellipse
              cx="115"
              cy="86"
              rx={isBlush ? '9.5' : '7'}
              ry={isBlush ? '5' : '3.6'}
              fill="#F48AA4"
              opacity={isBlush ? '0.78' : '0.42'}
            />

            {/* Eyes layer swapped by mood */}
            <g className="chibi-eye-blink">
              {isRelieved || isBow ? (
                <>
                  {/* Soft closed arc eyes */}
                  <path
                    d={isBow ? 'M67 78 Q73 72 79 78' : 'M67 76 Q73 70 79 76'}
                    stroke="#19182B"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d={isBow ? 'M101 78 Q107 72 113 78' : 'M101 76 Q107 70 113 76'}
                    stroke="#19182B"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    fill="none"
                  />
                </>
              ) : (
                <>
                  {/* Expressive big anime eyes */}
                  <ellipse cx="73" cy="76" rx="6.5" ry="7.8" fill="#1D203C" />
                  <ellipse cx="107" cy="76" rx="6.5" ry="7.8" fill="#1D203C" />
                  {/* Eye sparkles */}
                  <circle cx="71" cy="73" r="2.3" fill="#FFFDF7" />
                  <circle cx="105" cy="73" r="2.3" fill="#FFFDF7" />
                  <circle cx="75.5" cy="79" r="1.1" fill="#FCE09B" />
                  <circle cx="109.5" cy="79" r="1.1" fill="#FCE09B" />
                </>
              )}
            </g>

            {/* Teary shimmer */}
            {isTeary && (
              <g>
                <ellipse cx="70" cy="84" rx="2.6" ry="3.8" fill="#9BD0F5" opacity="0.9" />
                <ellipse cx="110" cy="84" rx="2.6" ry="3.8" fill="#9BD0F5" opacity="0.9" />
              </g>
            )}

            {/* Eyebrows */}
            {isDetermined ? (
              <>
                <path d="M66 64 L80 67" stroke="#19182B" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M114 64 L100 67" stroke="#19182B" strokeWidth="2.4" strokeLinecap="round" />
              </>
            ) : (
              <>
                <path d="M66 66 Q73 63 80 65" stroke="#19182B" strokeWidth="2.2" strokeLinecap="round" fill="none" />
                <path d="M100 65 Q107 63 114 66" stroke="#19182B" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              </>
            )}

            {/* Mouth */}
            {isNervous || isTeary ? (
              <path d="M84 93 Q90 90 96 93" stroke="#19182B" strokeWidth="2.3" strokeLinecap="round" fill="none" />
            ) : isBow ? (
              <ellipse cx="90" cy="93" rx="3.2" ry="2.4" fill="#E38B92" stroke="#19182B" strokeWidth="1.8" />
            ) : (
              <path d="M83 91 Q90 97 97 91" stroke="#19182B" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            )}

            {/* Nervous sweat drop */}
            {isNervous && (
              <path
                d="M124 58 C127 64, 128 68, 124 71 C120 71, 120 64, 124 58 Z"
                fill="#9EC5E8"
                stroke="#19182B"
                strokeWidth="1.6"
              />
            )}

            {/* Front hair bangs */}
            <g className="chibi-hair-group">
              <path
                d="M50 68 C52 44, 70 30, 90 30 C110 30, 128 44, 130 68 C122 57, 114 55, 108 64 C103 54, 96 52, 90 64 C84 52, 77 54, 72 64 C66 55, 58 57, 50 68 Z"
                fill="#2B2F56"
                stroke="#121429"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* Little hair shine + golden star clip */}
              <path d="M68 44 Q82 39 95 43" stroke="#535A94" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.65" />
              <circle cx="114" cy="48" r="3.5" fill="#FCE09B" stroke="#19182B" strokeWidth="1.4" />
            </g>
          </g>
        </svg>
      </button>

      {/* Tiny Origami Bird Sidekick */}
      <div
        className="sidekick-wrap"
        aria-hidden="true"
        style={{
          position: 'relative',
          width: '42px',
          height: '42px',
          marginLeft: '-10px',
          marginTop: '-34px',
          pointerEvents: 'none',
        }}
      >
        <svg viewBox="0 0 48 48" width="42" height="42" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="24" cy="24" r="16" fill="rgba(252, 224, 155, 0.14)" />
          <g className="sidekick-wing">
            <polygon points="10,24 25,13 28,26" fill="#FBF6EC" stroke="#E8B968" strokeWidth="1.6" strokeLinejoin="round" />
          </g>
          <polygon points="12,26 30,22 38,19 32,28 19,32" fill="#FFFDF7" stroke="#E8B968" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="34,20 40,21 34,23" fill="#E8B968" />
          <circle cx="31" cy="22.5" r="1.1" fill="#1D203C" />
        </svg>
      </div>
    </div>
  );
}
