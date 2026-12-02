import React, { useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Music2 } from 'lucide-react';
import { SORRY_COPY } from '../copy';

/**
 * Compact Floating Player Capsule for the Sorry Page ONLY.
 * Visual size: 36px tall x 92px wide, play/pause + mute icons only, idle opacity 0.55 -> 1 on touch.
 * Tap target >= 44px via ::before pseudo-element in sorry.css.
 */
export default React.memo(function SorryPlayerCapsule({
  isPlaying,
  isMuted,
  needsTapToPlay,
  needsContinuePill,
  onTogglePlay,
  onToggleMute,
  onTapToPlay,
}) {
  const [isTouched, setIsTouched] = useState(false);
  const touchTimerRef = useRef(null);

  const pulseTouch = () => {
    setIsTouched(true);
    if (touchTimerRef.current) window.clearTimeout(touchTimerRef.current);
    touchTimerRef.current = window.setTimeout(() => setIsTouched(false), 1800);
  };

  const showRecoveryPill = !isPlaying && (needsTapToPlay || needsContinuePill);
  const pillText = needsContinuePill ? SORRY_COPY.tapToContinueButton : SORRY_COPY.tapToPlayButton;

  return (
    <>
      {showRecoveryPill && (
        <div
          style={{
            position: 'fixed',
            bottom: 'calc(64px + env(safe-area-inset-bottom, 0px))',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 55,
            width: 'calc(100% - 32px)',
            maxWidth: '320px',
            textAlign: 'center',
          }}
        >
          <button
            type="button"
            onClick={onTapToPlay}
            style={{
              width: '100%',
              minHeight: '48px',
              padding: '10px 18px',
              borderRadius: '9999px',
              background: 'linear-gradient(135deg, #E8B65C 0%, #F2C6CF 100%)',
              color: '#0E2B2B',
              fontWeight: 700,
              fontSize: '0.94rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '9px',
              border: '2px solid #FBF5E6',
              boxShadow: '0 12px 26px rgba(4, 15, 15, 0.5)',
            }}
          >
            <Music2 size={18} />
            <span>{pillText}</span>
          </button>
        </div>
      )}

      <div
        className={`sorry-player-capsule sorry-player-capsule--compact ${isTouched ? 'is-active' : ''}`}
        onPointerDown={pulseTouch}
      >
        <button
          type="button"
          className="sorry-player-btn"
          onClick={() => {
            pulseTouch();
            onTogglePlay();
          }}
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
          style={{
            background: isPlaying
              ? 'linear-gradient(135deg, #E8B65C, #D0923E)'
              : 'rgba(251, 245, 230, 0.14)',
            color: isPlaying ? '#0E2B2B' : '#E8B65C',
          }}
        >
          {isPlaying ? <Pause size={15} /> : <Play size={15} style={{ marginLeft: '1.5px' }} />}
        </button>

        <button
          type="button"
          className="sorry-player-btn"
          onClick={() => {
            pulseTouch();
            onToggleMute();
          }}
          aria-label={isMuted ? 'Unmute music' : 'Mute music'}
          style={{
            color: isMuted ? '#F2C6CF' : 'rgba(251, 245, 230, 0.9)',
          }}
        >
          {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>
      </div>
    </>
  );
});
