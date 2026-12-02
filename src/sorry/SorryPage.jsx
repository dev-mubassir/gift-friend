import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ChevronDown } from 'lucide-react';
import './sorry.css';
import {
  playSorry,
  predictSorryDecision,
  restartSorryFromOffset,
  stopSorry,
  subscribeSorryAudio,
  toggleMuteSorry,
  togglePlaySorry,
} from '../audio/audioDirector';
import { useWordsEngine } from './words/useWordsEngine';
import { SORRY_COPY } from './copy';
import NightSkyBackdrop from './components/NightSkyBackdrop';
import ChibiCharacter from './components/ChibiCharacter';
import WordsStage from './components/WordsStage';
import SongExtras from './components/SongExtras';
import SorryLetter from './components/SorryLetter';
import SorryPlayerCapsule from './components/SorryPlayerCapsule';

/**
 * "Dil se Maafi" — Code-split continuous native-scroll Sorry Experience
 * Loaded dynamically only when secret code 1212 is entered.
 */
export default function SorryPage({ transitionOrigin, onBackToWelcome }) {
  const [audioSnap, setAudioSnap] = useState({
    activeSong: null,
    isPlaying: false,
    isMuted: false,
    needsTapToPlay: false,
    needsContinuePill: false,
    duration: 0,
    loopCount: 0,
  });
  const [fallbackSong] = useState(() => predictSorryDecision().song);
  const [showCurtains, setShowCurtains] = useState(true);
  const [impactTick, setImpactTick] = useState(1);
  const [shakeActive, setShakeActive] = useState(false);
  const [inLetterZone, setInLetterZone] = useState(false);
  const [chapterMood, setChapterMood] = useState(null);
  const [devPanelOpen, setDevPanelOpen] = useState(false);
  const [debugMoodOverride, setDebugMoodOverride] = useState(null);
  const [debugGestureOverride, setDebugGestureOverride] = useState(null);
  const [isDebugMoods] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get('debug') === 'moods';
    } catch {
      return false;
    }
  });

  const progressBarRef = useRef(null);
  const heroChibiRef = useRef(null);
  const stickyChibiRef = useRef(null);
  const heroSentinelRef = useRef(null);
  const chapterMapRef = useRef(new Map());
  const closingElRef = useRef(null);
  const prevMoodRef = useRef(null);
  const wakeLockRef = useRef(null);

  useEffect(() => {
    return subscribeSorryAudio((snap) => {
      setAudioSnap(snap);
    });
  }, []);

  const activeSong = audioSnap.activeSong || fallbackSong;
  const theme = activeSong?.theme || 'teal-lanterns';

  // Apply native html scroll-snap class & meta theme-color
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('sorry-html-scroll');

    const meta = document.querySelector('meta[name="theme-color"]');
    const prevColor = meta?.getAttribute('content') || '#F7F3E8';
    if (meta) {
      meta.setAttribute('content', theme === 'golden-dusk' ? '#1B1E36' : '#0E2B2B');
    }

    return () => {
      html.classList.remove('sorry-html-scroll');
      if (meta) {
        meta.setAttribute('content', prevColor);
      }
    };
  }, [theme]);

  // Remove entrance curtains after animation finishes
  useEffect(() => {
    const timer = window.setTimeout(() => setShowCurtains(false), 1150);
    return () => window.clearTimeout(timer);
  }, []);

  // Screen Wake Lock API while playing
  useEffect(() => {
    let released = false;

    const acquireWakeLock = async () => {
      try {
        if ('wakeLock' in navigator && audioSnap.isPlaying && !document.hidden) {
          if (!wakeLockRef.current) {
            wakeLockRef.current = await navigator.wakeLock.request('screen');
            wakeLockRef.current.addEventListener('release', () => {
              wakeLockRef.current = null;
            });
          }
        }
      } catch {
        // Ignore if unsupported
      }
    };

    const releaseWakeLock = async () => {
      try {
        if (wakeLockRef.current) {
          await wakeLockRef.current.release();
          wakeLockRef.current = null;
        }
      } catch {
        wakeLockRef.current = null;
      }
    };

    if (audioSnap.isPlaying) {
      acquireWakeLock();
    } else {
      releaseWakeLock();
    }

    const onVisibilityChange = () => {
      if (!released && !document.hidden && audioSnap.isPlaying) {
        acquireWakeLock();
      } else if (document.hidden) {
        releaseWakeLock();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      released = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      releaseWakeLock();
    };
  }, [audioSnap.isPlaying]);

  const words = useWordsEngine(
    activeSong,
    audioSnap.isPlaying,
    audioSnap.duration || activeSong?.fallbackDuration,
    audioSnap.loopCount,
    progressBarRef
  );

  // Replay entrance impact pulse whenever song loops back to start offset
  useEffect(() => {
    if (audioSnap.loopCount > 0) {
      const t = window.setTimeout(() => setImpactTick((v) => v + 1), 0);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [audioSnap.loopCount]);

  // ONE shared IntersectionObserver for hero-to-ribbon collapse, chapter reveals (direct class toggle), and chapter mood sync
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        let nextChapterMood = null;

        for (const entry of entries) {
          const target = entry.target;
          if (target === heroSentinelRef.current) {
            const scrolledPast = !entry.isIntersecting && entry.boundingClientRect.top < 80;
            setInLetterZone(scrolledPast);
            if (entry.isIntersecting) {
              setChapterMood(null);
            }
          } else {
            const id = target.getAttribute('data-chapter-id');
            const mood = target.getAttribute('data-chapter-mood');
            if (entry.isIntersecting) {
              if (id && id !== 'closing' && !target.classList.contains('is-visible')) {
                target.classList.add('is-visible');
              }
              if (mood) {
                nextChapterMood = mood;
              }
            }
          }
        }

        if (nextChapterMood) {
          setChapterMood(nextChapterMood);
        }
      },
      { threshold: [0.05, 0.32] }
    );

    if (heroSentinelRef.current) observer.observe(heroSentinelRef.current);
    chapterMapRef.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    if (closingElRef.current) observer.observe(closingElRef.current);

    return () => observer.disconnect();
  }, []);

  const registerChapterRef = useCallback((id, el) => {
    if (el) chapterMapRef.current.set(id, el);
    else chapterMapRef.current.delete(id);
  }, []);

  const registerClosingRef = useCallback((el) => {
    closingElRef.current = el;
  }, []);

  // Effective character mood: debug override > chapter in view during Letter stage > song words mood
  const effectiveMoodId = debugMoodOverride || (inLetterZone && chapterMood ? chapterMood : words.moodId);
  const effectiveGesture = debugGestureOverride || (inLetterZone && chapterMood ? null : words.gesture);

  const handleDotXChange = useCallback((normX) => {
    if (!inLetterZone) {
      heroChibiRef.current?.setGaze(normX);
    } else {
      stickyChibiRef.current?.setGaze(normX);
    }
  }, [inLetterZone]);

  // Trigger manga speed-lines & subtle beat shake on Screen 1 mood shifts (skip heavy full-screen effects while scrolling chapters)
  useEffect(() => {
    if (!effectiveMoodId) return undefined;
    if (prevMoodRef.current && prevMoodRef.current !== effectiveMoodId) {
      prevMoodRef.current = effectiveMoodId;
      if (!inLetterZone) {
        const t1 = window.setTimeout(() => {
          setImpactTick((t) => t + 1);
          if (effectiveMoodId === 'sorry-bow' || effectiveMoodId === 'determined') {
            setShakeActive(true);
          }
        }, 0);
        const t2 = window.setTimeout(() => setShakeActive(false), 380);
        return () => {
          window.clearTimeout(t1);
          window.clearTimeout(t2);
        };
      }
    }
    prevMoodRef.current = effectiveMoodId;
    return undefined;
  }, [effectiveMoodId, inLetterZone]);

  const handleScrollToLetter = () => {
    const el = document.getElementById('sorry-letter-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleReplay = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    restartSorryFromOffset();
    setImpactTick((t) => t + 1);
  }, []);

  const handleBack = useCallback(() => {
    stopSorry();
    onBackToWelcome?.();
  }, [onBackToWelcome]);

  const revealX = transitionOrigin?.x ? `${transitionOrigin.x}px` : '50%';
  const revealY = transitionOrigin?.y ? `${transitionOrigin.y}px` : '60%';

  return (
    <div
      className="sorry-root is-entering"
      data-sorry-theme={theme}
      style={{
        '--reveal-x': revealX,
        '--reveal-y': revealY,
      }}
    >
      {/* Night-sky curtains on entrance */}
      {showCurtains && (
        <>
          <div className="sorry-curtain-left" aria-hidden="true" />
          <div className="sorry-curtain-right" aria-hidden="true" />
        </>
      )}

      {/* Dual-theme Night Backdrop */}
      <NightSkyBackdrop theme={theme} moodId={effectiveMoodId} />

      {/* Manga Radial Impact Lines & Speed Lines */}
      <div key={`impact-${impactTick}`} className="sorry-impact-burst" aria-hidden="true" />
      {impactTick > 1 && <div key={`speed-${impactTick}`} className="sorry-speed-lines" aria-hidden="true" />}

      {/* Thin top progress thread */}
      <div className="sorry-progress-thread-track" aria-hidden="true">
        <div
          ref={progressBarRef}
          className="sorry-progress-thread-fill"
          style={{ transform: 'scaleX(0.02)' }}
        />
      </div>

      {/* Dev-only Mock Clock bar (stripped completely in production builds) */}
      {import.meta.env.DEV && (
        <div
          style={{
            position: 'fixed',
            top: '12px',
            left: '12px',
            zIndex: 70,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: '6px',
          }}
        >
          <button
            type="button"
            onClick={() => setDevPanelOpen((v) => !v)}
            style={{
              minHeight: '34px',
              padding: '4px 10px',
              borderRadius: '9999px',
              background: '#0E2B2B',
              border: '1px solid rgba(232, 182, 92, 0.5)',
              color: '#E8B65C',
              fontSize: '0.72rem',
              fontWeight: 600,
            }}
          >
            {devPanelOpen ? '× Dev Clock' : `⏱ ${words.currentTime.toFixed(1)}s`}
          </button>

          {devPanelOpen && (
            <div
              style={{
                background: '#0E2B2B',
                border: '1px solid rgba(232, 182, 92, 0.6)',
                borderRadius: '14px',
                padding: '10px 12px',
                width: '240px',
                fontSize: '0.75rem',
                color: '#FBF5E6',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Mock Clock ({words.startOffset}s+)</span>
                <button
                  type="button"
                  onClick={words.toggleMockClock}
                  style={{
                    padding: '3px 8px',
                    borderRadius: '8px',
                    background: words.mockClockEnabled ? '#E8B65C' : 'rgba(255,255,255,0.12)',
                    color: words.mockClockEnabled ? '#0E2B2B' : '#FBF5E6',
                    fontWeight: 600,
                  }}
                >
                  {words.mockClockEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              {words.mockClockEnabled && (
                <>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      onClick={words.toggleMockPlay}
                      style={{
                        flex: 1,
                        padding: '4px',
                        borderRadius: '8px',
                        background: 'rgba(232, 182, 92, 0.22)',
                        color: '#E8B65C',
                      }}
                    >
                      {words.mockPlaying ? 'Pause Mock' : 'Run Mock'}
                    </button>
                    <button
                      type="button"
                      onClick={() => words.seekMockClock(words.startOffset)}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '8px',
                        background: 'rgba(255,255,255,0.12)',
                        color: '#FBF5E6',
                      }}
                    >
                      Reset
                    </button>
                  </div>
                  <input
                    type="range"
                    min={words.startOffset}
                    max={words.duration}
                    step={0.5}
                    value={words.currentTime}
                    onChange={(e) => words.seekMockClock(Number(e.target.value))}
                    aria-label="Mock clock seek"
                  />
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Debug Moods & Gestures bar (visible ONLY with ?debug=moods, never writes sorry_state) */}
      {isDebugMoods && (
        <div
          data-testid="debug-moods-bar"
          style={{
            position: 'fixed',
            top: 'calc(8px + env(safe-area-inset-top, 0px))',
            left: '8px',
            right: '8px',
            zIndex: 75,
            display: 'flex',
            flexWrap: 'wrap',
            gap: '4px',
            justifyContent: 'center',
            pointerEvents: 'auto',
          }}
        >
          {[
            { label: 'nervous', m: 'nervous', g: 'nervous' },
            { label: 'sorry', m: 'sorry-bow', g: 'sorry' },
            { label: 'teary', m: 'teary', g: 'teary' },
            { label: 'sheepish', m: 'nervous', g: 'sheepish' },
            { label: 'hopeful', m: 'hopeful', g: 'hopeful' },
            { label: 'shy', m: 'blush', g: 'shy' },
            { label: 'determined', m: 'determined', g: 'determined' },
            { label: 'relieved', m: 'relieved-smile', g: 'relieved' },
            { label: 'laughing', m: 'laughing', g: 'laughing' },
            { label: 'sincere', m: 'hopeful', g: 'sincere' },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setDebugMoodOverride(item.m);
                setDebugGestureOverride(item.g);
              }}
              style={{
                padding: '3px 7px',
                borderRadius: '9999px',
                background: debugGestureOverride === item.g ? '#E8B65C' : 'rgba(14, 43, 43, 0.92)',
                color: debugGestureOverride === item.g ? '#0E2B2B' : '#FBF5E6',
                border: '1px solid rgba(232, 182, 92, 0.55)',
                fontSize: '0.66rem',
                fontWeight: 600,
              }}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => heroChibiRef.current?.triggerShyPeek()}
            style={{
              padding: '3px 7px',
              borderRadius: '9999px',
              background: '#B9A7D6',
              color: '#0E2B2B',
              fontSize: '0.66rem',
              fontWeight: 700,
            }}
          >
            shy-peek
          </button>
          <button
            type="button"
            onClick={() => {
              setImpactTick((t) => t + 1);
              heroChibiRef.current?.triggerImpact();
            }}
            style={{
              padding: '3px 7px',
              borderRadius: '9999px',
              background: '#F2C6CF',
              color: '#0E2B2B',
              fontSize: '0.66rem',
              fontWeight: 700,
            }}
          >
            impact
          </button>
          <button
            type="button"
            onClick={() => {
              if (inLetterZone) {
                stickyChibiRef.current?.triggerTap();
              } else {
                heroChibiRef.current?.triggerTap();
              }
            }}
            style={{
              padding: '3px 7px',
              borderRadius: '9999px',
              background: '#A9BFA0',
              color: '#0E2B2B',
              fontSize: '0.66rem',
              fontWeight: 700,
            }}
          >
            tap
          </button>
        </div>
      )}

      {/* Continuous Native Vertical Flow */}
      <main className="sorry-flow">
        {/* Screen 1: Big Synced Words + Chibi Boy + Progress Extras */}
        <section
          ref={heroSentinelRef}
          className={`sorry-hero-stage ${shakeActive && !inLetterZone ? 'sorry-screen-shake' : ''}`}
          aria-label="Synced words stage"
        >
          <div style={{ textAlign: 'center', paddingTop: '4px' }}>
            <span
              className="sorry-font-hand"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 14px',
                borderRadius: '9999px',
                background: 'rgba(14, 43, 43, 0.65)',
                border: '1px solid rgba(232, 182, 92, 0.4)',
                color: '#E8B65C',
                fontSize: '0.92rem',
              }}
            >
              <span>{SORRY_COPY.headerBadge}</span>
              <span style={{ opacity: 0.65 }}>·</span>
              <span style={{ fontSize: '0.78rem', opacity: 0.9 }}>{words.moodInfo?.stageLabel}</span>
            </span>
          </div>

          <ChibiCharacter
            ref={heroChibiRef}
            moodId={debugMoodOverride || words.moodId}
            gesture={debugGestureOverride || words.gesture}
            fx={words.fx}
            isHighlighting={words.isHighlighting}
            compact={false}
          />

          <WordsStage
            prevLines={words.prevLines}
            activeLine={words.activeLine}
            nextLine={words.nextLine}
            activeIndex={words.activeIndex}
            moodInfo={words.moodInfo}
            subscribeFrame={words.subscribeFrame}
            onDotXChange={handleDotXChange}
            isVisible={!inLetterZone}
          />

          <SongExtras songProgress={words.songProgress} moodId={words.moodId} theme={theme} />

          <div style={{ textAlign: 'center', marginTop: '10px', paddingRight: '96px', paddingLeft: '8px' }}>
            <button
              type="button"
              onClick={handleScrollToLetter}
              style={{
                minHeight: '44px',
                padding: '8px 14px',
                borderRadius: '9999px',
                background: 'rgba(14, 43, 43, 0.55)',
                border: '1px solid rgba(251, 245, 230, 0.24)',
                color: '#FBF5E6',
                fontSize: '0.74rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>{SORRY_COPY.swipeHint}</span>
              <ChevronDown size={14} color="#E8B65C" />
            </button>
          </div>
        </section>

        {/* Stage 2: Sticky Synced Words Ribbon + Sticky Chibi Character + 7 Letter Chapters */}
        <section aria-label="Letter chapters container" style={{ position: 'relative' }}>
          <div
            className={`sorry-sticky-dock theme-${theme}`}
            aria-label="Sticky synced words and companion"
            style={{
              opacity: inLetterZone ? 1 : 0.94,
              transform: inLetterZone ? 'translateY(0)' : 'translateY(2px)',
            }}
          >
            <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
              <span
                className="sorry-font-hand"
                style={{
                  display: 'inline-block',
                  fontSize: '0.72rem',
                  color: '#E8B65C',
                  marginBottom: '2px',
                }}
              >
                {words.moodInfo?.stageLabel} · {activeSong?.title}
              </span>
              <p
                className="sorry-font-lyric"
                style={{
                  fontStyle: 'italic',
                  fontWeight: 600,
                  fontSize: '0.98rem',
                  lineHeight: 1.28,
                  color: '#FBF5E6',
                  overflow: 'hidden',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                }}
              >
                {words.activeLine?.text}
              </p>
            </div>

            <ChibiCharacter
              ref={stickyChibiRef}
              moodId={effectiveMoodId}
              gesture={effectiveGesture}
              fx={words.fx}
              isHighlighting={words.isHighlighting}
              compact={true}
            />
          </div>

          <SorryLetter
            registerChapterRef={registerChapterRef}
            registerClosingRef={registerClosingRef}
            onReplay={handleReplay}
            onBack={handleBack}
            theme={theme}
          />
        </section>
      </main>

      <SorryPlayerCapsule
        isPlaying={audioSnap.isPlaying}
        isMuted={audioSnap.isMuted}
        needsTapToPlay={audioSnap.needsTapToPlay}
        needsContinuePill={audioSnap.needsContinuePill}
        onTogglePlay={togglePlaySorry}
        onToggleMute={toggleMuteSorry}
        onTapToPlay={playSorry}
      />
    </div>
  );
}
