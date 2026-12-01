import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ChevronDown } from 'lucide-react';
import './sorry.css';
import {
  fadeOutSorry,
  playSorry,
  resolveSorrySong,
  restartSorryFromOffset,
  stopSorry,
  subscribeSorryAudio,
  toggleMuteSorry,
  togglePlaySorry,
} from '../audio/audioDirector';
import { useLyricsEngine } from './lyrics/useLyricsEngine';
import { SORRY_COPY } from './copy';
import NightSkyBackdrop from './components/NightSkyBackdrop';
import ChibiCharacter from './components/ChibiCharacter';
import LyricsStage from './components/LyricsStage';
import SongExtras from './components/SongExtras';
import SorryLetter from './components/SorryLetter';
import SorryPlayerCapsule from './components/SorryPlayerCapsule';

/**
 * "Dil se Maafi" — Code-split Sorry Experience
 * Loaded dynamically only when secret code 1212 is entered.
 */
export default function SorryPage({ transitionOrigin, onBackToWelcome }) {
  const [audioSnap, setAudioSnap] = useState({
    activeSong: null,
    isPlaying: false,
    isMuted: false,
    needsTapToPlay: false,
    duration: 0,
  });
  const [song] = useState(() => resolveSorrySong());
  const [showCurtains, setShowCurtains] = useState(true);
  const [impactTick, setImpactTick] = useState(1);
  const [shakeActive, setShakeActive] = useState(false);
  const [devPanelOpen, setDevPanelOpen] = useState(false);

  const scrollContainerRef = useRef(null);
  const prevMoodIdRef = useRef(null);
  const wakeLockRef = useRef(null);

  // Subscribe to single audio director
  useEffect(() => {
    const unsub = subscribeSorryAudio((snap) => {
      setAudioSnap(snap);
    });
    return unsub;
  }, []);

  // Update <meta name="theme-color"> to night-sky indigo while active
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    const prevColor = meta?.getAttribute('content') || '#F7F3E8';
    if (meta) {
      meta.setAttribute('content', '#0D1021');
    }
    return () => {
      if (meta) {
        meta.setAttribute('content', prevColor);
      }
    };
  }, []);

  // Hide entrance curtains after animation completes
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowCurtains(false);
    }, 1200);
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
        // Gracefully ignore if unsupported or battery saver blocks Wake Lock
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

  const activeSong = audioSnap.activeSong || song;
  const lyrics = useLyricsEngine(
    activeSong,
    audioSnap.isPlaying,
    audioSnap.duration || activeSong?.fallbackDuration
  );

  // Trigger manga speed-lines & subtle beat shake when mood shifts
  useEffect(() => {
    const nextMoodId = lyrics.mood?.id;
    if (!nextMoodId) return undefined;
    if (prevMoodIdRef.current && prevMoodIdRef.current !== nextMoodId) {
      prevMoodIdRef.current = nextMoodId;
      const startTimer = window.setTimeout(() => {
        setImpactTick((t) => t + 1);
        if (nextMoodId === 'sorry-bow' || nextMoodId === 'determined') {
          setShakeActive(true);
        }
      }, 0);
      const endTimer = window.setTimeout(() => setShakeActive(false), 420);
      return () => {
        window.clearTimeout(startTimer);
        window.clearTimeout(endTimer);
      };
    }
    prevMoodIdRef.current = nextMoodId;
    return undefined;
  }, [lyrics.mood?.id]);

  const handleScrollToLetter = () => {
    const el = document.getElementById('sorry-letter-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleReplay = useCallback(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    restartSorryFromOffset();
    setImpactTick((t) => t + 1);
  }, []);

  const handleReachClosing = useCallback(() => {
    fadeOutSorry(2200);
  }, []);

  const handleBack = useCallback(() => {
    stopSorry();
    onBackToWelcome?.();
  }, [onBackToWelcome]);

  const revealX = transitionOrigin?.x ? `${transitionOrigin.x}px` : '50%';
  const revealY = transitionOrigin?.y ? `${transitionOrigin.y}px` : '60%';

  return (
    <div
      className={`sorry-root is-entering ${shakeActive ? 'sorry-screen-shake' : ''}`}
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

      {/* Animated Night Sky + Lanterns + Fireflies + Stars */}
      <NightSkyBackdrop mood={lyrics.mood} />

      {/* Manga Radial Impact Lines & Speed Lines on entrance / mood shift */}
      <div key={`impact-${impactTick}`} className="sorry-impact-burst" aria-hidden="true" />
      {impactTick > 1 && <div key={`speed-${impactTick}`} className="sorry-speed-lines" aria-hidden="true" />}

      {/* Thin top progress thread */}
      <div className="sorry-progress-thread-track" aria-hidden="true">
        <div
          className="sorry-progress-thread-fill"
          style={{ transform: `scaleX(${Math.max(0.02, lyrics.songProgress)})` }}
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
              minHeight: '36px',
              padding: '4px 10px',
              borderRadius: '9999px',
              background: 'rgba(13, 16, 33, 0.85)',
              border: '1px solid rgba(252, 224, 155, 0.45)',
              color: '#FCE09B',
              fontSize: '0.72rem',
              fontWeight: 600,
            }}
          >
            {devPanelOpen ? '× Dev Clock' : `⏱ ${lyrics.currentTime.toFixed(1)}s`}
          </button>

          {devPanelOpen && (
            <div
              style={{
                background: 'rgba(13, 16, 33, 0.92)',
                border: '1px solid rgba(232, 185, 104, 0.5)',
                borderRadius: '14px',
                padding: '10px 12px',
                width: '240px',
                fontSize: '0.75rem',
                color: '#FBF6EC',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Mock Clock ({activeSong?.startTime}s+)</span>
                <button
                  type="button"
                  onClick={lyrics.toggleMockClock}
                  style={{
                    padding: '3px 8px',
                    borderRadius: '8px',
                    background: lyrics.mockClockEnabled ? '#E8B968' : 'rgba(255,255,255,0.12)',
                    color: lyrics.mockClockEnabled ? '#141528' : '#FBF6EC',
                    fontWeight: 600,
                  }}
                >
                  {lyrics.mockClockEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              {lyrics.mockClockEnabled && (
                <>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      onClick={lyrics.toggleMockPlay}
                      style={{
                        flex: 1,
                        padding: '4px',
                        borderRadius: '8px',
                        background: 'rgba(252, 224, 155, 0.2)',
                        color: '#FCE09B',
                      }}
                    >
                      {lyrics.mockPlaying ? 'Pause Mock' : 'Run Mock'}
                    </button>
                    <button
                      type="button"
                      onClick={() => lyrics.seekMockClock(activeSong?.startTime || 40)}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '8px',
                        background: 'rgba(255,255,255,0.12)',
                        color: '#FBF6EC',
                      }}
                    >
                      Reset
                    </button>
                  </div>
                  <input
                    type="range"
                    min={activeSong?.startTime || 0}
                    max={(activeSong?.fallbackDuration || 180)}
                    step={0.5}
                    value={lyrics.currentTime}
                    onChange={(e) => lyrics.seekMockClock(Number(e.target.value))}
                    aria-label="Mock clock seek"
                  />
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Main Scroll-Snap Container */}
      <div ref={scrollContainerRef} className="sorry-scroll-container">
        {/* Stage 1: Lyrics + Chibi Companion + Extras */}
        <section className="sorry-hero-stage" aria-label="Song and lyrics stage">
          {/* Top badge */}
          <div style={{ textAlign: 'center', paddingTop: '6px' }}>
            <span
              className="sorry-font-hand"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 14px',
                borderRadius: '9999px',
                background: 'rgba(13, 16, 33, 0.48)',
                border: '1px solid rgba(232, 185, 104, 0.35)',
                color: '#FCE09B',
                fontSize: '0.92rem',
              }}
            >
              <span>{SORRY_COPY.headerBadge}</span>
              <span style={{ opacity: 0.65 }}>·</span>
              <span style={{ fontSize: '0.78rem', opacity: 0.85 }}>{lyrics.mood?.label}</span>
            </span>
          </div>

          {/* Chibi Anime Character + Origami Sidekick */}
          <ChibiCharacter moodId={lyrics.mood?.id} />

          {/* Lyrics Stage (Star of the screen) */}
          <LyricsStage
            prevLines={lyrics.prevLines}
            activeLine={lyrics.activeLine}
            nextLine={lyrics.nextLine}
            activeIndex={lyrics.activeIndex}
            activeWordIndex={lyrics.activeWordIndex}
            lineProgress={lyrics.lineProgress}
            mood={lyrics.mood}
            isPlaceholder={lyrics.isPlaceholder}
            hasStarted={audioSnap.isPlaying || lyrics.mockPlaying}
          />

          {/* Progress-tied Extras: Kintsugi Heart + Chai + Paper Planes */}
          <SongExtras songProgress={lyrics.songProgress} moodId={lyrics.mood?.id} />

          {/* Swipe-up / Scroll prompt to Letter */}
          <div style={{ textAlign: 'center', marginTop: '10px' }}>
            <button
              type="button"
              onClick={handleScrollToLetter}
              style={{
                minHeight: '44px',
                padding: '8px 16px',
                borderRadius: '9999px',
                background: lyrics.lyricsFinished
                  ? 'rgba(232, 185, 104, 0.22)'
                  : 'rgba(13, 16, 33, 0.42)',
                border: `1px solid ${lyrics.lyricsFinished ? 'rgba(252, 224, 155, 0.65)' : 'rgba(251, 246, 236, 0.18)'}`,
                color: '#FBF6EC',
                fontSize: '0.78rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>{lyrics.lyricsFinished ? SORRY_COPY.lyricsCompleteHint : SORRY_COPY.swipeHint}</span>
              <ChevronDown size={15} color="#FCE09B" />
            </button>
          </div>
        </section>

        {/* Stage 2: Scroll-Snap Hinglish/Urdu Letter Cards */}
        <SorryLetter
          onReplay={handleReplay}
          onBack={handleBack}
          onReachClosing={handleReachClosing}
        />
      </div>

      {/* Floating Frosted Player Capsule + Tap-to-play fallback */}
      <SorryPlayerCapsule
        song={activeSong}
        isPlaying={audioSnap.isPlaying}
        isMuted={audioSnap.isMuted}
        needsTapToPlay={audioSnap.needsTapToPlay}
        onTogglePlay={togglePlaySorry}
        onToggleMute={toggleMuteSorry}
        onTapToPlay={playSorry}
      />
    </div>
  );
}
