import { useEffect, useRef, useState, useCallback } from 'react';
import { getSorryCurrentTime } from '../../audio/audioDirector';
import { findActiveLineIndex, parseLrc } from './lrcParser';
import { buildDefaultMoodTimeline, loadMoodTimeline, resolveMoodAtTime } from './moods';

/**
 * rAF-driven Lyrics & Mood Synchronization Engine.
 * Reads audio.currentTime (or dev-only mock clock when active) on every animation frame,
 * keeping pause, resume, seek, and stalls strictly in sync without setTimeout drift.
 */
export function useLyricsEngine(song, isPlaying, actualDuration) {
  const effectiveDuration = actualDuration || song?.fallbackDuration || 180;
  const [lrcState, setLrcState] = useState({
    lines: [],
    isPlaceholder: false,
    hasWordTimings: false,
    loadedForSongId: null,
  });
  const [moodTimeline, setMoodTimeline] = useState(() =>
    buildDefaultMoodTimeline(song?.startTime || 40, effectiveDuration)
  );
  const [frameState, setFrameState] = useState(() => ({
    currentTime: song?.startTime || 40,
    activeIndex: -1,
    lineProgress: 0,
    activeWordIndex: -1,
    songProgress: 0,
    lyricsFinished: false,
    mood: resolveMoodAtTime(null, song?.startTime || 40),
  }));

  // Dev-only mock clock state (starts at song's start offset so visuals can be tested without real LRC/audio)
  const [mockClockEnabled, setMockClockEnabled] = useState(false);
  const [mockPlaying, setMockPlaying] = useState(false);
  const mockTimeRef = useRef(song?.startTime || 40);
  const mockLastTickRef = useRef(null);

  const lrcRef = useRef(lrcState);
  const moodTimelineRef = useRef(moodTimeline);
  const lastEmitRef = useRef({ activeIndex: -2, activeWordIndex: -2, moodId: '', bucketTime: -1 });

  useEffect(() => {
    lrcRef.current = lrcState;
  }, [lrcState]);

  useEffect(() => {
    moodTimelineRef.current = moodTimeline;
  }, [moodTimeline]);

  const songId = song?.id;
  const songLrcSrc = song?.lrcSrc;
  const songMoodsSrc = song?.moodsSrc;
  const songStartTime = song?.startTime || 0;
  const songFallbackDuration = song?.fallbackDuration || 180;

  // Lazy-load ONLY the chosen song's LRC once per song
  useEffect(() => {
    if (!songId || !songLrcSrc) return undefined;
    let cancelled = false;

    mockTimeRef.current = songStartTime;

    fetch(songLrcSrc)
      .then((res) => (res.ok ? res.text() : ''))
      .then((text) => {
        if (cancelled) return;
        const parsed = parseLrc(text, { startOffset: songStartTime });
        setLrcState({
          lines: parsed.lines,
          isPlaceholder: parsed.isPlaceholder,
          hasWordTimings: parsed.hasWordTimings,
          loadedForSongId: songId,
        });
      })
      .catch(() => {
        if (cancelled) return;
        setLrcState({
          lines: [],
          isPlaceholder: true,
          hasWordTimings: false,
          loadedForSongId: songId,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [songId, songLrcSrc, songStartTime]);

  // Lazy-load optional mood sidecar once per song
  useEffect(() => {
    if (!songId) return undefined;
    let cancelled = false;

    loadMoodTimeline(songMoodsSrc, songStartTime, songFallbackDuration).then((timeline) => {
      if (!cancelled) {
        setMoodTimeline(timeline);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [songId, songMoodsSrc, songStartTime, songFallbackDuration]);

  // RequestAnimationFrame loop
  useEffect(() => {
    if (!song) return undefined;
    let rafId = null;

    const tick = (now) => {
      if (document.hidden) {
        mockLastTickRef.current = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      let currentTime;
      if (import.meta.env.DEV && mockClockEnabled) {
        if (mockPlaying && mockLastTickRef.current !== null) {
          const dt = Math.min(0.1, (now - mockLastTickRef.current) / 1000);
          mockTimeRef.current += dt;
        }
        mockLastTickRef.current = now;
        currentTime = mockTimeRef.current;
      } else {
        mockLastTickRef.current = null;
        currentTime = getSorryCurrentTime();
      }

      const { lines } = lrcRef.current;
      const activeIndex = findActiveLineIndex(lines, currentTime);
      const activeLine = activeIndex >= 0 ? lines[activeIndex] : null;

      let lineProgress = 0;
      let activeWordIndex = -1;

      if (activeLine) {
        const lineSpan = Math.max(0.4, activeLine.endTime - activeLine.time);
        lineProgress = Math.min(1, Math.max(0, (currentTime - activeLine.time) / lineSpan));

        if (activeLine.hasWordTimings && activeLine.words.length > 0) {
          for (let w = 0; w < activeLine.words.length; w += 1) {
            if (activeLine.words[w].time !== null && activeLine.words[w].time <= currentTime) {
              activeWordIndex = w;
            }
          }
        } else if (activeLine.words.length > 0) {
          activeWordIndex = Math.min(
            activeLine.words.length - 1,
            Math.floor(lineProgress * activeLine.words.length)
          );
        }
      }

      const totalDuration = Math.max(song.startTime + 30, effectiveDuration);
      const songProgress = Math.min(
        1,
        Math.max(0, (currentTime - song.startTime) / (totalDuration - song.startTime))
      );

      const lastLine = lines.length > 0 ? lines[lines.length - 1] : null;
      const lyricsFinished = Boolean(
        lastLine && currentTime > lastLine.endTime + 1.5
      );

      const mood = resolveMoodAtTime(moodTimelineRef.current, currentTime);
      const bucketTime = Math.floor(currentTime * 15); // ~66ms cadence for smooth karaoke/progress updates

      if (
        lastEmitRef.current.activeIndex !== activeIndex ||
        lastEmitRef.current.activeWordIndex !== activeWordIndex ||
        lastEmitRef.current.moodId !== mood.id ||
        lastEmitRef.current.bucketTime !== bucketTime
      ) {
        lastEmitRef.current = {
          activeIndex,
          activeWordIndex,
          moodId: mood.id,
          bucketTime,
        };
        setFrameState({
          currentTime,
          activeIndex,
          lineProgress,
          activeWordIndex,
          songProgress,
          lyricsFinished,
          mood,
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [song, isPlaying, effectiveDuration, mockClockEnabled, mockPlaying]);

  const toggleMockClock = useCallback(() => {
    if (!import.meta.env.DEV) return;
    setMockClockEnabled((prev) => {
      const next = !prev;
      if (next && song) {
        mockTimeRef.current = song.startTime;
        setMockPlaying(true);
      } else {
        setMockPlaying(false);
      }
      return next;
    });
  }, [song]);

  const toggleMockPlay = useCallback(() => {
    if (!import.meta.env.DEV) return;
    setMockPlaying((prev) => !prev);
  }, []);

  const seekMockClock = useCallback((timeSec) => {
    if (!import.meta.env.DEV) return;
    mockTimeRef.current = Math.max(0, timeSec);
    lastEmitRef.current.bucketTime = -1;
  }, []);

  const activeIndex = frameState.activeIndex;
  const lines = lrcState.lines;

  return {
    ...frameState,
    lines,
    isPlaceholder: lrcState.isPlaceholder,
    prevLines: activeIndex > 0 ? lines.slice(Math.max(0, activeIndex - 2), activeIndex) : [],
    activeLine: activeIndex >= 0 ? lines[activeIndex] : null,
    nextLine: activeIndex + 1 < lines.length ? lines[activeIndex + 1] : (activeIndex === -1 && lines.length > 0 ? lines[0] : null),
    mockClockEnabled,
    mockPlaying,
    toggleMockClock,
    toggleMockPlay,
    seekMockClock,
  };
}
