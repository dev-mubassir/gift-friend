import React, { useEffect, useState } from 'react';
import { Pause, Play, Volume2, VolumeX, AlertCircle } from 'lucide-react';
import ApologyGate from './ApologyGate';
import MusicVisualizer from './MusicVisualizer';
import { apologyScenes } from '../../config/apologyContent';
import { useApologyMusic } from '../../hooks/useApologyMusic';
import '../../styles/apology-theme.css';
import '../../styles/musical-typography.css';
import '../../styles/apology-animations.css';

export default function ApologyExperience({ initialScreen, onUnlock, onBack }) {
  const [gateUnlocked, setGateUnlocked] = useState(initialScreen === 'experience');
  const music = useApologyMusic();
  const { play: playApologyMusic } = music;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [gateUnlocked]);

  useEffect(() => {
    if (gateUnlocked) {
      playApologyMusic();
    }
  }, [gateUnlocked, playApologyMusic]);

  const handleUnlock = () => {
    setGateUnlocked(true);
    onUnlock?.();
  };

  if (!gateUnlocked) {
    return <ApologyGate onUnlock={handleUnlock} onBack={onBack} />;
  }

  return (
    <main className={`apology-experience ${music.track.id === 'dagabaaz-re' ? 'second-chapter' : ''}`}>
      <div className="apology-petals" aria-hidden="true">
        {Array.from({ length: 18 }, (_, index) => <span key={index} style={{ '--petal-index': index }} />)}
      </div>

      <section className="apology-opening">
        <div className="opening-paper">
          <p className="apology-script small">Ek baat kehni thi...</p>
          <h1>Tamanna, yeh chhota sa message aapke liye.</h1>
          <div className="apology-open-divider" />
          <p className="apology-track-label">A friendship note · {music.track.title}</p>
        </div>
      </section>

      <section className="apology-story" aria-label="Apology message">
        {apologyScenes.map((scene, index) => (
          <article key={scene.heading} className={`apology-journal-card apology-card-${index + 1}`}>
            <span className="apology-page-number">0{index + 1}</span>
            <h2>{scene.heading}</h2>
            <div className="apology-handwritten">
              {scene.message.split('\n\n').map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </article>
        ))}

        <article className="apology-final-note">
          <div className="apology-note-fold" aria-hidden="true" />
          <p className="apology-script">Bas, itna hi kehna tha...</p>
          <h2>Khush rahiye, haste rahiye aur apna khayal rakhiye.</h2>
          <p>Jab bhi aapka mann kare, ek normal si hello se dobara shuru kar sakte hain.</p>
          <p>Take care, Tamanna. 🌷</p>
          <div className="apology-signature">A friend, with genuine respect.</div>
        </article>
      </section>

      {music.hasError ? (
        <div className="apology-missing-audio" role="alert">
          <AlertCircle size={16} />
          <span>Audio nahi mil raha. Please public/audio/{music.track.id === 'bulleya' ? 'bulleya.mp3' : 'dagabaaz-re.mp3'} copy kijiye.</span>
        </div>
      ) : (
        <aside className="apology-music-player">
          <button type="button" onClick={music.togglePlay} aria-label={music.isPlaying ? 'Pause music' : 'Play music'}>
            {music.isPlaying ? <Pause size={17} /> : <Play size={17} />}
          </button>
          <div className="apology-track-info">
            <strong>{music.track.title}</strong>
            <MusicVisualizer isPlaying={music.isPlaying} progress={music.progress} title={music.track.title} />
          </div>
          <button type="button" onClick={music.toggleMute} aria-label={music.isMuted ? 'Unmute' : 'Mute'}>
            {music.isMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>
          <input
            className="apology-volume"
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={music.isMuted ? 0 : music.volume}
            onChange={(event) => music.changeVolume(Number(event.target.value))}
            aria-label="Music volume"
          />
          {music.needsUserInteraction && !music.isPlaying && (
            <button type="button" className="apology-tap-play" onClick={music.play}>🎵 Tap to play</button>
          )}
        </aside>
      )}
    </main>
  );
}
