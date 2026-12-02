/**
 * Centralized Audio Director
 * Guarantees only ONE song plays at any time across the entire app.
 *
 * Features:
 * - Boot-time song prediction + numpad preloading WITHOUT committing sorry_state
 * - Persistent localStorage "sorry_state" = { count, song, lastSeen } with 120s resume window
 * - Preview URL hooks: ?preview=bulleya and ?preview=dagabaaz (never touch sorry_state)
 * - Synchronous gesture-bound play() on the final 1212 numpad tap
 * - Gapless looping back to song start offset (40s Bulleya, 80s Dagabaaz Re)
 * - Self-healing against unexpected pauses (3 auto-retries, visibilitychange resume, 1x error reload)
 * - Media Session API metadata + play/pause handlers (no recipient name)
 */

export const SORRY_STATE_KEY = 'sorry_state';
export const SAME_VISIT_WINDOW_MS = 120_000;

export const SORRY_SONGS = {
  bulleya: {
    id: 'bulleya',
    title: 'Bulleya',
    artist: 'Papon, Vishal & Shekhar',
    src: '/audio/bulleya.mp3',
    theme: 'teal-lanterns',
    startTime: 40,
    fallbackDuration: 273.4,
  },
  'dagabaaz-re': {
    id: 'dagabaaz-re',
    title: 'Dagabaaz Re',
    artist: 'Rahat Fateh Ali Khan, Shreya Ghoshal',
    src: '/audio/dagabaaz-re.mp3',
    theme: 'golden-dusk',
    startTime: 80,
    fallbackDuration: 226.0,
  },
};

const TARGET_VOLUME = 0.82;

let gardenAudioEl = null;
let gardenStopCallback = null;
let sorryAudioEl = null;
let lastSeenIntervalId = null;
let unexpectedRetryTimer = null;
let isShuttingDown = false;
let isPreviewSession = false;

const listeners = new Set();

const state = {
  activeSong: null,
  isPlaying: false,
  isMuted: false,
  userPaused: false,
  isLoaded: false,
  hasError: false,
  needsTapToPlay: false,
  needsContinuePill: false,
  duration: 0,
  loopCount: 0,
  initialSeekApplied: false,
  confirmedPlaying: false,
  initialRetryCount: 0,
  unexpectedPauseRetries: 0,
  errorReloaded: false,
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

export function getPreviewOverride() {
  try {
    const param = new URLSearchParams(window.location.search).get('preview');
    if (!param) return null;
    const normalized = param.trim().toLowerCase();
    if (normalized === 'bulleya') return 'bulleya';
    if (normalized === 'dagabaaz' || normalized === 'dagabaaz-re') return 'dagabaaz-re';
    return null;
  } catch {
    return null;
  }
}

function readSorryState() {
  try {
    const raw = window.localStorage.getItem(SORRY_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeSorryState(next) {
  if (isPreviewSession) return;
  try {
    window.localStorage.setItem(SORRY_STATE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota/private-mode storage failures gracefully
  }
}

function touchLastSeen() {
  if (isPreviewSession || !state.activeSong) return;
  const current = readSorryState();
  if (!current) return;
  writeSorryState({
    ...current,
    lastSeen: Date.now(),
  });
}

export function isDebugMode() {
  try {
    return new URLSearchParams(window.location.search).get('debug') === 'moods';
  } catch {
    return false;
  }
}

/**
 * Predicts which Sorry song will play WITHOUT writing to localStorage.
 * Safe to call at app boot and while on the numpad for preloading.
 */
export function predictSorryDecision() {
  const preview = getPreviewOverride();
  const debugMode = isDebugMode();
  if (preview && SORRY_SONGS[preview]) {
    return {
      songId: preview,
      nextCount: null,
      isPreview: true,
      song: SORRY_SONGS[preview],
    };
  }

  const prev = readSorryState();
  const now = Date.now();

  if (!prev || typeof prev.count !== 'number' || !prev.song) {
    return {
      songId: 'bulleya',
      nextCount: 1,
      isPreview: debugMode,
      song: SORRY_SONGS.bulleya,
    };
  }

  if (typeof prev.lastSeen === 'number' && now - prev.lastSeen < SAME_VISIT_WINDOW_MS) {
    const keptId = SORRY_SONGS[prev.song] ? prev.song : 'bulleya';
    return {
      songId: keptId,
      nextCount: prev.count,
      isPreview: debugMode,
      song: SORRY_SONGS[keptId],
    };
  }

  const nextCount = prev.count + 1;
  const songId = nextCount >= 2 ? 'dagabaaz-re' : 'bulleya';
  return {
    songId,
    nextCount,
    isPreview: debugMode,
    song: SORRY_SONGS[songId],
  };
}

/**
 * Commits sorry_state on 1212 unlock (unless ?preview= override is active).
 */
export function commitSorryDecision() {
  const decision = predictSorryDecision();
  isPreviewSession = decision.isPreview;

  if (!decision.isPreview) {
    writeSorryState({
      count: decision.nextCount,
      song: decision.songId,
      lastSeen: Date.now(),
    });
  }

  return decision.song;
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

function applySafeSeek(audio, targetTime) {
  if (!audio) return;
  try {
    const clamped =
      audio.duration && Number.isFinite(audio.duration)
        ? Math.min(targetTime, Math.max(0, audio.duration - 0.5))
        : targetTime;
    audio.currentTime = clamped;
    state.initialSeekApplied = true;
  } catch {
    // Will retry after loadedmetadata
  }
}

function updateMediaSession(song, playing) {
  try {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    if (song && typeof window.MediaMetadata === 'function') {
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: song.title,
        artist: song.artist,
        album: 'Dil Se Maafi',
      });
    }
    navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
    navigator.mediaSession.setActionHandler('play', () => {
      playSorry();
    });
    navigator.mediaSession.setActionHandler('pause', () => {
      pauseSorry();
    });
  } catch {
    // Ignore unsupported Media Session actions
  }
}

function startLastSeenHeartbeat() {
  if (lastSeenIntervalId !== null) return;
  lastSeenIntervalId = window.setInterval(() => {
    if (state.isPlaying) {
      touchLastSeen();
    }
  }, 5000);
}

function stopLastSeenHeartbeat() {
  if (lastSeenIntervalId !== null) {
    window.clearInterval(lastSeenIntervalId);
    lastSeenIntervalId = null;
  }
}

function clearUnexpectedRetry() {
  if (unexpectedRetryTimer !== null) {
    window.clearTimeout(unexpectedRetryTimer);
    unexpectedRetryTimer = null;
  }
}

function handleLoopRestart(audio) {
  if (!state.activeSong || !audio) return;
  state.loopCount += 1;
  applySafeSeek(audio, state.activeSong.startTime);
  if (!state.userPaused) {
    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        state.needsContinuePill = true;
        notify();
      });
    }
  }
  notify();
}

function ensureLifecycleListeners() {
  if (ensureLifecycleListeners.bound) return;
  ensureLifecycleListeners.bound = true;

  document.addEventListener('visibilitychange', () => {
    if (
      document.visibilityState === 'visible' &&
      state.activeSong &&
      !state.userPaused &&
      sorryAudioEl &&
      sorryAudioEl.paused &&
      !isShuttingDown
    ) {
      playSorry();
    }
  });

  window.addEventListener('pagehide', () => {
    touchLastSeen();
  });
}

function ensureSorryAudio(song) {
  ensureLifecycleListeners();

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
      state.needsContinuePill = false;
      state.hasError = false;
      state.unexpectedPauseRetries = 0;
      startLastSeenHeartbeat();
      updateMediaSession(state.activeSong, true);
      notify();
    });

    audio.addEventListener('timeupdate', () => {
      if (
        state.activeSong &&
        !state.userPaused &&
        audio.duration &&
        Number.isFinite(audio.duration) &&
        audio.duration - audio.currentTime <= 0.3
      ) {
        handleLoopRestart(audio);
      }
    });

    audio.addEventListener('ended', () => {
      handleLoopRestart(audio);
    });

    audio.addEventListener('pause', () => {
      state.isPlaying = false;
      updateMediaSession(state.activeSong, false);

      // If browser/OS interrupted playback and user did NOT press pause, self-heal up to 3 times
      if (!state.userPaused && !isShuttingDown && state.activeSong && !audio.ended) {
        if (state.unexpectedPauseRetries < 3) {
          const attempt = state.unexpectedPauseRetries;
          state.unexpectedPauseRetries += 1;
          clearUnexpectedRetry();
          unexpectedRetryTimer = window.setTimeout(() => {
            if (!state.userPaused && !isShuttingDown && sorryAudioEl && sorryAudioEl.paused) {
              const p = sorryAudioEl.play();
              if (p && typeof p.catch === 'function') {
                p.catch(() => {
                  if (state.unexpectedPauseRetries >= 3) {
                    state.needsContinuePill = true;
                    notify();
                  }
                });
              }
            }
          }, 150 * (attempt + 1));
        } else {
          state.needsContinuePill = true;
        }
      }
      notify();
    });

    audio.addEventListener('error', () => {
      if (isShuttingDown || !state.activeSong) return;
      if (!state.errorReloaded) {
        state.errorReloaded = true;
        state.initialSeekApplied = false;
        audio.src = state.activeSong.src;
        audio.load();
        if (!state.userPaused) {
          const p = audio.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => {
              state.needsContinuePill = true;
              notify();
            });
          }
        }
      } else {
        state.hasError = true;
        state.isPlaying = false;
        state.needsContinuePill = true;
        notify();
      }
    });

    sorryAudioEl = audio;
  }

  const desiredUrl = new URL(song.src, window.location.origin).href;
  if (sorryAudioEl.src !== desiredUrl) {
    state.initialSeekApplied = false;
    state.confirmedPlaying = false;
    state.isLoaded = false;
    state.hasError = false;
    state.initialRetryCount = 0;
    state.unexpectedPauseRetries = 0;
    state.errorReloaded = false;
    state.duration = song.fallbackDuration;
    sorryAudioEl.src = song.src;
  }

  return sorryAudioEl;
}

/**
 * Preload predicted Sorry song while user is on the numpad WITHOUT committing sorry_state.
 */
export function preloadPredictedSorryAudio() {
  const { song } = predictSorryDecision();
  state.activeSong = song;
  const audio = ensureSorryAudio(song);
  if (audio.readyState === 0) {
    audio.load();
  }
  return song;
}

/**
 * MUST be called synchronously inside the final 1212 numpad tap handler
 * BEFORE any await or setTimeout so mobile browsers preserve the gesture token.
 */
export function startSorrySynchronously() {
  stopGardenAudio();
  clearUnexpectedRetry();
  isShuttingDown = false;

  const song = commitSorryDecision();
  state.activeSong = song;
  state.userPaused = false;
  state.initialRetryCount = 0;
  state.unexpectedPauseRetries = 0;
  state.confirmedPlaying = false;
  state.loopCount = 0;
  state.needsTapToPlay = false;
  state.needsContinuePill = false;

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
          if (audio.readyState >= 1 && !state.initialSeekApplied) {
            applySafeSeek(audio, song.startTime);
          }
          state.isPlaying = true;
          state.needsTapToPlay = false;
          state.needsContinuePill = false;
          notify();
        })
        .catch(() => {
          if (state.initialRetryCount < 1) {
            state.initialRetryCount += 1;
            window.setTimeout(() => {
              if (!sorryAudioEl || state.activeSong?.id !== song.id || state.userPaused) return;
              const retryPromise = sorryAudioEl.play();
              if (retryPromise && typeof retryPromise.catch === 'function') {
                retryPromise.catch(() => {
                  state.needsTapToPlay = true;
                  state.isPlaying = false;
                  notify();
                });
              }
            }, 160);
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
  clearUnexpectedRetry();
  isShuttingDown = false;

  const song = state.activeSong || commitSorryDecision();
  state.activeSong = song;
  state.userPaused = false;
  state.unexpectedPauseRetries = 0;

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
          state.needsContinuePill = false;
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
  clearUnexpectedRetry();
  state.userPaused = true;
  if (sorryAudioEl && !sorryAudioEl.paused) {
    sorryAudioEl.pause();
  }
  state.isPlaying = false;
  state.needsContinuePill = false;
  updateMediaSession(state.activeSong, false);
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
  state.loopCount = 0;
  if (sorryAudioEl) {
    applySafeSeek(sorryAudioEl, state.activeSong.startTime);
  }
  playSorry();
}

export function stopSorry() {
  isShuttingDown = true;
  clearUnexpectedRetry();
  stopLastSeenHeartbeat();
  touchLastSeen();
  if (sorryAudioEl) {
    sorryAudioEl.pause();
    sorryAudioEl.removeAttribute('src');
    sorryAudioEl.load();
  }
  state.isPlaying = false;
  state.userPaused = false;
  state.initialSeekApplied = false;
  state.confirmedPlaying = false;
  state.needsTapToPlay = false;
  state.needsContinuePill = false;
  updateMediaSession(null, false);
  notify();
}

export function getSorryCurrentTime() {
  if (!sorryAudioEl) return state.activeSong?.startTime || 0;
  return sorryAudioEl.currentTime || 0;
}
