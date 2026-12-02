import React, { useEffect, useState } from 'react';

const STARS = Array.from({ length: 14 }, (_, i) => ({
  id: `s-${i}`,
  left: ((i * 37 + 11) % 94) + 3,
  top: ((i * 53 + 7) % 86) + 4,
  size: i % 3 === 0 ? 3 : 2,
  delay: (i * 0.45) % 4,
  dur: 2.6 + (i % 4) * 0.7,
}));

const FIREFLIES = Array.from({ length: 6 }, (_, i) => ({
  id: `f-${i}`,
  left: ((i * 29 + 14) % 86) + 7,
  top: ((i * 41 + 22) % 72) + 14,
  delay: i * 0.8,
  dur: 5.5 + (i % 3) * 1.3,
}));

const LANTERNS = Array.from({ length: 6 }, (_, i) => ({
  id: `l-${i}`,
  left: 10 + i * 16,
  top: 22 + ((i * 19) % 52),
  delay: i * 1.1,
  dur: 8 + (i % 3) * 2,
}));

/**
 * Dual-Theme GPU-Composited Night Backdrop (zero per-frame Canvas JS work).
 * Total particles = 26 (<= 40), pauses animations when document.hidden.
 */
const NightSkyBackdrop = React.memo(function NightSkyBackdrop({
  theme = 'teal-lanterns',
  moodId = 'nervous',
}) {
  const [hiddenPaused, setHiddenPaused] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  useEffect(() => {
    const onVis = () => setHiddenPaused(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const isDusk = theme === 'golden-dusk';
  const moodShift =
    moodId === 'relieved-smile' || moodId === 'laughing'
      ? isDusk
        ? 'linear-gradient(175deg, #21203B 0%, #4E3B63 48%, #A66A43 100%)'
        : 'linear-gradient(175deg, #0E2B2B 0%, #194442 52%, #3D5D4C 100%)'
      : isDusk
        ? 'linear-gradient(175deg, #1B1E36 0%, #3C3154 52%, #7D4E3B 100%)'
        : 'linear-gradient(175deg, #0E2B2B 0%, #123638 55%, #1E4442 100%)';

  return (
    <div
      aria-hidden="true"
      className={hiddenPaused ? 'sorry-particles-paused' : ''}
      style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: moodShift,
          transition: 'background 1s ease',
        }}
      />

      {/* Crescent moon / dusk horizon glow */}
      <div
        style={{
          position: 'absolute',
          top: isDusk ? '11%' : '7%',
          right: '10%',
          width: isDusk ? '84px' : '62px',
          height: isDusk ? '84px' : '62px',
          borderRadius: '50%',
          background: isDusk
            ? 'radial-gradient(circle, rgba(232, 182, 92, 0.34), rgba(185, 167, 214, 0.08) 65%, transparent 74%)'
            : 'radial-gradient(circle at 35% 35%, rgba(251, 245, 230, 0.3), rgba(232, 182, 92, 0.06) 65%, transparent 72%)',
        }}
      />

      {/* GPU-composited drifting stars */}
      {STARS.map((s) => (
        <span
          key={s.id}
          className="sorry-gpu-star"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            background: isDusk ? '#F2C6CF' : '#FBF5E6',
            animationDuration: `${s.dur}s`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}

      {/* GPU-composited fireflies */}
      {FIREFLIES.map((f) => (
        <span
          key={f.id}
          className="sorry-gpu-firefly"
          style={{
            left: `${f.left}%`,
            top: `${f.top}%`,
            background: isDusk ? '#E8B65C' : '#A9BFA0',
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
          }}
        />
      ))}

      {/* Teal-night floating lanterns / golden-dusk warm orbs */}
      {LANTERNS.map((l) => (
        <span
          key={l.id}
          className="sorry-gpu-lantern"
          style={{
            left: `${l.left}%`,
            top: `${l.top}%`,
            width: isDusk ? '7px' : '11px',
            height: isDusk ? '7px' : '15px',
            borderRadius: isDusk ? '50%' : '3px',
            background: isDusk
              ? 'rgba(232, 182, 92, 0.45)'
              : 'linear-gradient(180deg, #E8B65C 0%, #FBF5E6 85%)',
            animationDuration: `${l.dur}s`,
            animationDelay: `${l.delay}s`,
          }}
        />
      ))}

      <div className="sorry-halftone" />
    </div>
  );
});

export default NightSkyBackdrop;
