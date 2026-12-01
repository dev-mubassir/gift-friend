import { useCallback, useEffect, useRef, useState } from 'react';
import { apologyMusicSequence } from '../config/apologyContent';

const BULLEYA_PLAYED_KEY = 'tamanna-apology-bulleya-played';
const SESSION_TRACK_KEY = 'tamanna-apology-session-track';
const TIME_KEY = 'tamanna-apology-playback-time';

export function useApologyMusic() {
  const audioRef = useRef(null);
  const channelRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const [progress, setProgress] = useState(0);
  const [needsUserInteraction, setNeedsUserInteraction] = useState(false);

  const track = (() => {
    let trackId;
    try {
      trackId = sessionStorage.getItem(SESSION_TRACK_KEY);
      if (!trackId) {
        trackId = localStorage.getItem(BULLEYA_PLAYED_KEY) === 'true'
          ? 'dagabaaz-re'
          : 'bulleya';
        sessionStorage.setItem(SESSION_TRACK_KEY, trackId);
      }
    } catch {
      trackId = 'bulleya';
    }
    return apologyMusicSequence.find((item) => item.id === trackId) || apologyMusicSequence[0];
  })();

  useEffect(() => {
    const audio = new Audio(track.src);
    audio.preload = 'auto';
    audio.loop = true;
    audio.volume = 0.75;
    audioRef.current = audio;

    const seekToStart = () => {
      try {
        const savedTime = sessionStorage.getItem(`${TIME_KEY}-${track.id}`);
        const target = savedTime ? Number(savedTime) : track.startTime;
        if (Number.isFinite(target) && (!audio.duration || target < audio.duration)) {
          audio.currentTime = target;
        }
      } catch {
        try { audio.currentTime = track.startTime; } catch { /* Seeking may remain unavailable. */ }
      }
    };

    const handleLoadedMetadata = () => seekToStart();
    const handleCanPlay = () => seekToStart();
    const handlePlay = () => {
      setIsPlaying(true);
      setNeedsUserInteraction(false);
      if (track.id === 'bulleya') {
        try { localStorage.setItem(BULLEYA_PLAYED_KEY, 'true'); } catch { /* Storage is optional. */ }
      }
    };
    const handlePause = () => setIsPlaying(false);
    const handleError = () => {
      setHasError(true);
      setIsPlaying(false);
    };
    const handleTimeUpdate = () => {
      if (audio.duration) setProgress(audio.currentTime / audio.duration);
      try {
        sessionStorage.setItem(`${TIME_KEY}-${track.id}`, String(audio.currentTime));
      } catch { /* Session storage is optional. */ }
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);
    audio.addEventListener('timeupdate', handleTimeUpdate);

    if ('BroadcastChannel' in window) {
      const channel = new BroadcastChannel('tamanna-apology-audio');
      channelRef.current = channel;
      channel.onmessage = (event) => {
        if (event.data?.type === 'play') audio.pause();
      };
    }

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.pause();
      audio.src = '';
      channelRef.current?.close();
    };
  }, [track.id, track.src, track.startTime]);

  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      if (audio.readyState >= 1 && (!Number.isFinite(audio.currentTime) || audio.currentTime === 0)) {
        audio.currentTime = track.startTime;
      }
      await audio.play();
      channelRef.current?.postMessage({ type: 'play' });
    } catch {
      setNeedsUserInteraction(true);
      setIsPlaying(false);
    }
  }, [track.startTime]);

  const pause = useCallback(() => audioRef.current?.pause(), []);
  const togglePlay = useCallback(() => {
    if (isPlaying) pause(); else play();
  }, [isPlaying, pause, play]);
  const toggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (audioRef.current) audioRef.current.volume = nextMuted ? 0 : volume;
  }, [isMuted, volume]);
  const changeVolume = useCallback((nextVolume) => {
    setVolume(nextVolume);
    setIsMuted(nextVolume === 0);
    if (audioRef.current) audioRef.current.volume = nextVolume;
  }, []);

  return { track, isPlaying, hasError, isMuted, volume, progress, needsUserInteraction, play, pause, togglePlay, toggleMute, changeVolume };
}
