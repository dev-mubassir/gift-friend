/**
 * Centralized Audio Director
 * Guarantees only ONE song plays at any time across the entire app.
 * Manages Sorry-page song selection (visit counter + session persistence),
 * synchronous gesture-bound playback, loadedmetadata seeking, playing confirmation,
 * single-retry recovery, and gentle fade-out.
 */

export const SORRY_VISIT_KEY = 'sorry_visit_count';
export const SORRY_SESSION_KEY = 'sorry_session_song';

export const SORRY_SONGS = {
  bulleya: {
    id: 'bulleya',
    title: 'Bulleya',
    artist: 'Papon, Vishal & Shekhar',
    src: '/audio/bulleya.mp3',
    lrcSrc: '/lyrics/bulleya.lrc',
    moodsSrc: '/lyrics/bulleya.moods.json',
    startTime: 40,
    fallbackDuration: 273,
  },
  'dagabaaz-re': {
    id: 'dagabaaz-re',
    title: 'Dagabaaz Re',
    artist: 'Rahat Fateh Ali Khan, Shreya Ghoshal',
    src: '/audio/dagabaaz-re.mp3',
    lrcSrc: '/lyrics/dagabaaz-re.lrc',
    moodsSrc: '/lyrics/dagabaaz-re.moods.json',
    startTime: 80,
    fallbackDuration: 226,
  },
};

const TARGET_VOLUME = 0.82;

let gardenAudioEl = null;
let gardenStopCallback = null;
let sorryAudioEl = null;
let fadeIntervalId = null;

const listeners = new Set();

const state = {
  activeSong: null,
  isPlaying: false,
  isMuted: false,
  isLoaded: false,
  hasError: false,
  needsTapToPlay: false,
  duration: 0,
  initialSeekApplied: false,
  confirmedPlaying: false,
  retryCount: 0,
};

function notify() {
  const snapshot = getSorryAudioSnapshot();
  listeners.forEach((fn) => fn(snapshot));
}

export function getSorryAudioSnapshot() {
  return { ...state };
}

export function subscribeSorryAudio(fn) {
  listeners.add(fn);
  fn(getSorryAudioSnapshot());
  return () => listeners.delete(fn);
}

/**
 * Resolve which Sorry song to play based on localStorage visit count
 * and sessionStorage per-session lock.
 * Visit 1 -> Bulleya (40s)
 * Visit 2+ -> Dagabaaz Re (80s)
 */
export function resolveSorrySong() {
  try {
    const existing = window.sessionStorage.getItem(SORRY_SESSION_KEY);
    if (existing && SORRY_SONGS[existing]) {
      return SORRY_SONGS[existing];
    }

    const rawCount = window.localStorage.getItem(SORRY_VISIT_KEY);
    const prevCount = Number.parseInt(rawCount || '0', 10);
    const nextCount = Number.isFinite(prevCount) && prevCount >= 0 ? prevCount + 1 : 1;
    window.localStorage.setItem(SORRY_VISIT_KEY, String(nextCount));

    const chosenId = nextCount === 1 ? 'bulleya' : 'dagabaaz-re';
    window.sessionStorage.setItem(SORRY_SESSION_KEY, chosenId);
    return SORRY_SONGS[chosenId];
  } catch {
    return SORRY_SONGS.bulleya;
  }
}

export function registerGardenAudio(audioEl, onStopped) {
  gardenAudioEl = audioEl;
  gardenStopCallback = onStopped || null;
}

export function unregisterGardenAudio(audioEl) {
  if (gardenAudioEl === audioEl) {
    gardenAudioEl = null;
    gardenStopCallback = null;
  }
}

export function stopGardenAudio() {
  if (gardenAudioEl && !gardenAudioEl.paused) {
    gardenAudioEl.pause();
    gardenStopCallback?.();
  }
}

function clearFade() {
  if (fadeIntervalId !== null) {
    window.clearInterval(fadeIntervalId);
    fadeIntervalId = null;
  }
}

function applySafeSeek(audio, targetTime) {
  if (!audio) return;
  try {
    const clamped =
      audio.duration && Number.isFinite(audio.duration)
        ? Math.min(targetTime, Math.max(0, audio.duration - 1))
        : targetTime;
    audio.currentTime = clamped;
    state.initialSeekApplied = true;
  } catch {
    // Wait for loadedmetadata if seek throws early
  }
}

function ensureSorryAudio(song) {
  if (!sorryAudioEl) {
    const audio = new Audio();
    audio.preload = 'auto';
    audio.loop = false;

    audio.addEventListener('loadedmetadata', () => {
      state.isLoaded = true;
      state.hasError = false;
      state.duration = Number.isFinite(audio.duration) ? audio.duration : song.fallbackDuration;
      if (!state.initialSeekApplied && state.activeSong) {
        applySafeSeek(audio, state.activeSong.startTime);
      }
      notify();
    });

    audio.addEventListener('playing', () => {
      // Confirm playback landed near the target start offset on initial start
      if (
        state.activeSong &&
        !state.confirmedPlaying &&
        state.activeSong.startTime > 0 &&
        Math.abs(audio.currentTime - state.activeSong.startTime) > 3
      ) {
        applySafeSeek(audio, state.activeSong.startTime);
      }
      state.confirmedPlaying = true;
      state.isPlaying = true;
      state.needsTapToPlay = false;
      state.hasError = false;
      notify();
    });

    audio.addEventListener('pause', () => {
      state.isPlaying = false;
      notify();
    });

    audio.addEventListener('ended', () => {
      state.isPlaying = false;
      notify();
    });

    audio.addEventListener('error', () => {
      state.hasError = true;
      state.isPlaying = false;
      notify();
    });

    sorryAudioEl = audio;
  }

  const desiredUrl = new URL(song.src, window.location.origin).href;
  if (sorryAudioEl.src !== desiredUrl) {
    state.initialSeekApplied = false;
    state.confirmedPlaying = false;
    state.isLoaded = false;
    state.hasError = false;
    state.retryCount = 0;
    state.duration = song.fallbackDuration;
    sorryAudioEl.src = song.src;
  }

  return sorryAudioEl;
}

/**
 * MUST be called synchronously inside the user's 4th numpad tap handler
 * BEFORE any await or setTimeout so mobile browsers preserve the gesture token.
 */
export function startSorrySynchronously() {
  stopGardenAudio();
  clearFade();

  const song = resolveSorrySong();
  state.activeSong = song;
  state.retryCount = 0;
  state.confirmedPlaying = false;

  const audio = ensureSorryAudio(song);
  audio.volume = state.isMuted ? 0 : TARGET_VOLUME;

  if (audio.readyState >= 1 && !state.initialSeekApplied) {
    applySafeSeek(audio, song.startTime);
  }

  try {
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          // Confirm seek after play resolves if metadata just became ready
          if (audio.readyState >= 1 && !state.initialSeekApplied) {
            applySafeSeek(audio, song.startTime);
          }
          state.isPlaying = true;
          state.needsTapToPlay = false;
          notify();
        })
        .catch(() => {
          if (state.retryCount < 1) {
            state.retryCount += 1;
            window.setTimeout(() => {
              if (!sorryAudioEl || state.activeSong?.id !== song.id) return;
              const retryPromise = sorryAudioEl.play();
              if (retryPromise && typeof retryPromise.catch === 'function') {
                retryPromise.catch(() => {
                  state.needsTapToPlay = true;
                  state.isPlaying = false;
                  notify();
                });
              }
            }, 180);
          } else {
            state.needsTapToPlay = true;
            state.isPlaying = false;
            notify();
          }
        });
    }
  } catch {
    state.needsTapToPlay = true;
    state.isPlaying = false;
    notify();
  }

  notify();
  return song;
}

export function playSorry() {
  stopGardenAudio();
  clearFade();

  const song = state.activeSong || resolveSorrySong();
  state.activeSong = song;

  const audio = ensureSorryAudio(song);
  audio.volume = state.isMuted ? 0 : TARGET_VOLUME;

  if (audio.readyState >= 1 && !state.initialSeekApplied) {
    applySafeSeek(audio, song.startTime);
  }

  try {
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          state.isPlaying = true;
          state.needsTapToPlay = false;
          notify();
        })
        .catch(() => {
          state.needsTapToPlay = true;
          state.isPlaying = false;
          notify();
        });
    }
  } catch {
    state.needsTapToPlay = true;
    state.isPlaying = false;
    notify();
  }
}

export function pauseSorry() {
  clearFade();
  if (sorryAudioEl && !sorryAudioEl.paused) {
    sorryAudioEl.pause();
  }
  state.isPlaying = false;
  notify();
}

export function togglePlaySorry() {
  if (state.isPlaying) {
    pauseSorry();
  } else {
    playSorry();
  }
}

export function toggleMuteSorry() {
  state.isMuted = !state.isMuted;
  if (sorryAudioEl) {
    sorryAudioEl.volume = state.isMuted ? 0 : TARGET_VOLUME;
  }
  notify();
}

export function seekSorry(timeSeconds) {
  if (!sorryAudioEl) return;
  applySafeSeek(sorryAudioEl, Math.max(0, timeSeconds));
  notify();
}

export function restartSorryFromOffset() {
  if (!state.activeSong) return;
  state.initialSeekApplied = false;
  state.confirmedPlaying = false;
  if (sorryAudioEl) {
    applySafeSeek(sorryAudioEl, state.activeSong.startTime);
  }
  playSorry();
}

export function fadeOutSorry(durationMs = 1800) {
  if (!sorryAudioEl || sorryAudioEl.paused) return;
  clearFade();

  const startVol = sorryAudioEl.volume;
  if (startVol <= 0.01) {
    pauseSorry();
    return;
  }

  const steps = 18;
  const stepMs = Math.max(40, Math.round(durationMs / steps));
  let currentStep = 0;

  fadeIntervalId = window.setInterval(() => {
    currentStep += 1;
    if (!sorryAudioEl) {
      clearFade();
      return;
    }
    const factor = Math.max(0, 1 - currentStep / steps);
    sorryAudioEl.volume = Math.max(0, startVol * factor);
    if (currentStep >= steps) {
      clearFade();
      sorryAudioEl.pause();
      sorryAudioEl.volume = state.isMuted ? 0 : TARGET_VOLUME;
      state.isPlaying = false;
      notify();
    }
  }, stepMs);
}

export function stopSorry() {
  clearFade();
  if (sorryAudioEl) {
    sorryAudioEl.pause();
    sorryAudioEl.removeAttribute('src');
    sorryAudioEl.load();
  }
  state.isPlaying = false;
  state.initialSeekApplied = false;
  state.confirmedPlaying = false;
  state.needsTapToPlay = false;
  notify();
}

export function getSorryCurrentTime() {
  if (!sorryAudioEl) return state.activeSong?.startTime || 0;
  return sorryAudioEl.currentTime || 0;
}

export function getSorryAudioElement() {
  return sorryAudioEl;
}
