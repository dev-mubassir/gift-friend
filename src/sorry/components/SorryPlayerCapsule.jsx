import React from 'react';
import { Play, Pause, Volume2, VolumeX, Music2 } from 'lucide-react';
import { SORRY_COPY } from '../copy';

/**
 * Floating Player Capsule for the Sorry Page.
 * Touch targets >= 44px. Displays "Tap to play ♪" if initial autoplay was rejected,
 * or "Tap to continue the song ♪" if unexpected pause recovery needs user gesture.
 */
export default function SorryPlayerCapsule({
  song,
  isPlaying,
  isMuted,
  needsTapToPlay,
  needsContinuePill,
  onTogglePlay,
  onToggleMute,
  onTapToPlay,
}) {
  const showRecoveryPill = !isPlaying && (needsTapToPlay || needsContinuePill);
  const pillText = needsContinuePill ? SORRY_COPY.tapToContinueButton : SORRY_COPY.tapToPlayButton;

  return (
    <>
      {showRecoveryPill && (
        <div
          style={{
            position: 'fixed',
            bottom: 'calc(84px + env(safe-area-inset-bottom, 0px))',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 55,
            width: 'calc(100% - 32px)',
            maxWidth: '340px',
            textAlign: 'center',
          }}
        >
          <button
            type="button"
            onClick={onTapToPlay}
            style={{
              width: '100%',
              minHeight: '50px',
              padding: '10px 18px',
              borderRadius: '9999px',
              background: 'linear-gradient(135deg, #E8B65C 0%, #F2C6CF 100%)',
              color: '#0E2B2B',
              fontWeight: 700,
              fontSize: '0.96rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '9px',
              border: '2px solid #FBF5E6',
              boxShadow: '0 12px 26px rgba(4, 15, 15, 0.5)',
            }}
          >
            <Music2 size={19} />
            <span>{pillText}</span>
          </button>
        </div>
      )}

      <div
        style={{
          position: 'fixed',
          bottom: 'calc(14px + env(safe-area-inset-bottom, 0px))',
          right: '14px',
          zIndex: 50,
          background: '#103232',
          border: '1.5px solid rgba(232, 182, 92, 0.5)',
          borderRadius: '9999px',
          padding: '4px 8px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          boxShadow: '0 10px 24px rgba(4, 15, 15, 0.48)',
        }}
      >
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
          style={{
            width: '44px',
            height: '44px',
            minWidth: '44px',
            minHeight: '44px',
            borderRadius: '50%',
            background: isPlaying
              ? 'linear-gradient(135deg, #E8B65C, #D0923E)'
              : 'rgba(251, 245, 230, 0.14)',
            color: isPlaying ? '#0E2B2B' : '#E8B65C',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {isPlaying ? <Pause size={18} /> : <Play size={18} style={{ marginLeft: '2px' }} />}
        </button>

        <div style={{ textAlign: 'left', lineHeight: 1.2, paddingRight: '4px' }}>
          <p
            style={{
              fontSize: '0.78rem',
              fontWeight: 600,
              color: '#FBF5E6',
              maxWidth: '122px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {song?.title || 'Music'}
          </p>
          <p
            style={{
              fontSize: '0.66rem',
              color: 'rgba(251, 245, 230, 0.68)',
              maxWidth: '122px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {song?.artist || ''}
          </p>
        </div>

        <div
          aria-hidden="true"
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: '2px',
            height: '16px',
            width: '14px',
          }}
        >
          <span
            style={{
              width: '3px',
              background: '#E8B65C',
              borderRadius: '2px',
              height: isPlaying ? '14px' : '4px',
              animation: isPlaying ? 'equalizeBar1 0.8s ease-in-out infinite' : 'none',
            }}
          />
          <span
            style={{
              width: '3px',
              background: '#A9BFA0',
              borderRadius: '2px',
              height: isPlaying ? '10px' : '6px',
              animation: isPlaying ? 'equalizeBar2 0.7s ease-in-out infinite' : 'none',
            }}
          />
          <span
            style={{
              width: '3px',
              background: '#F2C6CF',
              borderRadius: '2px',
              height: isPlaying ? '15px' : '4px',
              animation: isPlaying ? 'equalizeBar3 0.9s ease-in-out infinite' : 'none',
            }}
          />
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute music' : 'Mute music'}
          style={{
            width: '44px',
            height: '44px',
            minWidth: '44px',
            minHeight: '44px',
            borderRadius: '50%',
            color: isMuted ? '#F2C6CF' : 'rgba(251, 245, 230, 0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {isMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
        </button>
      </div>
    </>
  );
}
