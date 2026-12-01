import React from 'react';
import { Play, Pause, Volume2, VolumeX, Music2 } from 'lucide-react';
import { SORRY_COPY } from '../copy';

/**
 * Floating Frosted Player Capsule for the Sorry Page.
 * Mirrors the botanical MusicPlayer capsule styling in night-indigo + gold,
 * with >= 44px touch targets and a large themed "Tap to play" button if autoplay is blocked.
 */
export default function SorryPlayerCapsule({
  song,
  isPlaying,
  isMuted,
  needsTapToPlay,
  onTogglePlay,
  onToggleMute,
  onTapToPlay,
}) {
  return (
    <>
      {/* Large themed "Tap to play" prompt if mobile browser blocked autoplay */}
      {needsTapToPlay && !isPlaying && (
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
              minHeight: '54px',
              padding: '12px 20px',
              borderRadius: '9999px',
              background: 'linear-gradient(135deg, #FCE09B 0%, #E8B968 100%)',
              color: '#141528',
              fontWeight: 700,
              fontSize: '1rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              border: '2px solid #FFFDF7',
              boxShadow: '0 14px 32px rgba(7, 9, 20, 0.55)',
            }}
          >
            <Music2 size={20} />
            <span>{SORRY_COPY.tapToPlayButton}</span>
          </button>
        </div>
      )}

      {/* Floating Frosted Player Capsule */}
      <div
        style={{
          position: 'fixed',
          bottom: 'calc(16px + env(safe-area-inset-bottom, 0px))',
          right: '16px',
          zIndex: 50,
          background: 'rgba(13, 16, 33, 0.82)',
          backdropFilter: 'blur(10px)',
          border: '1.5px solid rgba(232, 185, 104, 0.45)',
          borderRadius: '9999px',
          padding: '5px 10px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          boxShadow: '0 10px 26px rgba(5, 7, 18, 0.5)',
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
              ? 'linear-gradient(135deg, #E8B968, #C98D3E)'
              : 'rgba(251, 246, 236, 0.14)',
            color: isPlaying ? '#141528' : '#FCE09B',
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
              color: '#FBF6EC',
              maxWidth: '126px',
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
              color: 'rgba(251, 246, 236, 0.65)',
              maxWidth: '126px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {song?.artist || ''}
          </p>
        </div>

        {/* Equalizer bars */}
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
              background: '#FCE09B',
              borderRadius: '2px',
              height: isPlaying ? '14px' : '4px',
              animation: isPlaying ? 'equalizeBar1 0.8s ease-in-out infinite' : 'none',
            }}
          />
          <span
            style={{
              width: '3px',
              background: '#E8B968',
              borderRadius: '2px',
              height: isPlaying ? '10px' : '6px',
              animation: isPlaying ? 'equalizeBar2 0.7s ease-in-out infinite' : 'none',
            }}
          />
          <span
            style={{
              width: '3px',
              background: '#F59BB1',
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
            color: isMuted ? '#F59BB1' : 'rgba(251, 246, 236, 0.85)',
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
