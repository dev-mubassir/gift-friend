import React, { useState } from 'react';

/**
 * Original Chibi Anime-Style Boy in Casual Hoodie + Origami Bird Sidekick with Dumbbell Charm.
 * Expressions: nervous, sorry-bow, teary, hopeful, blush, determined, relieved-smile, laughing.
 * Animates expression changes with squash-and-stretch.
 * Tapping triggers blush, small friendly heart, and gentle haptic vibration.
 */
export default React.memo(function ChibiCharacter({ moodId = 'nervous', compact = false }) {
  const [tapHearts, setTapHearts] = useState([]);
  const [tapBlush, setTapBlush] = useState(false);

  // Alternate squash class purely via className parity (never unmount/remount SVG DOM subtree)
  const moodOrder = ['nervous', 'sorry-bow', 'teary', 'hopeful', 'blush', 'determined', 'relieved-smile', 'laughing'];
  const squashParity = moodOrder.indexOf(moodId) % 2 === 0 ? 'chibi-squash-a' : 'chibi-squash-b';

  const handleTap = () => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(25);
    }
    setTapBlush(true);
    const id = Date.now() + Math.random();
    setTapHearts((prev) => [...prev.slice(-3), id]);
    window.setTimeout(() => {
      setTapHearts((prev) => prev.filter((item) => item !== id));
    }, 900);
    window.setTimeout(() => {
      setTapBlush(false);
    }, 1050);
  };

  const isBow = moodId === 'sorry-bow';
  const isTeary = moodId === 'teary';
  const isNervous = moodId === 'nervous';
  const isBlush = moodId === 'blush' || tapBlush;
  const isDetermined = moodId === 'determined';
  const isRelieved = moodId === 'relieved-smile';
  const isLaughing = moodId === 'laughing';
  const isHopeful = moodId === 'hopeful';

  const size = compact ? 66 : 128;

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: compact ? '0px' : '4px',
        zIndex: 14,
      }}
    >
      {/* Floating friendly heart pops on tap */}
      {tapHearts.map((id) => (
        <span
          key={id}
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '2px',
            left: '50%',
            fontSize: compact ? '0.95rem' : '1.15rem',
            color: '#F2C6CF',
            pointerEvents: 'none',
            zIndex: 20,
            animation: 'popHeartFloat 0.9s ease-out forwards',
          }}
        >
          ♡
        </span>
      ))}

      {/* Main interactive character button (>= 44px touch target even in compact mode) */}
      <button
        type="button"
        onClick={handleTap}
        aria-label={`Chibi boy character, mood ${moodId}, tap for reaction`}
        className={`mood-${moodId}`}
        style={{
          position: 'relative',
          width: `${size}px`,
          height: `${size}px`,
          minWidth: '48px',
          minHeight: '48px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'transparent',
          borderRadius: '50%',
        }}
      >
        <svg
          viewBox="0 0 180 180"
          width={size}
          height={size}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ overflow: 'visible' }}
        >
          {/* Soft ground shadow */}
          <ellipse cx="90" cy="166" rx="33" ry="6.5" fill="rgba(4, 15, 15, 0.45)" />

          {/* Squash-and-stretch wrapper toggled cleanly via class parity (no SVG DOM remount) */}
          <g className={squashParity}>
            <g className="chibi-body-group">
              {/* Hoodie hood behind neck */}
              <path
                d="M58 106 C50 112, 52 128, 66 130 L114 130 C128 128, 130 112, 122 106 Z"
                fill="#7D9674"
                stroke="#0F2020"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />

              {/* Casual sage hoodie torso */}
              <path
                d="M64 112 C56 122, 54 142, 57 158 C57 161, 123 161, 123 158 C126 142, 124 122, 116 112 Z"
                fill="#A9BFA0"
                stroke="#0F2020"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              {/* Front kangaroo pocket */}
              <path
                d="M72 138 L108 138 L112 155 L68 155 Z"
                fill="#92AA89"
                stroke="#0F2020"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              {/* Cream hoodie collar & drawstrings */}
              <path
                d="M74 114 Q90 123 106 114"
                stroke="#0F2020"
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="#FBF5E6"
              />
              <line x1="84" y1="120" x2="83" y2="134" stroke="#FBF5E6" strokeWidth="2.2" strokeLinecap="round" />
              <line x1="96" y1="120" x2="97" y2="134" stroke="#FBF5E6" strokeWidth="2.2" strokeLinecap="round" />

              {/* Hands by pose */}
              {isBow ? (
                <g>
                  <circle cx="83" cy="138" r="7" fill="#FFE6D5" stroke="#0F2020" strokeWidth="2.2" />
                  <circle cx="97" cy="138" r="7" fill="#FFE6D5" stroke="#0F2020" strokeWidth="2.2" />
                </g>
              ) : isLaughing || isHopeful ? (
                <g>
                  <circle cx="54" cy="126" r="7" fill="#FFE6D5" stroke="#0F2020" strokeWidth="2.2" />
                  <circle cx="126" cy="122" r="7" fill="#FFE6D5" stroke="#0F2020" strokeWidth="2.2" />
                </g>
              ) : (
                <g>
                  <circle cx="57" cy="142" r="7" fill="#FFE6D5" stroke="#0F2020" strokeWidth="2.2" />
                  <circle cx="123" cy="142" r="7" fill="#FFE6D5" stroke="#0F2020" strokeWidth="2.2" />
                </g>
              )}

              {/* Short tousled boyish back hair */}
              <g className="chibi-hair-group">
                <path
                  d="M48 74 C44 44, 65 27, 90 27 C115 27, 136 44, 132 74 C132 88, 128 96, 122 100 L58 100 C52 96, 48 88, 48 74 Z"
                  fill="#243038"
                  stroke="#0F2020"
                  strokeWidth="2.4"
                />
              </g>

              {/* Head */}
              <ellipse
                cx="90"
                cy="76"
                rx="37"
                ry="34"
                fill="#FFE6D5"
                stroke="#0F2020"
                strokeWidth="2.5"
              />

              {/* Ears */}
              <ellipse cx="52" cy="80" rx="5.2" ry="6.8" fill="#FFE6D5" stroke="#0F2020" strokeWidth="2.2" />
              <ellipse cx="128" cy="80" rx="5.2" ry="6.8" fill="#FFE6D5" stroke="#0F2020" strokeWidth="2.2" />

              {/* Blush cheeks */}
              <ellipse
                cx="65"
                cy="86"
                rx={isBlush || isLaughing ? '9' : '6.8'}
                ry={isBlush || isLaughing ? '4.6' : '3.4'}
                fill="#F2C6CF"
                opacity={isBlush ? '0.92' : '0.45'}
              />
              <ellipse
                cx="115"
                cy="86"
                rx={isBlush || isLaughing ? '9' : '6.8'}
                ry={isBlush || isLaughing ? '4.6' : '3.4'}
                fill="#F2C6CF"
                opacity={isBlush ? '0.92' : '0.45'}
              />

              {/* Eyes layer swapped across 8 expressions */}
              <g className="chibi-eye-blink">
                {isLaughing ? (
                  <>
                    <path d="M66 77 Q73 68 80 77" stroke="#0F2020" strokeWidth="3" strokeLinecap="round" fill="none" />
                    <path d="M100 77 Q107 68 114 77" stroke="#0F2020" strokeWidth="3" strokeLinecap="round" fill="none" />
                  </>
                ) : isRelieved || isBow ? (
                  <>
                    <path
                      d={isBow ? 'M67 79 Q73 73 79 79' : 'M67 76 Q73 70 79 76'}
                      stroke="#0F2020"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d={isBow ? 'M101 79 Q107 73 113 79' : 'M101 76 Q107 70 113 76'}
                      stroke="#0F2020"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </>
                ) : (
                  <>
                    <ellipse cx="73" cy="76" rx="6.2" ry="7.6" fill="#18262B" />
                    <ellipse cx="107" cy="76" rx="6.2" ry="7.6" fill="#18262B" />
                    <circle cx="71" cy="73" r="2.2" fill="#FBF5E6" />
                    <circle cx="105" cy="73" r="2.2" fill="#FBF5E6" />
                    <circle cx="75.5" cy="79" r="1.1" fill="#E8B65C" />
                    <circle cx="109.5" cy="79" r="1.1" fill="#E8B65C" />
                  </>
                )}
              </g>

              {/* Teary shimmer */}
              {isTeary && (
                <g>
                  <ellipse cx="69" cy="84" rx="2.5" ry="3.8" fill="#B9A7D6" opacity="0.92" />
                  <ellipse cx="111" cy="84" rx="2.5" ry="3.8" fill="#B9A7D6" opacity="0.92" />
                </g>
              )}

              {/* Eyebrows */}
              {isDetermined ? (
                <>
                  <path d="M66 64 L80 67" stroke="#0F2020" strokeWidth="2.4" strokeLinecap="round" />
                  <path d="M114 64 L100 67" stroke="#0F2020" strokeWidth="2.4" strokeLinecap="round" />
                </>
              ) : isNervous || isTeary ? (
                <>
                  <path d="M66 67 Q73 64 80 63" stroke="#0F2020" strokeWidth="2.2" strokeLinecap="round" fill="none" />
                  <path d="M100 63 Q107 64 114 67" stroke="#0F2020" strokeWidth="2.2" strokeLinecap="round" fill="none" />
                </>
              ) : (
                <>
                  <path d="M66 66 Q73 63 80 65" stroke="#0F2020" strokeWidth="2.2" strokeLinecap="round" fill="none" />
                  <path d="M100 65 Q107 63 114 66" stroke="#0F2020" strokeWidth="2.2" strokeLinecap="round" fill="none" />
                </>
              )}

              {/* Mouth */}
              {isLaughing ? (
                <path
                  d="M81 90 Q90 101 99 90 Z"
                  fill="#E88B98"
                  stroke="#0F2020"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
              ) : isNervous || isTeary ? (
                <path d="M84 93 Q90 90 96 93" stroke="#0F2020" strokeWidth="2.3" strokeLinecap="round" fill="none" />
              ) : isBow ? (
                <ellipse cx="90" cy="93" rx="3" ry="2.2" fill="#E38B92" stroke="#0F2020" strokeWidth="1.8" />
              ) : (
                <path d="M83 91 Q90 97 97 91" stroke="#0F2020" strokeWidth="2.4" strokeLinecap="round" fill="none" />
              )}

              {/* Nervous sweat drop */}
              {isNervous && (
                <path
                  d="M124 58 C127 64, 128 68, 124 71 C120 71, 120 64, 124 58 Z"
                  fill="#B9A7D6"
                  stroke="#0F2020"
                  strokeWidth="1.6"
                />
              )}

              {/* Front tousled boyish bangs */}
              <g className="chibi-hair-group">
                <path
                  d="M50 67 C53 42, 70 29, 90 29 C110 29, 127 42, 130 67 C123 56, 117 55, 112 65 C106 53, 98 51, 93 64 C88 50, 79 52, 75 64 C69 54, 60 55, 50 67 Z"
                  fill="#2D3C46"
                  stroke="#0F2020"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                {/* Cute ahoge / cowlick */}
                <path d="M88 30 Q95 16 105 24 Q96 27 92 31" fill="#2D3C46" stroke="#0F2020" strokeWidth="2" strokeLinejoin="round" />
                <path d="M68 45 Q83 40 96 44" stroke="#536E7A" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.65" />
              </g>
            </g>
          </g>
        </svg>
      </button>

      {/* Tiny Origami Paper Bird Sidekick with Sporty Dumbbell Charm */}
      {!compact && (
        <div
          className="sidekick-wrap"
          aria-hidden="true"
          style={{
            position: 'relative',
            width: '48px',
            height: '58px',
            marginLeft: '-8px',
            marginTop: '-26px',
            pointerEvents: 'none',
          }}
        >
          <svg viewBox="0 0 54 64" width="48" height="58" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="27" cy="24" r="16" fill="rgba(232, 182, 92, 0.14)" />
            <g className="sidekick-wing">
              <polygon points="10,24 26,12 29,26" fill="#FBF5E6" stroke="#E8B65C" strokeWidth="1.6" strokeLinejoin="round" />
            </g>
            <polygon points="12,26 31,22 39,19 33,28 20,32" fill="#FBF5E6" stroke="#E8B65C" strokeWidth="1.6" strokeLinejoin="round" />
            <polygon points="35,20 42,21 35,23" fill="#E8B65C" />
            <circle cx="32" cy="22.5" r="1.2" fill="#0F2020" />
            {/* Hanging thread + Sporty Dumbbell Charm */}
            <line x1="26" y1="30" x2="26" y2="43" stroke="#E8B65C" strokeWidth="1.2" strokeDasharray="2 1.5" />
            <g transform="translate(15, 43)">
              <rect x="0" y="1" width="3.5" height="9" rx="1.2" fill="#A9BFA0" stroke="#0F2020" strokeWidth="1" />
              <rect x="4" y="2.5" width="2.5" height="6" rx="1" fill="#E8B65C" stroke="#0F2020" strokeWidth="1" />
              <rect x="6.5" y="4.5" width="9" height="2" rx="1" fill="#FBF5E6" stroke="#0F2020" strokeWidth="0.9" />
              <rect x="15.5" y="2.5" width="2.5" height="6" rx="1" fill="#E8B65C" stroke="#0F2020" strokeWidth="1" />
              <rect x="18.5" y="1" width="3.5" height="9" rx="1.2" fill="#A9BFA0" stroke="#0F2020" strokeWidth="1" />
            </g>
          </svg>
        </div>
      )}
    </div>
  );
});
