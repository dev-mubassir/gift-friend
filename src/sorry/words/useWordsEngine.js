import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { getSorryCurrentTime } from '../../audio/audioDirector';
import bulleyaWords from './bulleya.json';
import dagabaazWords from './dagabaaz-re.json';
import { pickTransitionVariant } from './transitions';

const WORD_SETS = {
  bulleya: bulleyaWords,
  'dagabaaz-re': dagabaazWords,
};

export const MOOD_PALETTES = {
  nervous: {
    id: 'nervous',
    stageLabel: 'Khamoshi',
    sfx: 'huff...',
    accent: '#A9BFA0',
  },
  'sorry-bow': {
    id: 'sorry-bow',
    stageLabel: 'Maafi',
    sfx: 'sorry!',
    accent: '#E8B65C',
  },
  teary: {
    id: 'teary',
    stageLabel: 'Maafi',
    sfx: 'shh...',
    accent: '#B9A7D6',
  },
  hopeful: {
    id: 'hopeful',
    stageLabel: 'Umeed',
    sfx: 'umeed ♪',
    accent: '#E8B65C',
  },
  blush: {
    id: 'blush',
    stageLabel: 'Umeed',
    sfx: 'dhak-dhak',
    accent: '#F2C6CF',
  },
  determined: {
    id: 'determined',
    stageLabel: 'Umeed',
    sfx: 'dil se!',
    accent: '#A9BFA0',
  },
  'relieved-smile': {
    id: 'relieved-smile',
    stageLabel: 'Wapas',
    sfx: 'sukoon ♡',
    accent: '#E8B65C',
  },
  laughing: {
    id: 'laughing',
    stageLabel: 'Wapas',
    sfx: 'hehe ☆',
    accent: '#F2C6CF',
  },
};

function findActiveLineIndex(lines, currentTime) {
  if (!lines || lines.length === 0) return 0;
  if (currentTime <= lines[0].time) return 0;

  let lo = 0;
  let hi = lines.length - 1;
  let ans = 0;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lines[mid].time <= currentTime) {
      ans = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return ans;
}

/**
 * Low-overhead rAF-driven Original Words Engine.
 * Drives DOM progress bar via ref directly on rAF (zero React re-renders per frame)
 * and only triggers React state updates when line index, karaoke word count, or 5% mend step changes.
 */
export function useWordsEngine(song, isPlaying, actualDuration, loopCount = 0, progressBarRef = null) {
  const songId = song?.id || 'bulleya';
  const startOffset = song?.startTime ?? 40;
  const duration = Math.max(startOffset + 25, actualDuration || song?.fallbackDuration || 220);

  const lines = useMemo(() => {
    const raw = WORD_SETS[songId] || bulleyaWords;
    const span = Math.max(20, duration - startOffset);
    return raw.map((item, idx) => {
      const time = startOffset + item.p * span;
      const nextP = idx + 1 < raw.length ? raw[idx + 1].p : 1;
      const endTime = Math.max(time + 0.6, startOffset + nextP * span);
      return {
        id: `${songId}-w-${idx}`,
        index: idx,
        p: item.p,
        time,
        endTime,
        text: item.text,
        words: item.text.split(/\s+/),
        mood: item.mood || 'sorry-bow',
        fx: item.fx || 'sparkle',
      };
    });
  }, [songId, startOffset, duration]);

  const linesRef = useRef(lines);
  useEffect(() => {
    linesRef.current = lines;
  }, [lines]);

  // Dev-only mock clock
  const [mockClockEnabled, setMockClockEnabled] = useState(false);
  const [mockPlaying, setMockPlaying] = useState(false);
  const mockTimeRef = useRef(startOffset);
  const mockLastNowRef = useRef(null);

  useEffect(() => {
    mockTimeRef.current = startOffset;
  }, [songId, startOffset]);

  const [frameState, setFrameState] = useState(() => ({
    currentTime: startOffset,
    activeIndex: 0,
    litWordCount: 1,
    songProgress: 0,
    moodId: lines[0]?.mood || 'nervous',
    fx: lines[0]?.fx || 'sweat',
  }));

  const lastEmitRef = useRef({ activeIndex: -1, litWordCount: -1, mendStep: -1, moodId: '', lastBarNow: 0 });

  useEffect(() => {
    if (!song) return undefined;
    let rafId = null;

    const tick = (now) => {
      if (document.hidden) {
        mockLastNowRef.current = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      let currentTime;
      if (import.meta.env.DEV && mockClockEnabled) {
        if (mockPlaying && mockLastNowRef.current !== null) {
          const dt = Math.min(0.1, (now - mockLastNowRef.current) / 1000);
          mockTimeRef.current += dt;
          if (mockTimeRef.current >= duration) {
            mockTimeRef.current = startOffset;
          }
        }
        mockLastNowRef.current = now;
        currentTime = mockTimeRef.current;
      } else {
        mockLastNowRef.current = null;
        currentTime = getSorryCurrentTime();
      }

      const list = linesRef.current;
      const activeIndex = findActiveLineIndex(list, currentTime);
      const activeLine = list[activeIndex] || list[0];

      const lineSpan = Math.max(0.4, activeLine.endTime - activeLine.time);
      const lineProgress = Math.min(1, Math.max(0, (currentTime - activeLine.time) / lineSpan));
      const songProgress = Math.min(1, Math.max(0, (currentTime - startOffset) / Math.max(1, duration - startOffset)));

      // Update top progress thread via DOM ref at ~10fps (CSS linear transition smooths in between)
      if (progressBarRef?.current && now - lastEmitRef.current.lastBarNow >= 100) {
        lastEmitRef.current.lastBarNow = now;
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.02, songProgress)})`;
      }

      const isKaraoke = pickTransitionVariant(activeIndex) === 'karaoke-fill';
      const litWordCount = isKaraoke
        ? Math.max(1, Math.ceil(lineProgress * activeLine.words.length))
        : activeLine.words.length;
      const mendStep = Math.round(songProgress * 20); // 5% steps for kintsugi heart / extras

      if (
        lastEmitRef.current.activeIndex !== activeIndex ||
        lastEmitRef.current.moodId !== activeLine.mood ||
        lastEmitRef.current.mendStep !== mendStep ||
        (isKaraoke && lastEmitRef.current.litWordCount !== litWordCount)
      ) {
        lastEmitRef.current = {
          ...lastEmitRef.current,
          activeIndex,
          litWordCount,
          mendStep,
          moodId: activeLine.mood,
        };
        setFrameState({
          currentTime,
          activeIndex,
          litWordCount,
          songProgress,
          moodId: activeLine.mood,
          fx: activeLine.fx,
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [song, isPlaying, startOffset, duration, loopCount, mockClockEnabled, mockPlaying, progressBarRef]);

  const toggleMockClock = useCallback(() => {
    if (!import.meta.env.DEV) return;
    setMockClockEnabled((prev) => {
      const next = !prev;
      if (next) {
        mockTimeRef.current = startOffset;
        setMockPlaying(true);
      } else {
        setMockPlaying(false);
      }
      return next;
    });
  }, [startOffset]);

  const toggleMockPlay = useCallback(() => {
    if (!import.meta.env.DEV) return;
    setMockPlaying((prev) => !prev);
  }, []);

  const seekMockClock = useCallback((timeSec) => {
    if (!import.meta.env.DEV) return;
    mockTimeRef.current = Math.max(startOffset, Math.min(duration, timeSec));
    lastEmitRef.current.activeIndex = -1;
  }, [startOffset, duration]);

  const activeIndex = frameState.activeIndex;
  const activeLine = lines[activeIndex] || lines[0];
  const prevLines = activeIndex > 0 ? lines.slice(Math.max(0, activeIndex - 2), activeIndex) : [];
  const nextLine = activeIndex + 1 < lines.length ? lines[activeIndex + 1] : lines[0];
  const moodInfo = MOOD_PALETTES[frameState.moodId] || MOOD_PALETTES['sorry-bow'];

  return {
    ...frameState,
    lines,
    startOffset,
    duration,
    prevLines,
    activeLine,
    nextLine,
    moodInfo,
    mockClockEnabled,
    mockPlaying,
    toggleMockClock,
    toggleMockPlay,
    seekMockClock,
  };
}
