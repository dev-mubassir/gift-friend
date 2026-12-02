import React, { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';

const ENTRANCE_STYLES = [
  'slide-left',
  'slide-right',
  'peek-side',
  'peek-bottom',
  'hop-bounce',
];

const TAP_VARIANTS = [
  'palms-peek',
  'sleeve-paws',
  'turn-cheeks',
  'giggle-cover',
];

const TAP_SFX_OPTIONS = ['arre!', 'hehe', 'uff...'];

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

function isIOSDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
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

function getTapArmPose(variant, phase) {
  if (phase === 'idle' || phase === 'anticipate' || phase === 'recover') {
    return null;
  }
  const isPeek = phase === 'peek';

  switch (variant) {
    case 'palms-peek':
      return isPeek
        ? {
            lUpper: 'translate3d(-12px, -10px, 0) rotate(-130deg)',
            lFore: 'rotate(-28deg)',
            rUpper: 'translate3d(8px, -16px, 0) rotate(142deg)',
            rFore: 'rotate(35deg)',
          }
        : {
            lUpper: 'translate3d(-8px, -16px, 0) rotate(-142deg)',
            lFore: 'rotate(-35deg)',
            rUpper: 'translate3d(8px, -16px, 0) rotate(142deg)',
            rFore: 'rotate(35deg)',
          };
    case 'sleeve-paws':
      return isPeek
        ? {
            lUpper: 'translate3d(-12px, -8px, 0) rotate(-128deg)',
            lFore: 'rotate(-28deg)',
            rUpper: 'translate3d(7px, -13px, 0) rotate(142deg)',
            rFore: 'rotate(35deg)',
          }
        : {
            lUpper: 'translate3d(-7px, -13px, 0) rotate(-142deg)',
            lFore: 'rotate(-35deg)',
            rUpper: 'translate3d(7px, -13px, 0) rotate(142deg)',
            rFore: 'rotate(35deg)',
          };
    case 'turn-cheeks':
      return isPeek
        ? {
            lUpper: 'translate3d(-11px, -7px, 0) rotate(-128deg)',
            lFore: 'rotate(-26deg)',
            rUpper: 'translate3d(11px, -7px, 0) rotate(128deg)',
            rFore: 'rotate(26deg)',
          }
        : {
            lUpper: 'translate3d(-10px, -8px, 0) rotate(-134deg)',
            lFore: 'rotate(-30deg)',
            rUpper: 'translate3d(10px, -8px, 0) rotate(134deg)',
            rFore: 'rotate(30deg)',
          };
    case 'giggle-cover':
    default:
      return {
        lUpper: 'translate3d(-2px, -6px, 0) rotate(-125deg)',
        lFore: 'rotate(-42deg)',
        rUpper: 'translate3d(2px, -6px, 0) rotate(125deg)',
        rFore: 'rotate(42deg)',
      };
  }
}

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
 * Includes the 5-stage Shy Tap Reaction (4 non-repeating variants + flustered escalation).
 * Zero hearts anywhere in the reaction — warm, respectful shy-friend body language only.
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

    // Shy tap reaction state
    // tapPhase: 'idle' | 'anticipate' | 'hide' | 'peek' | 'recover' | 'flustered'
    const [tapPhase, setTapPhase] = useState('idle');
    const [tapVariant, setTapVariant] = useState('palms-peek');
    const [tapSfx, setTapSfx] = useState('');
    const [blushFadeActive, setBlushFadeActive] = useState(false);

    const stageAnimRef = useRef(null);
    const torsoAnimRef = useRef(null);
    const eyesGroupRef = useRef(null);
    const pupilsGroupRef = useRef(null);
    const headTiltRef = useRef(null);
    const blushGroupRef = useRef(null);
    const sidekickRef = useRef(null);

    const masterAnimRef = useRef(null);
    const tapAnimRef = useRef(null);
    const blushAnimRef = useRef(null);
    const blinkAnimRef = useRef(null);

    const entranceIdxRef = useRef(0);
    const tapVariantIdxRef = useRef(-1);
    const tapSfxIdxRef = useRef(0);
    const mountedRef = useRef(true);
    const lastMoodChangeRef = useRef(0);
    const isTransitioningRef = useRef(false);
    const prevMoodPropRef = useRef(moodId);
    const prevGesturePropRef = useRef(resolveGesture(moodId, gesture));
    const lastGazeNormRef = useRef(-99);

    const tapPhaseRef = useRef('idle');
    const tapTimestampsRef = useRef([]);
    const queuedTapRef = useRef(false);
    const cooldownUntilRef = useRef(0);
    const tapTimersRef = useRef([]);
    const pointerDownPosRef = useRef(null);
    const pendingMoodTimerRef = useRef(null);
    const startShyTapSequenceRef = useRef(null);

    const targetGesture = resolveGesture(moodId, gesture);

    const clearTapTimers = useCallback(() => {
      tapTimersRef.current.forEach((id) => window.clearTimeout(id));
      tapTimersRef.current = [];
    }, []);

    const scheduleTapTimer = useCallback((fn, ms) => {
      const id = window.setTimeout(fn, ms);
      tapTimersRef.current.push(id);
      return id;
    }, []);

    useEffect(() => {
      mountedRef.current = true;
      lastMoodChangeRef.current = performance.now();
      return () => {
        mountedRef.current = false;
        clearTapTimers();
        if (pendingMoodTimerRef.current) window.clearTimeout(pendingMoodTimerRef.current);
        masterAnimRef.current?.cancel();
        tapAnimRef.current?.cancel();
        blushAnimRef.current?.cancel();
        blinkAnimRef.current?.cancel();
      };
    }, [clearTapTimers]);

    // Pause / resume active WAAPI timelines when document.hidden changes
    useEffect(() => {
      const onVis = () => {
        if (document.hidden) {
          masterAnimRef.current?.pause();
          tapAnimRef.current?.pause();
          blushAnimRef.current?.pause();
          blinkAnimRef.current?.pause();
        } else {
          masterAnimRef.current?.play();
          tapAnimRef.current?.play();
          blushAnimRef.current?.play();
          blinkAnimRef.current?.play();
        }
      };
      document.addEventListener('visibilitychange', onVis);
      return () => document.removeEventListener('visibilitychange', onVis);
    }, []);

    // Random blink every 3-6s via WAAPI (paused during hide/peek)
    useEffect(() => {
      if (compact) return undefined;
      let timerId = null;
      const scheduleBlink = () => {
        const delay = 3000 + Math.random() * 3000;
        timerId = window.setTimeout(() => {
          if (!mountedRef.current) return;
          if (
            !document.hidden &&
            tapPhaseRef.current === 'idle' &&
            eyesGroupRef.current &&
            typeof eyesGroupRef.current.animate === 'function'
          ) {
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
      if (!el || typeof el.animate !== 'function' || isTransitioningRef.current || tapPhaseRef.current !== 'idle') {
        return;
      }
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
      if (isTransitioningRef.current || tapPhaseRef.current !== 'idle') return;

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

    const fastForwardTapReaction = useCallback(() => {
      clearTapTimers();
      tapAnimRef.current?.cancel();
      queuedTapRef.current = false;
      tapPhaseRef.current = 'recover';
      setTapPhase('recover');
      setTapSfx('');
      scheduleTapTimer(() => {
        if (!mountedRef.current) return;
        tapPhaseRef.current = 'idle';
        setTapPhase('idle');
      }, 220);
    }, [clearTapTimers, scheduleTapTimer]);

    const runFlusteredEscalation = useCallback(() => {
      clearTapTimers();
      tapAnimRef.current?.cancel();
      masterAnimRef.current?.cancel();
      queuedTapRef.current = false;
      tapTimestampsRef.current = [];

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      tapPhaseRef.current = 'flustered';
      setTapPhase('flustered');
      setTapVariant('turn-cheeks');
      setTapSfx('uff...');
      setBlushFadeActive(false);

      if (blushGroupRef.current && typeof blushGroupRef.current.animate === 'function') {
        blushAnimRef.current?.cancel();
        blushAnimRef.current = blushGroupRef.current.animate(
          [{ opacity: 0.3 }, { opacity: 1 }],
          { duration: 180, fill: 'forwards' }
        );
      }

      const el = stageAnimRef.current;
      if (!reducedMotion && el && typeof el.animate === 'function') {
        isTransitioningRef.current = true;
        const anim = el.animate(
          [
            { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
            { transform: 'translate3d(-128%, 8px, 0) rotate(-9deg)', offset: 0.18 },
            { transform: 'translate3d(-128%, 8px, 0) rotate(-9deg)', offset: 0.48 },
            { transform: 'translate3d(-34%, 2px, 0) rotate(5deg)', offset: 0.66 },
            { transform: 'translate3d(-34%, 2px, 0) rotate(5deg)', offset: 0.84 },
            { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
          ],
          { duration: 2100, easing: 'cubic-bezier(0.34, 1.2, 0.64, 1)' }
        );
        masterAnimRef.current = anim;
        anim.finished
          .then(() => {
            if (!mountedRef.current) return;
            isTransitioningRef.current = false;
          })
          .catch(() => {
            isTransitioningRef.current = false;
          });
      }

      // Recover & enter 600ms post-escalation cooldown
      scheduleTapTimer(() => {
        if (!mountedRef.current) return;
        setTapSfx('');
        tapPhaseRef.current = 'recover';
        setTapPhase('recover');
        setBlushFadeActive(true);
        if (blushGroupRef.current && typeof blushGroupRef.current.animate === 'function') {
          blushAnimRef.current?.cancel();
          blushAnimRef.current = blushGroupRef.current.animate(
            [{ opacity: 0.9 }, { opacity: 0.28, offset: 0.5 }, { opacity: 0 }],
            { duration: 2000, easing: 'ease-out', fill: 'forwards' }
          );
        }
        cooldownUntilRef.current = Date.now() + 1050;
        scheduleTapTimer(() => {
          if (!mountedRef.current) return;
          queuedTapRef.current = false;
          tapPhaseRef.current = 'idle';
          setTapPhase('idle');
        }, 450);
        scheduleTapTimer(() => {
          if (mountedRef.current) setBlushFadeActive(false);
        }, 2050);
      }, reducedMotion ? 1100 : 1950);
    }, [clearTapTimers, scheduleTapTimer]);

    const startShyTapSequence = useCallback(
      (forcedVariant = null) => {
        if (!mountedRef.current || isTransitioningRef.current) return;
        clearTapTimers();
        tapAnimRef.current?.cancel();

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // Pick next non-repeating variant
        let chosenVariant = forcedVariant;
        if (!chosenVariant) {
          tapVariantIdxRef.current = (tapVariantIdxRef.current + 1) % TAP_VARIANTS.length;
          chosenVariant = TAP_VARIANTS[tapVariantIdxRef.current];
        }
        setTapVariant(chosenVariant);

        // Pick Hinglish SFX ("arre!", "hehe", "uff...")
        const nextSfxIdx = (tapSfxIdxRef.current + 1 + Math.floor(Math.random() * 2)) % TAP_SFX_OPTIONS.length;
        tapSfxIdxRef.current = nextSfxIdx;
        setTapSfx(TAP_SFX_OPTIONS[nextSfxIdx]);

        // Stage 1: Anticipation (tiny squash ~80ms, wide eyes, head jerks back slightly)
        tapPhaseRef.current = 'anticipate';
        setTapPhase('anticipate');
        setBlushFadeActive(false);

        if (!reducedMotion && stageAnimRef.current && typeof stageAnimRef.current.animate === 'function') {
          tapAnimRef.current = stageAnimRef.current.animate(
            [
              { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
              { transform: 'translate3d(0, 3px, 0) scale(1.07, 0.91)' },
              { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
            ],
            { duration: 90, easing: 'ease-out' }
          );
        }

        // Stage 2: Anime blush fades in with pulse
        if (blushGroupRef.current && typeof blushGroupRef.current.animate === 'function') {
          blushAnimRef.current?.cancel();
          blushAnimRef.current = blushGroupRef.current.animate(
            [
              { opacity: 0.25 },
              { opacity: 0.96, offset: 0.25 },
              { opacity: 0.78, offset: 0.55 },
              { opacity: 0.96, offset: 0.8 },
              { opacity: 0.88 },
            ],
            { duration: 1400, easing: 'ease-in-out', fill: 'forwards' }
          );
        }

        // Stage 3: Hide face (forearms rise + shoulders lift + 2deg shy sway / giggle shoulder shake)
        scheduleTapTimer(() => {
          if (!mountedRef.current) return;
          tapPhaseRef.current = 'hide';
          setTapPhase('hide');

          if (!reducedMotion && torsoAnimRef.current && typeof torsoAnimRef.current.animate === 'function') {
            if (chosenVariant === 'giggle-cover') {
              tapAnimRef.current = torsoAnimRef.current.animate(
                [
                  { transform: 'translate3d(0, 0, 0)' },
                  { transform: 'translate3d(0, -3px, 0)', offset: 0.16 },
                  { transform: 'translate3d(0, 1.5px, 0)', offset: 0.32 },
                  { transform: 'translate3d(0, -3px, 0)', offset: 0.48 },
                  { transform: 'translate3d(0, 1.5px, 0)', offset: 0.64 },
                  { transform: 'translate3d(0, -2.5px, 0)', offset: 0.82 },
                  { transform: 'translate3d(0, 0, 0)' },
                ],
                { duration: 950, easing: 'ease-in-out' }
              );
            } else {
              tapAnimRef.current = torsoAnimRef.current.animate(
                [
                  { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
                  { transform: 'translate3d(0, -3px, 0) rotate(-2deg)', offset: 0.3 },
                  { transform: 'translate3d(0, -2px, 0) rotate(2deg)', offset: 0.7 },
                  { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
                ],
                { duration: 1050, easing: 'ease-in-out' }
              );
            }
          }

          if (sidekickRef.current && typeof sidekickRef.current.animate === 'function' && !reducedMotion) {
            sidekickRef.current.animate(
              [
                { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
                { transform: 'translate3d(2px, -6px, 0) rotate(-8deg)', offset: 0.5 },
                { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
              ],
              { duration: 750, easing: 'ease-out' }
            );
          }
        }, reducedMotion ? 20 : 90);

        // Stage 4: Peek (hold hide ~850ms -> fingers/sleeves part or head turns slightly, 1 eye peeks then looks away)
        scheduleTapTimer(() => {
          if (!mountedRef.current) return;
          tapPhaseRef.current = 'peek';
          setTapPhase('peek');
          if (pupilsGroupRef.current) {
            pupilsGroupRef.current.style.transform = 'translate3d(0px, 0px, 0)';
            scheduleTapTimer(() => {
              if (mountedRef.current && pupilsGroupRef.current && tapPhaseRef.current === 'peek') {
                pupilsGroupRef.current.style.transform = 'translate3d(2.6px, 0.5px, 0)';
              }
            }, 260);
          }
        }, reducedMotion ? 700 : 960);

        // Stage 5: Recover (hands lower smoothly 450ms ease-out, half-smile, blush fades gently over 2s)
        scheduleTapTimer(() => {
          if (!mountedRef.current) return;
          tapPhaseRef.current = 'recover';
          setTapPhase('recover');
          setTapSfx('');
          setBlushFadeActive(true);

          if (blushGroupRef.current && typeof blushGroupRef.current.animate === 'function') {
            blushAnimRef.current?.cancel();
            blushAnimRef.current = blushGroupRef.current.animate(
              [{ opacity: 0.85 }, { opacity: 0.25, offset: 0.55 }, { opacity: 0 }],
              { duration: 2000, easing: 'ease-out', fill: 'forwards' }
            );
          }

          scheduleTapTimer(() => {
            if (!mountedRef.current) return;
            tapPhaseRef.current = 'idle';
            setTapPhase('idle');
            if (queuedTapRef.current) {
              queuedTapRef.current = false;
              startShyTapSequenceRef.current?.();
            }
          }, 450);

          scheduleTapTimer(() => {
            if (mountedRef.current) setBlushFadeActive(false);
          }, 2020);
        }, reducedMotion ? 1350 : 1620);
      },
      [clearTapTimers, scheduleTapTimer]
    );

    useEffect(() => {
      startShyTapSequenceRef.current = startShyTapSequence;
    }, [startShyTapSequence]);

    const handleCharacterTap = useCallback(() => {
      const now = Date.now();
      if (now < cooldownUntilRef.current) return;

      if (!isIOSDevice() && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(12);
      }

      // Record tap in 4s escalation window
      const recent = tapTimestampsRef.current.filter((t) => now - t <= 4000);
      recent.push(now);
      tapTimestampsRef.current = recent;

      if (recent.length >= 3) {
        runFlusteredEscalation();
        return;
      }

      if (tapPhaseRef.current !== 'idle') {
        // Mid-reaction tap: queue 1 follow-up (never restart) + subtle blush pulse
        queuedTapRef.current = true;
        if (blushGroupRef.current && typeof blushGroupRef.current.animate === 'function') {
          blushGroupRef.current.animate(
            [{ opacity: 0.82 }, { opacity: 1 }, { opacity: 0.86 }],
            { duration: 260, easing: 'ease-in-out' }
          );
        }
        return;
      }

      startShyTapSequence();
    }, [runFlusteredEscalation, startShyTapSequence]);

    const handlePointerDown = (e) => {
      if (e.button !== undefined && e.button > 0) return;
      pointerDownPosRef.current = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
      };
    };

    const handlePointerCancel = () => {
      pointerDownPosRef.current = null;
    };

    const handlePointerUp = (e) => {
      const down = pointerDownPosRef.current;
      pointerDownPosRef.current = null;
      if (!down || down.id !== e.pointerId) return;
      const dist = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      if (dist > 10) return; // Scrolling / swiping over character must NOT trigger tap reaction
      handleCharacterTap();
    };

    // Expose live reading-dot gaze + debug triggers via imperative ref
    useImperativeHandle(
      ref,
      () => ({
        setGaze(normX) {
          // Pause reading-dot gaze & head tracking during hide/peek/flustered
          if (tapPhaseRef.current !== 'idle') return;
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
        triggerTap: handleCharacterTap,
      }),
      [displayedGesture, runShyPeek, triggerImpactEmphasis, handleCharacterTap]
    );

    // Mood-change choreography: if a tap reaction is running mid-mood-change, fast-forward it in ~250ms first
    useEffect(() => {
      const moodChanged = prevMoodPropRef.current !== moodId;
      const gestureChanged = prevGesturePropRef.current !== targetGesture;

      if (!moodChanged && !gestureChanged) return undefined;

      prevMoodPropRef.current = moodId;
      prevGesturePropRef.current = targetGesture;
      lastMoodChangeRef.current = performance.now();

      const executeMoodChange = () => {
        if (!mountedRef.current) return;
        if (!moodChanged) {
          setDisplayedGesture(targetGesture);
          return;
        }

        const el = stageAnimRef.current;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!el || typeof el.animate !== 'function' || reducedMotion || compact) {
          setDisplayedMood(moodId);
          setDisplayedGesture(targetGesture);
          return;
        }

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
      };

      if (tapPhaseRef.current !== 'idle') {
        fastForwardTapReaction();
        if (pendingMoodTimerRef.current) window.clearTimeout(pendingMoodTimerRef.current);
        pendingMoodTimerRef.current = window.setTimeout(executeMoodChange, 250);
        return () => {
          if (pendingMoodTimerRef.current) window.clearTimeout(pendingMoodTimerRef.current);
        };
      }

      const t = window.setTimeout(executeMoodChange, 0);
      return () => window.clearTimeout(t);
    }, [moodId, targetGesture, compact, fastForwardTapReaction]);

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
        if (document.hidden || isTransitioningRef.current || tapPhaseRef.current !== 'idle' || fx === 'impact') {
          return;
        }
        const idleMs = performance.now() - lastMoodChangeRef.current;
        if (idleMs >= 11500) {
          lastMoodChangeRef.current = performance.now();
          runShyPeek();
        }
      }, 1500);
      return () => window.clearInterval(intervalId);
    }, [compact, fx, runShyPeek]);

    const isTapActive = tapPhase !== 'idle';
    const isHidingOrPeeking = tapPhase === 'hide' || tapPhase === 'peek' || tapPhase === 'flustered';
    const showAnimeBlush = isHidingOrPeeking || tapPhase === 'anticipate' || blushFadeActive;
    const isBow = displayedMood === 'sorry-bow' || displayedGesture === 'sorry';
    const isTeary = displayedMood === 'teary' || displayedGesture === 'teary';
    const isNervous = displayedMood === 'nervous';
    const isMoodBlush = displayedMood === 'blush' || displayedGesture === 'shy';
    const isDetermined = displayedMood === 'determined';
    const isRelieved = displayedMood === 'relieved-smile';
    const isLaughing = displayedMood === 'laughing' || displayedGesture === 'laughing';

    const basePose = GESTURE_TRANSFORMS[displayedGesture] || GESTURE_TRANSFORMS.sincere;
    const tapArms = getTapArmPose(tapVariant, tapPhase);
    const lUpperPose = tapArms ? tapArms.lUpper : basePose.lUpper;
    const lForePose = tapArms ? tapArms.lFore : basePose.lFore;
    const rUpperPose = tapArms ? tapArms.rUpper : basePose.rUpper;
    const rForePose = tapArms ? tapArms.rFore : basePose.rFore;

    // Head & shoulder transforms during anticipation / hide / peek / turn-cheeks
    let headTransform = `rotate(${basePose.headTiltOffset}deg)`;
    let torsoTransform = basePose.torso;
    if (tapPhase === 'anticipate') {
      headTransform = 'translate3d(0px, -2px, 0) rotate(5deg)';
    } else if (tapPhase === 'hide' || tapPhase === 'flustered') {
      torsoTransform = 'translate3d(0px, -3px, 0)';
      headTransform =
        tapVariant === 'turn-cheeks' || tapPhase === 'flustered'
          ? 'translate3d(-6px, 2px, 0) rotate(-14deg)'
          : 'translate3d(2px, 3px, 0) rotate(6deg)';
    } else if (tapPhase === 'peek') {
      torsoTransform = 'translate3d(0px, -2px, 0)';
      headTransform =
        tapVariant === 'turn-cheeks'
          ? 'translate3d(-3px, 1px, 0) rotate(-5deg)'
          : 'translate3d(1px, 2px, 0) rotate(3deg)';
    }

    const isSleevePaws = isHidingOrPeeking && tapVariant === 'sleeve-paws';
    const isPalmsOnFace =
      isHidingOrPeeking && (tapVariant === 'palms-peek' || tapVariant === 'sleeve-paws');

    // Pause sing-along mouth during tap hide/peek/recover
    const isSinging = Boolean(isHighlighting && !isTapActive && !isLaughing && !isBow);

    return (
      <div
        className={`chibi-stage-slot ${compact ? 'is-compact' : 'is-hero'}`}
        data-mood={displayedMood}
        data-gesture={displayedGesture}
        data-entrance={lastEntrance}
        data-singing={isSinging ? 'true' : 'false'}
        data-shy-peek={isShyPeeking ? 'true' : 'false'}
        data-tap-phase={tapPhase}
        data-tap-variant={tapVariant}
      >
        {/* Random Hinglish SFX Bubble during shy tap reaction (no hearts!) */}
        {tapSfx && (
          <div className="chibi-tap-sfx sorry-font-manga" aria-hidden="true">
            {tapSfx}
          </div>
        )}

        <div ref={stageAnimRef} className="chibi-waapi-wrap">
          <button
            type="button"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleCharacterTap();
              }
            }}
            aria-label={`Chibi boy character, mood ${displayedMood}, tap for shy reaction`}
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
                ref={torsoAnimRef}
                className="rig-torso chibi-body-group"
                style={{
                  transformOrigin: '90px 158px',
                  transform: torsoTransform,
                  transition: compact && !isTapActive ? 'none' : 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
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
                {/* Front kangaroo pocket & collar */}
                <path
                  d="M72 138 L108 138 L112 155 L68 155 Z M74 114 Q90 123 106 114"
                  fill="#92AA89"
                  stroke="#0F2020"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />

                {/* Rigged Head with Reading-Dot Tilt / Tap Jerks */}
                <g
                  ref={headTiltRef}
                  className="rig-head"
                  style={{
                    transformOrigin: '90px 108px',
                    transform: headTransform,
                    transition: compact && !isTapActive ? 'none' : 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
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

                  {/* Head & Ears (ears turn pink on shy blush) */}
                  <ellipse cx="90" cy="76" rx="37" ry="34" fill="#FFE6D5" stroke="#0F2020" strokeWidth="2.5" />
                  <ellipse
                    cx="52"
                    cy="80"
                    rx="5.2"
                    ry="6.8"
                    fill={showAnimeBlush ? '#F5B5C0' : '#FFE6D5'}
                    stroke="#0F2020"
                    strokeWidth="2.2"
                  />
                  <ellipse
                    cx="128"
                    cy="80"
                    rx="5.2"
                    ry="6.8"
                    fill={showAnimeBlush ? '#F5B5C0' : '#FFE6D5'}
                    stroke="#0F2020"
                    strokeWidth="2.2"
                  />

                  {/* Mood Blush Base */}
                  <ellipse
                    cx="65"
                    cy="86"
                    rx={isMoodBlush || isLaughing ? '9' : '6.8'}
                    ry={isMoodBlush || isLaughing ? '4.6' : '3.4'}
                    fill="#F2C6CF"
                    opacity={isMoodBlush ? '0.9' : '0.42'}
                  />
                  <ellipse
                    cx="115"
                    cy="86"
                    rx={isMoodBlush || isLaughing ? '9' : '6.8'}
                    ry={isMoodBlush || isLaughing ? '4.6' : '3.4'}
                    fill="#F2C6CF"
                    opacity={isMoodBlush ? '0.9' : '0.42'}
                  />

                  {/* Anime Shy Blush Overlay + Diagonal Blush Lines (opacity-animated by WAAPI) */}
                  <g
                    ref={blushGroupRef}
                    className="rig-anime-blush"
                    style={{ opacity: showAnimeBlush ? 0.92 : 0 }}
                  >
                    <ellipse cx="64" cy="86" rx="10" ry="5.2" fill="#F297A8" />
                    <ellipse cx="116" cy="86" rx="10" ry="5.2" fill="#F297A8" />
                    <path
                      d="M58 88 L61 83 M63 89 L66 84 M68 88 L71 83 M110 88 L113 83 M115 89 L118 84 M120 88 L123 83"
                      stroke="#D95D76"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Rigged Eyes (wide in anticipate, 1 peeking eye in peek, happy arcs in giggle) */}
                  <g
                    ref={eyesGroupRef}
                    className="rig-eyes"
                    style={{
                      transformOrigin: '90px 76px',
                      transform: tapPhase === 'anticipate' ? 'scale(1.08, 1.14)' : 'scale(1)',
                    }}
                  >
                    {isLaughing || (isHidingOrPeeking && tapVariant === 'giggle-cover') ? (
                      <>
                        <path d="M66 77 Q73 68 80 77" stroke="#0F2020" strokeWidth="3" strokeLinecap="round" fill="none" />
                        <path d="M100 77 Q107 68 114 77" stroke="#0F2020" strokeWidth="3" strokeLinecap="round" fill="none" />
                      </>
                    ) : tapPhase === 'peek' && (tapVariant === 'palms-peek' || tapVariant === 'sleeve-paws') ? (
                      <>
                        <ellipse cx="73" cy="76" rx="7" ry="8.2" fill="#FFFDF7" stroke="#0F2020" strokeWidth="1.5" />
                        <g ref={pupilsGroupRef} className="rig-pupils" style={{ transformOrigin: '90px 76px' }}>
                          <ellipse cx="73" cy="76" rx="5.1" ry="6.2" fill="#18262B" />
                          <circle cx="71.2" cy="73.5" r="2" fill="#FBF5E6" />
                        </g>
                        <path d="M100 77 Q107 71 114 77" stroke="#0F2020" strokeWidth="2.8" strokeLinecap="round" fill="none" />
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
                        <ellipse cx="73" cy="76" rx="7" ry="8.2" fill="#FFFDF7" stroke="#0F2020" strokeWidth="1.5" />
                        <ellipse cx="107" cy="76" rx="7" ry="8.2" fill="#FFFDF7" stroke="#0F2020" strokeWidth="1.5" />
                        <g ref={pupilsGroupRef} className="rig-pupils" style={{ transformOrigin: '90px 76px' }}>
                          <ellipse cx="73" cy="76" rx="5.1" ry="6.2" fill="#18262B" />
                          <ellipse cx="107" cy="76" rx="5.1" ry="6.2" fill="#18262B" />
                          <circle cx="71.2" cy="73.5" r="2" fill="#FBF5E6" />
                          <circle cx="105.2" cy="73.5" r="2" fill="#FBF5E6" />
                        </g>
                      </>
                    )}
                  </g>

                  {/* Teary shimmer */}
                  {isTeary && !isHidingOrPeeking && (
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
                    ) : isNervous || isTeary || isHidingOrPeeking ? (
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

                  {/* Mouth: half-smile on recover, calm sing-along during highlight, closed in gaps */}
                  <g
                    className={`rig-mouth ${isSinging ? 'chibi-mouth--singing' : ''}`}
                    style={{ transformOrigin: '90px 93px' }}
                  >
                    {tapPhase === 'recover' ? (
                      <path d="M84 92 Q91 96 97 90" stroke="#0F2020" strokeWidth="2.3" strokeLinecap="round" fill="none" />
                    ) : tapPhase === 'anticipate' ? (
                      <ellipse cx="90" cy="93" rx="3.2" ry="2.4" fill="#E38B92" stroke="#0F2020" strokeWidth="1.8" />
                    ) : isLaughing ? (
                      <path d="M81 90 Q90 101 99 90 Z" fill="#E88B98" stroke="#0F2020" strokeWidth="2.1" strokeLinejoin="round" />
                    ) : isSinging ? (
                      <ellipse cx="90" cy="93" rx="4.2" ry="2.9" fill="#E38B92" stroke="#0F2020" strokeWidth="1.9" />
                    ) : isNervous || isTeary ? (
                      <path d="M84 93 Q90 90 96 93" stroke="#0F2020" strokeWidth="2.3" strokeLinecap="round" fill="none" />
                    ) : isBow ? (
                      <ellipse cx="90" cy="93" rx="2.8" ry="1.8" fill="#E38B92" stroke="#0F2020" strokeWidth="1.8" />
                    ) : (
                      <path d="M84 92 Q90 96 96 92" stroke="#0F2020" strokeWidth="2.3" strokeLinecap="round" fill="none" />
                    )}
                  </g>

                  {/* Sweat drop + steam puff (shown during shy tap reaction or nervous mood) */}
                  {(isNervous || isHidingOrPeeking || tapPhase === 'anticipate') && (
                    <path
                      d="M124 58 C127 64, 128 68, 124 71 C120 71, 120 64, 124 58 Z"
                      fill="#B9A7D6"
                      stroke="#0F2020"
                      strokeWidth="1.6"
                    />
                  )}
                  {(isHidingOrPeeking || tapPhase === 'anticipate') && (
                    <path
                      className="chibi-steam-puff"
                      d="M84 20 Q80 12 87 8 Q94 11 92 18 M98 19 Q95 11 102 7"
                      stroke="#F2C6CF"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      fill="none"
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
                  </g>
                </g>

                {/* Articulated Left Arm + Sleeve + Forearm + Hand (in front of head so hands cover face cleanly!) */}
                <g
                  className="rig-left-upper-arm"
                  style={{
                    transformOrigin: '64px 118px',
                    transform: lUpperPose,
                    transition: compact && !isTapActive
                      ? 'none'
                      : `transform ${tapPhase === 'recover' ? '0.45s ease-out' : '0.32s cubic-bezier(0.34, 1.4, 0.64, 1)'}`,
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
                      transform: lForePose,
                      transition: compact && !isTapActive
                        ? 'none'
                        : `transform ${tapPhase === 'recover' ? '0.45s ease-out' : '0.32s cubic-bezier(0.34, 1.4, 0.64, 1)'}`,
                    }}
                  >
                    <path
                      className="rig-left-sleeve"
                      d={isSleevePaws ? 'M51 134 L46 155 L60 155 L61 136 Z' : 'M52 134 L48 148 L59 149 L61 136 Z'}
                      fill="#A9BFA0"
                      stroke="#0F2020"
                      strokeWidth="2.1"
                      strokeLinejoin="round"
                    />
                    {!isSleevePaws && (
                      <>
                        <ellipse
                          className="rig-left-hand"
                          cx="53"
                          cy="151"
                          rx={isPalmsOnFace ? '8.5' : '6.4'}
                          ry={isPalmsOnFace ? '9.8' : '6.4'}
                          fill="#FFE6D5"
                          stroke="#0F2020"
                          strokeWidth="2.1"
                        />
                        {isPalmsOnFace && (
                          <path
                            d="M50 144 L50 154 M54 143 L54 155"
                            stroke="#D9A890"
                            strokeWidth="1.2"
                            strokeLinecap="round"
                          />
                        )}
                      </>
                    )}
                  </g>
                </g>

                {/* Articulated Right Arm + Sleeve + Forearm + Hand */}
                <g
                  className="rig-right-upper-arm"
                  style={{
                    transformOrigin: '116px 118px',
                    transform: rUpperPose,
                    transition: compact && !isTapActive
                      ? 'none'
                      : `transform ${tapPhase === 'recover' ? '0.45s ease-out' : '0.32s cubic-bezier(0.34, 1.4, 0.64, 1)'}`,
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
                      transform: rForePose,
                      transition: compact && !isTapActive
                        ? 'none'
                        : `transform ${tapPhase === 'recover' ? '0.45s ease-out' : '0.32s cubic-bezier(0.34, 1.4, 0.64, 1)'}`,
                    }}
                  >
                    <path
                      className="rig-right-sleeve"
                      d={isSleevePaws ? 'M129 134 L134 155 L120 155 L119 136 Z' : 'M128 134 L132 148 L121 149 L119 136 Z'}
                      fill="#A9BFA0"
                      stroke="#0F2020"
                      strokeWidth="2.1"
                      strokeLinejoin="round"
                    />
                    {!isSleevePaws && (
                      <>
                        <ellipse
                          className="rig-right-hand"
                          cx="127"
                          cy="151"
                          rx={isPalmsOnFace ? '8.5' : '6.4'}
                          ry={isPalmsOnFace ? '9.8' : '6.4'}
                          fill="#FFE6D5"
                          stroke="#0F2020"
                          strokeWidth="2.1"
                        />
                        {isPalmsOnFace && (
                          <path
                            d="M126 143 L126 155 M130 144 L130 154"
                            stroke="#D9A890"
                            strokeWidth="1.2"
                            strokeLinecap="round"
                          />
                        )}
                      </>
                    )}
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
