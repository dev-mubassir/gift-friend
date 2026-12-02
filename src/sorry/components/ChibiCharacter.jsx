import React, { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';

const ENTRANCE_STYLES = [
  'slide-left',
  'slide-right',
  'peek-side',
  'peek-bottom',
  'hop-bounce',
];

const MOOD_TO_DEFAULT_GESTURE = {
  nervous: 'nervous',
  'sorry-bow': 'sorry',
  teary: 'teary',
  hopeful: 'hopeful',
  blush: 'shy',
  determined: 'determined',
  'relieved-smile': 'relieved',
  laughing: 'laughing',
};

function resolveGesture(moodId, explicitGesture) {
  if (explicitGesture) return explicitGesture;
  return MOOD_TO_DEFAULT_GESTURE[moodId] || 'sincere';
}

const GESTURE_TRANSFORMS = {
  nervous: {
    lUpper: 'rotate(-20deg)',
    lFore: 'rotate(-46deg)',
    rUpper: 'rotate(20deg)',
    rFore: 'rotate(46deg)',
    torso: 'rotate(0deg)',
    headTiltOffset: -2,
  },
  sorry: {
    lUpper: 'rotate(-26deg)',
    lFore: 'rotate(-54deg)',
    rUpper: 'rotate(26deg)',
    rFore: 'rotate(54deg)',
    torso: 'rotate(-6deg)',
    headTiltOffset: -4,
  },
  teary: {
    lUpper: 'rotate(-8deg)',
    lFore: 'rotate(-10deg)',
    rUpper: 'rotate(82deg)',
    rFore: 'rotate(74deg)',
    torso: 'rotate(0deg)',
    headTiltOffset: 3,
  },
  sheepish: {
    lUpper: 'rotate(-10deg)',
    lFore: 'rotate(-14deg)',
    rUpper: 'rotate(116deg)',
    rFore: 'rotate(66deg)',
    torso: 'rotate(2deg)',
    headTiltOffset: -4,
  },
  hopeful: {
    lUpper: 'rotate(-30deg)',
    lFore: 'rotate(-72deg)',
    rUpper: 'rotate(30deg)',
    rFore: 'rotate(72deg)',
    torso: 'rotate(0deg)',
    headTiltOffset: -5,
  },
  shy: {
    lUpper: 'rotate(-68deg)',
    lFore: 'rotate(-70deg)',
    rUpper: 'rotate(68deg)',
    rFore: 'rotate(70deg)',
    torso: 'rotate(0deg)',
    headTiltOffset: 2,
  },
  determined: {
    lUpper: 'rotate(-14deg)',
    lFore: 'rotate(-18deg)',
    rUpper: 'rotate(128deg)',
    rFore: 'rotate(16deg)',
    torso: 'rotate(0deg)',
    headTiltOffset: -2,
  },
  relieved: {
    lUpper: 'rotate(-10deg)',
    lFore: 'rotate(-12deg)',
    rUpper: 'rotate(106deg)',
    rFore: 'rotate(24deg)',
    torso: 'rotate(0deg)',
    headTiltOffset: 3,
  },
  laughing: {
    lUpper: 'rotate(-14deg)',
    lFore: 'rotate(-18deg)',
    rUpper: 'rotate(56deg)',
    rFore: 'rotate(84deg)',
    torso: 'rotate(0deg)',
    headTiltOffset: -3,
  },
  sincere: {
    lUpper: 'rotate(-10deg)',
    lFore: 'rotate(-14deg)',
    rUpper: 'rotate(34deg)',
    rFore: 'rotate(86deg)',
    torso: 'rotate(-2deg)',
    headTiltOffset: 0,
  },
};

function getHideKeyframes(entranceStyle) {
  if (entranceStyle === 'slide-left' || entranceStyle === 'peek-side') {
    return [
      { transform: 'translate3d(0, 0, 0)' },
      { transform: 'translate3d(-130%, 4px, 0)' },
    ];
  }
  if (entranceStyle === 'slide-right') {
    return [
      { transform: 'translate3d(0, 0, 0)' },
      { transform: 'translate3d(130%, 4px, 0)' },
    ];
  }
  return [
    { transform: 'translate3d(0, 0, 0)' },
    { transform: 'translate3d(0, 120%, 0)' },
  ];
}

function getEnterKeyframes(entranceStyle) {
  switch (entranceStyle) {
    case 'slide-left':
      return [
        { transform: 'translate3d(-125%, 0, 0) scale(0.95, 1.05)' },
        { transform: 'translate3d(8%, -3px, 0) scale(1.04, 0.96)', offset: 0.72 },
        { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
      ];
    case 'slide-right':
      return [
        { transform: 'translate3d(125%, 0, 0) scale(0.95, 1.05)' },
        { transform: 'translate3d(-8%, -3px, 0) scale(1.04, 0.96)', offset: 0.72 },
        { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
      ];
    case 'peek-side':
      return [
        { transform: 'translate3d(-125%, 0, 0)' },
        { transform: 'translate3d(-44%, 0, 0) rotate(5deg)', offset: 0.36 },
        { transform: 'translate3d(-44%, 0, 0) rotate(5deg)', offset: 0.54 },
        { transform: 'translate3d(4%, -2px, 0) rotate(-2deg)', offset: 0.82 },
        { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
      ];
    case 'peek-bottom':
      return [
        { transform: 'translate3d(0, 118%, 0)' },
        { transform: 'translate3d(0, 42%, 0)', offset: 0.35 },
        { transform: 'translate3d(0, -6%, 0) scale(0.96, 1.05)', offset: 0.76 },
        { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
      ];
    case 'hop-bounce':
    default:
      return [
        { transform: 'translate3d(0, 95%, 0) scale(1.08, 0.9)' },
        { transform: 'translate3d(0, -14%, 0) scale(0.95, 1.06)', offset: 0.56 },
        { transform: 'translate3d(0, 4%, 0) scale(1.03, 0.97)', offset: 0.82 },
        { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
      ];
  }
}

/**
 * Rigged Live Chibi Boy in Casual Hoodie + Origami Bird Sidekick with Dumbbell Charm.
 * Features:
 * - Articulated parts with exact transform-origins
 * - WAAPI mood-change hide -> expression swap -> spring re-entry (5 non-repeating styles)
 * - Quiet-moment shy peek after 11.5s without mood changes
 * - Pupils & head tilt tracking the reading dot
 * - Random 3-6s blink, calm sing-along mouth during highlight, 10 friend-only hand gestures
 * - Pauses WAAPI animations cleanly when document.hidden
 */
const ChibiCharacter = React.memo(
  React.forwardRef(function ChibiCharacter(
    {
      moodId = 'nervous',
      gesture = null,
      fx = 'sparkle',
      isHighlighting = false,
      compact = false,
    },
    ref
  ) {
    const [displayedMood, setDisplayedMood] = useState(moodId);
    const [displayedGesture, setDisplayedGesture] = useState(() => resolveGesture(moodId, gesture));
    const [lastEntrance, setLastEntrance] = useState('hop-bounce');
    const [isShyPeeking, setIsShyPeeking] = useState(false);
    const [tapHearts, setTapHearts] = useState([]);
    const [tapBlush, setTapBlush] = useState(false);

    const stageAnimRef = useRef(null);
    const eyesGroupRef = useRef(null);
    const pupilsGroupRef = useRef(null);
    const headTiltRef = useRef(null);
    const sidekickRef = useRef(null);

    const masterAnimRef = useRef(null);
    const blinkAnimRef = useRef(null);
    const entranceIdxRef = useRef(0);
    const mountedRef = useRef(true);
    const lastMoodChangeRef = useRef(0);
    const isTransitioningRef = useRef(false);
    const prevMoodPropRef = useRef(moodId);
    const prevGesturePropRef = useRef(resolveGesture(moodId, gesture));
    const lastGazeNormRef = useRef(-99);

    const targetGesture = resolveGesture(moodId, gesture);

    useEffect(() => {
      mountedRef.current = true;
      lastMoodChangeRef.current = performance.now();
      return () => {
        mountedRef.current = false;
        masterAnimRef.current?.cancel();
        blinkAnimRef.current?.cancel();
      };
    }, []);

    // Pause / resume active WAAPI timelines when document.hidden changes
    useEffect(() => {
      const onVis = () => {
        if (document.hidden) {
          masterAnimRef.current?.pause();
          blinkAnimRef.current?.pause();
        } else {
          masterAnimRef.current?.play();
          blinkAnimRef.current?.play();
        }
      };
      document.addEventListener('visibilitychange', onVis);
      return () => document.removeEventListener('visibilitychange', onVis);
    }, []);

    // Random blink every 3-6s via WAAPI (skip on compact duplicate when main hero exists)
    useEffect(() => {
      if (compact) return undefined;
      let timerId = null;
      const scheduleBlink = () => {
        const delay = 3000 + Math.random() * 3000;
        timerId = window.setTimeout(() => {
          if (!mountedRef.current) return;
          if (!document.hidden && eyesGroupRef.current && typeof eyesGroupRef.current.animate === 'function') {
            blinkAnimRef.current?.cancel();
            blinkAnimRef.current = eyesGroupRef.current.animate(
              [
                { transform: 'scaleY(1)' },
                { transform: 'scaleY(0.08)', offset: 0.45 },
                { transform: 'scaleY(1)' },
              ],
              { duration: 165, easing: 'ease-in-out' }
            );
          }
          scheduleBlink();
        }, delay);
      };
      scheduleBlink();
      return () => {
        if (timerId !== null) window.clearTimeout(timerId);
      };
    }, [compact]);

    const runShyPeek = useCallback(() => {
      const el = stageAnimRef.current;
      if (!el || typeof el.animate !== 'function' || isTransitioningRef.current) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      masterAnimRef.current?.cancel();
      isTransitioningRef.current = true;
      setIsShyPeeking(true);

      const anim = el.animate(
        [
          { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
          { transform: 'translate3d(-44%, 2px, 0) rotate(6deg)', offset: 0.22 },
          { transform: 'translate3d(-44%, 2px, 0) rotate(6deg)', offset: 0.78 },
          { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
        ],
        { duration: 3000, easing: 'cubic-bezier(0.37, 0, 0.63, 1)' }
      );
      masterAnimRef.current = anim;
      anim.finished
        .then(() => {
          if (!mountedRef.current) return;
          isTransitioningRef.current = false;
          setIsShyPeeking(false);
        })
        .catch(() => {
          isTransitioningRef.current = false;
          if (mountedRef.current) setIsShyPeeking(false);
        });
    }, []);

    const triggerImpactEmphasis = useCallback(() => {
      const el = stageAnimRef.current;
      if (!el || typeof el.animate !== 'function') return;
      if (isTransitioningRef.current) return;

      masterAnimRef.current?.cancel();
      const anim = el.animate(
        [
          { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
          { transform: 'translate3d(0, -8px, 0) scale(1.07, 0.94)', offset: 0.35 },
          { transform: 'translate3d(0, 2px, 0) scale(0.97, 1.03)', offset: 0.7 },
          { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
        ],
        { duration: 420, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }
      );
      masterAnimRef.current = anim;

      if (sidekickRef.current && typeof sidekickRef.current.animate === 'function') {
        sidekickRef.current.animate(
          [
            { transform: 'translate3d(0, 0, 0)' },
            { transform: 'translate3d(0, -10px, 0) rotate(8deg)', offset: 0.45 },
            { transform: 'translate3d(0, 0, 0)' },
          ],
          { duration: 420, easing: 'ease-out' }
        );
      }
    }, []);

    // Expose live reading-dot gaze + debug triggers via imperative ref (zero React re-renders!)
    useImperativeHandle(
      ref,
      () => ({
        setGaze(normX) {
          const clamped = Math.max(-1, Math.min(1, normX));
          if (Math.abs(clamped - lastGazeNormRef.current) < 0.05) return;
          lastGazeNormRef.current = clamped;
          if (pupilsGroupRef.current) {
            pupilsGroupRef.current.style.transform = `translate3d(${(clamped * 2.4).toFixed(2)}px, 0.6px, 0)`;
          }
          if (headTiltRef.current) {
            const offset = GESTURE_TRANSFORMS[displayedGesture]?.headTiltOffset || 0;
            headTiltRef.current.style.transform = `rotate(${(offset + clamped * 3.8).toFixed(2)}deg)`;
          }
          if (sidekickRef.current) {
            sidekickRef.current.style.transform = `rotate(${(clamped * 6).toFixed(2)}deg)`;
          }
        },
        triggerShyPeek: runShyPeek,
        triggerImpact: triggerImpactEmphasis,
      }),
      [displayedGesture, runShyPeek, triggerImpactEmphasis]
    );

    // Mood-change choreography: hide (~240ms ease-in) -> swap expression -> re-enter (680-760ms spring)
    useEffect(() => {
      const moodChanged = prevMoodPropRef.current !== moodId;
      const gestureChanged = prevGesturePropRef.current !== targetGesture;

      if (!moodChanged && !gestureChanged) return undefined;

      prevMoodPropRef.current = moodId;
      prevGesturePropRef.current = targetGesture;
      lastMoodChangeRef.current = performance.now();

      if (!moodChanged) {
        // Gesture-only swap without full hide/re-enter
        const t = window.setTimeout(() => setDisplayedGesture(targetGesture), 0);
        return () => window.clearTimeout(t);
      }

      const el = stageAnimRef.current;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!el || typeof el.animate !== 'function' || reducedMotion || compact) {
        const t = window.setTimeout(() => {
          setDisplayedMood(moodId);
          setDisplayedGesture(targetGesture);
        }, 0);
        return () => window.clearTimeout(t);
      }

      // Pick next entrance style (never repeating twice in a row)
      entranceIdxRef.current = (entranceIdxRef.current + 1) % ENTRANCE_STYLES.length;
      const nextEntrance = ENTRANCE_STYLES[entranceIdxRef.current];

      masterAnimRef.current?.cancel();
      isTransitioningRef.current = true;
      setIsShyPeeking(false);

      const hideAnim = el.animate(getHideKeyframes(nextEntrance), {
        duration: 240,
        easing: 'ease-in',
        fill: 'forwards',
      });
      masterAnimRef.current = hideAnim;

      hideAnim.finished
        .then(() => {
          if (!mountedRef.current) return;
          setDisplayedMood(moodId);
          setDisplayedGesture(targetGesture);
          setLastEntrance(nextEntrance);

          const enterAnim = el.animate(getEnterKeyframes(nextEntrance), {
            duration: nextEntrance === 'peek-side' || nextEntrance === 'peek-bottom' ? 760 : 680,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'none',
          });
          masterAnimRef.current = enterAnim;
          hideAnim.cancel();

          if (sidekickRef.current && typeof sidekickRef.current.animate === 'function') {
            sidekickRef.current.animate(
              [
                { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
                { transform: 'translate3d(2px, -9px, 0) rotate(6deg)', offset: 0.5 },
                { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
              ],
              { duration: 640, easing: 'ease-out' }
            );
          }

          return enterAnim.finished;
        })
        .then(() => {
          if (mountedRef.current) {
            isTransitioningRef.current = false;
          }
        })
        .catch(() => {
          if (mountedRef.current) {
            isTransitioningRef.current = false;
            setDisplayedMood(moodId);
            setDisplayedGesture(targetGesture);
          }
        });

      return undefined;
    }, [moodId, targetGesture, compact]);

    // Trigger emphasis pulse on fx === "impact"
    useEffect(() => {
      if (fx === 'impact' && !compact) {
        const t = window.setTimeout(() => triggerImpactEmphasis(), 80);
        return () => window.clearTimeout(t);
      }
      return undefined;
    }, [fx, moodId, compact, triggerImpactEmphasis]);

    // Shy peek timer: if no mood change for 11.5s and quiet moment (not impact), shy peek!
    useEffect(() => {
      if (compact) return undefined;
      const intervalId = window.setInterval(() => {
        if (document.hidden || isTransitioningRef.current || fx === 'impact') return;
        const idleMs = performance.now() - lastMoodChangeRef.current;
        if (idleMs >= 11500) {
          lastMoodChangeRef.current = performance.now();
          runShyPeek();
        }
      }, 1500);
      return () => window.clearInterval(intervalId);
    }, [compact, fx, runShyPeek]);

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

    const isBow = displayedMood === 'sorry-bow' || displayedGesture === 'sorry';
    const isTeary = displayedMood === 'teary' || displayedGesture === 'teary';
    const isNervous = displayedMood === 'nervous';
    const isBlush = displayedMood === 'blush' || displayedGesture === 'shy' || tapBlush;
    const isDetermined = displayedMood === 'determined';
    const isRelieved = displayedMood === 'relieved-smile';
    const isLaughing = displayedMood === 'laughing' || displayedGesture === 'laughing';

    const gPose = GESTURE_TRANSFORMS[displayedGesture] || GESTURE_TRANSFORMS.sincere;
    const isSinging = Boolean(isHighlighting && !isLaughing && !isBow);

    return (
      <div
        className={`chibi-stage-slot ${compact ? 'is-compact' : 'is-hero'}`}
        data-mood={displayedMood}
        data-gesture={displayedGesture}
        data-entrance={lastEntrance}
        data-singing={isSinging ? 'true' : 'false'}
        data-shy-peek={isShyPeeking ? 'true' : 'false'}
      >
        {tapHearts.map((id) => (
          <span
            key={id}
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '2px',
              left: '50%',
              fontSize: compact ? '0.9rem' : '1.1rem',
              color: '#F2C6CF',
              pointerEvents: 'none',
              zIndex: 20,
              animation: 'popHeartFloat 0.9s ease-out forwards',
            }}
          >
            ♡
          </span>
        ))}

        <div ref={stageAnimRef} className="chibi-waapi-wrap">
          <button
            type="button"
            onClick={handleTap}
            aria-label={`Chibi boy character, mood ${displayedMood}, gesture ${displayedGesture}`}
            className={`chibi-tap-btn mood-${displayedMood} gesture-${displayedGesture}`}
          >
            <svg
              viewBox="0 0 180 180"
              className="chibi-svg"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Soft ground shadow */}
              <ellipse cx="90" cy="166" rx="33" ry="6.2" fill="rgba(4, 15, 15, 0.45)" />

                {/* Rigged Torso */}
              <g
                className="rig-torso chibi-body-group"
                style={{
                  transformOrigin: '90px 158px',
                  transform: gPose.torso,
                  transition: compact ? 'none' : 'transform 0.28s ease',
                }}
              >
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

                {/* Articulated Left Arm + Sleeve + Forearm + Hand */}
                <g
                  className="rig-left-upper-arm"
                  style={{
                    transformOrigin: '64px 118px',
                    transform: gPose.lUpper,
                    transition: compact ? 'none' : 'transform 0.28s cubic-bezier(0.34, 1.4, 0.64, 1)',
                  }}
                >
                  <path
                    d="M64 114 L52 134 L61 138 L70 120 Z"
                    fill="#9CB592"
                    stroke="#0F2020"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <g
                    className="rig-left-forearm"
                    style={{
                      transformOrigin: '56px 136px',
                      transform: gPose.lFore,
                      transition: compact ? 'none' : 'transform 0.28s cubic-bezier(0.34, 1.4, 0.64, 1)',
                    }}
                  >
                    <path
                      d="M52 134 L48 148 L59 149 L61 136 Z"
                      fill="#A9BFA0"
                      stroke="#0F2020"
                      strokeWidth="2.1"
                      strokeLinejoin="round"
                    />
                    <circle
                      className="rig-left-hand"
                      cx="53"
                      cy="150"
                      r="6.4"
                      fill="#FFE6D5"
                      stroke="#0F2020"
                      strokeWidth="2.1"
                    />
                  </g>
                </g>

                {/* Rigged Head with Reading-Dot Tilt */}
                <g
                  ref={headTiltRef}
                  className="rig-head"
                  style={{
                    transformOrigin: '90px 108px',
                    transform: `rotate(${gPose.headTiltOffset}deg)`,
                    transition: compact ? 'none' : 'transform 0.24s ease-out',
                  }}
                >
                  {/* Back hair */}
                  <g className="rig-back-hair chibi-hair-group" style={{ transformOrigin: '90px 58px' }}>
                    <path
                      d="M48 74 C44 44, 65 27, 90 27 C115 27, 136 44, 132 74 C132 88, 128 96, 122 100 L58 100 C52 96, 48 88, 48 74 Z"
                      fill="#243038"
                      stroke="#0F2020"
                      strokeWidth="2.4"
                    />
                  </g>

                  {/* Head base */}
                  <ellipse cx="90" cy="76" rx="37" ry="34" fill="#FFE6D5" stroke="#0F2020" strokeWidth="2.5" />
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

                  {/* Rigged Eyes (blink via WAAPI, pupils follow reading dot) */}
                  <g ref={eyesGroupRef} className="rig-eyes" style={{ transformOrigin: '90px 76px' }}>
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
                        {/* Sclera backdrop */}
                        <ellipse cx="73" cy="76" rx="7" ry="8.2" fill="#FFFDF7" stroke="#0F2020" strokeWidth="1.5" />
                        <ellipse cx="107" cy="76" rx="7" ry="8.2" fill="#FFFDF7" stroke="#0F2020" strokeWidth="1.5" />
                        {/* Tracking pupils */}
                        <g ref={pupilsGroupRef} className="rig-pupils" style={{ transformOrigin: '90px 76px' }}>
                          <ellipse cx="73" cy="76" rx="5.1" ry="6.2" fill="#18262B" />
                          <ellipse cx="107" cy="76" rx="5.1" ry="6.2" fill="#18262B" />
                          <circle cx="71.2" cy="73.5" r="2" fill="#FBF5E6" />
                          <circle cx="105.2" cy="73.5" r="2" fill="#FBF5E6" />
                          <circle cx="75" cy="78.5" r="1" fill="#E8B65C" />
                          <circle cx="109" cy="78.5" r="1" fill="#E8B65C" />
                        </g>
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
                  <g className="rig-brows">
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
                  </g>

                  {/* Calm sing-along mouth (moves softly during highlight, closed during gaps) */}
                  <g
                    className={`rig-mouth ${isSinging ? 'chibi-mouth--singing' : ''}`}
                    style={{ transformOrigin: '90px 93px' }}
                  >
                    {isLaughing ? (
                      <path
                        d="M81 90 Q90 101 99 90 Z"
                        fill="#E88B98"
                        stroke="#0F2020"
                        strokeWidth="2.1"
                        strokeLinejoin="round"
                      />
                    ) : isSinging ? (
                      <ellipse
                        cx="90"
                        cy="93"
                        rx="4.2"
                        ry="2.9"
                        fill="#E38B92"
                        stroke="#0F2020"
                        strokeWidth="1.9"
                      />
                    ) : isNervous || isTeary ? (
                      <path d="M84 93 Q90 90 96 93" stroke="#0F2020" strokeWidth="2.3" strokeLinecap="round" fill="none" />
                    ) : isBow ? (
                      <ellipse cx="90" cy="93" rx="2.8" ry="1.8" fill="#E38B92" stroke="#0F2020" strokeWidth="1.8" />
                    ) : (
                      <path d="M84 92 Q90 96 96 92" stroke="#0F2020" strokeWidth="2.3" strokeLinecap="round" fill="none" />
                    )}
                  </g>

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
                  <g className="rig-front-hair chibi-hair-group" style={{ transformOrigin: '90px 44px' }}>
                    <path
                      d="M50 67 C53 42, 70 29, 90 29 C110 29, 127 42, 130 67 C123 56, 117 55, 112 65 C106 53, 98 51, 93 64 C88 50, 79 52, 75 64 C69 54, 60 55, 50 67 Z"
                      fill="#2D3C46"
                      stroke="#0F2020"
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                    />
                    <path d="M88 30 Q95 16 105 24 Q96 27 92 31" fill="#2D3C46" stroke="#0F2020" strokeWidth="2" strokeLinejoin="round" />
                    <path d="M68 45 Q83 40 96 44" stroke="#536E7A" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.65" />
                  </g>
                </g>

                {/* Articulated Right Arm + Sleeve + Forearm + Hand (rendered in front for gestures like wave, chest, eye-wipe, scratch) */}
                <g
                  className="rig-right-upper-arm"
                  style={{
                    transformOrigin: '116px 118px',
                    transform: gPose.rUpper,
                    transition: compact ? 'none' : 'transform 0.28s cubic-bezier(0.34, 1.4, 0.64, 1)',
                  }}
                >
                  <path
                    d="M116 114 L128 134 L119 138 L110 120 Z"
                    fill="#9CB592"
                    stroke="#0F2020"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <g
                    className="rig-right-forearm"
                    style={{
                      transformOrigin: '124px 136px',
                      transform: gPose.rFore,
                      transition: compact ? 'none' : 'transform 0.28s cubic-bezier(0.34, 1.4, 0.64, 1)',
                    }}
                  >
                    <path
                      d="M128 134 L132 148 L121 149 L119 136 Z"
                      fill="#A9BFA0"
                      stroke="#0F2020"
                      strokeWidth="2.1"
                      strokeLinejoin="round"
                    />
                    <circle
                      className="rig-right-hand"
                      cx="127"
                      cy="150"
                      r="6.4"
                      fill="#FFE6D5"
                      stroke="#0F2020"
                      strokeWidth="2.1"
                    />
                  </g>
                </g>
              </g>
            </svg>
          </button>
        </div>

        {/* Tiny Origami Paper Bird Sidekick with Sporty Dumbbell Charm */}
        {!compact && (
          <div ref={sidekickRef} className="sidekick-wrap" aria-hidden="true">
            <svg viewBox="0 0 54 64" width="44" height="54" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="27" cy="24" r="16" fill="rgba(232, 182, 92, 0.14)" />
              <g className="sidekick-wing">
                <polygon points="10,24 26,12 29,26" fill="#FBF5E6" stroke="#E8B65C" strokeWidth="1.6" strokeLinejoin="round" />
              </g>
              <polygon points="12,26 31,22 39,19 33,28 20,32" fill="#FBF5E6" stroke="#E8B65C" strokeWidth="1.6" strokeLinejoin="round" />
              <polygon points="35,20 42,21 35,23" fill="#E8B65C" />
              <circle cx="32" cy="22.5" r="1.2" fill="#0F2020" />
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
  })
);

export default ChibiCharacter;
