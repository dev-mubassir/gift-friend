import React, { useEffect, useRef, useState } from 'react';
import { SORRY_COPY } from '../copy';

/**
 * Progress-tied Cute Extras:
 * 1. Kintsugi Mending Heart (cracks fill with gold as song progresses, ending fully mended & glowing)
 * 2. Press-and-Hold Heart interaction (hold to charge golden glow + haptic feedback)
 * 3. Steaming Chai Cup (appears during the calm part of the song / hopeful & relieved moods)
 * 4. Flying Paper-Plane Notes (glide gently across at progress milestones)
 */
export default function SongExtras({ songProgress = 0, moodId = 'sorry-bow' }) {
  const [isHolding, setIsHolding] = useState(false);
  const [holdGlow, setHoldGlow] = useState(0);
  const [burstHearts, setBurstHearts] = useState([]);
  const [activePlanes, setActivePlanes] = useState([]);
  const lastPlaneMilestoneRef = useRef(-1);
  const holdRafRef = useRef(null);
  const holdStartRef = useRef(0);
  const hasVibratedRef = useRef(false);

  // Spawn paper-plane notes at 20%, 50%, 80% progress milestones
  useEffect(() => {
    const milestones = [0.18, 0.48, 0.78];
    const idx = milestones.findIndex((m) => songProgress >= m && lastPlaneMilestoneRef.current < m);
    if (idx >= 0) {
      lastPlaneMilestoneRef.current = milestones[idx];
      const planeId = Date.now() + idx;
      setActivePlanes((prev) => [...prev.slice(-2), { id: planeId, top: 18 + idx * 14 }]);
      window.setTimeout(() => {
        setActivePlanes((prev) => prev.filter((p) => p.id !== planeId));
      }, 4800);
    }
  }, [songProgress]);

  const stopHolding = () => {
    setIsHolding(false);
    setHoldGlow(0);
    hasVibratedRef.current = false;
  };

  // Press-and-hold heart animation loop
  useEffect(() => {
    if (!isHolding) {
      if (holdRafRef.current) window.cancelAnimationFrame(holdRafRef.current);
      return undefined;
    }

    holdStartRef.current = performance.now();
    const tick = (now) => {
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(1, elapsed / 650);
      setHoldGlow(pct);

      if (pct >= 0.85 && !hasVibratedRef.current) {
        hasVibratedRef.current = true;
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate([18, 35, 22]);
        }
        const id = Date.now();
        setBurstHearts((prev) => [...prev.slice(-4), id]);
        window.setTimeout(() => {
          setBurstHearts((prev) => prev.filter((h) => h !== id));
        }, 1000);
      }

      if (pct < 1) {
        holdRafRef.current = window.requestAnimationFrame(tick);
      }
    };

    holdRafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (holdRafRef.current) window.cancelAnimationFrame(holdRafRef.current);
    };
  }, [isHolding]);

  const mendRatio = Math.min(1, Math.max(0.08, songProgress));
  const isMended = mendRatio >= 0.92;
  const showChai = songProgress >= 0.35 || moodId === 'hopeful' || moodId === 'relieved-smile';

  // Crack path length ~ 64
  const crackDashOffset = 64 * (1 - mendRatio);

  return (
    <>
      {/* Flying Paper-Plane Notes */}
      {activePlanes.map((plane) => (
        <div
          key={plane.id}
          aria-hidden="true"
          style={{
            position: 'fixed',
            top: `${plane.top}%`,
            left: '-20px',
            zIndex: 8,
            pointerEvents: 'none',
            animation: 'paperPlaneGlide 4.6s cubic-bezier(0.22, 1, 0.36, 1) forwards',
          }}
        >
          <svg width="32" height="24" viewBox="0 0 36 26" fill="none" xmlns="http://www.w3.org/2000/svg">
            <polygon points="2,14 34,3 18,24 14,16" fill="#FBF6EC" stroke="#E8B968" strokeWidth="1.6" strokeLinejoin="round" />
            <line x1="14" y1="16" x2="34" y2="3" stroke="#E8B968" strokeWidth="1.2" />
          </svg>
        </div>
      ))}

      {/* Compact Row: Kintsugi Mending Heart + Steaming Chai Cup */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '18px',
          marginTop: '6px',
          position: 'relative',
          zIndex: 12,
        }}
      >
        {/* Kintsugi Heart (press & hold) */}
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
          {burstHearts.map((id) => (
            <span
              key={id}
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: '-6px',
                left: '50%',
                color: '#FCE09B',
                fontSize: '1.1rem',
                pointerEvents: 'none',
                animation: 'popHeartFloat 0.95s ease-out forwards',
              }}
            >
              💛
            </span>
          ))}

          <button
            type="button"
            aria-label="Kintsugi mending heart, press and hold to glow"
            onPointerDown={() => setIsHolding(true)}
            onPointerUp={stopHolding}
            onPointerLeave={stopHolding}
            onPointerCancel={stopHolding}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') setIsHolding(true);
            }}
            onKeyUp={stopHolding}
            style={{
              width: '58px',
              height: '58px',
              minWidth: '48px',
              minHeight: '48px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: isHolding || isMended
                ? 'radial-gradient(circle, rgba(252, 224, 155, 0.32), rgba(232, 185, 104, 0.08) 70%, transparent)'
                : 'rgba(13, 16, 33, 0.35)',
              border: `1.5px solid ${isHolding || isMended ? 'rgba(252, 224, 155, 0.85)' : 'rgba(232, 185, 104, 0.38)'}`,
              transform: isHolding ? `scale(${1 + holdGlow * 0.14})` : 'scale(1)',
              transition: 'transform 0.18s ease, border-color 0.3s ease',
              touchAction: 'manipulation',
            }}
          >
            <svg width="36" height="34" viewBox="0 0 44 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Ceramic Cream Heart */}
              <path
                d="M22 36 C22 36, 4 24.5, 4 13 C4 7.5, 8.5 3.5, 13.8 3.5 C17.4 3.5, 20.4 5.5, 22 8.2 C23.6 5.5, 26.6 3.5, 30.2 3.5 C35.5 3.5, 40 7.5, 40 13 C40 24.5, 22 36, 22 36 Z"
                fill={isMended || holdGlow > 0.7 ? '#FCE09B' : '#FBF6EC'}
                stroke="#1C1A2E"
                strokeWidth="2.2"
                strokeLinejoin="round"
                style={{ transition: 'fill 0.6s ease' }}
              />
              {/* Dark seam outline */}
              <path
                d="M22 8.5 L18.5 15.5 L24.5 21 L20 28.5 L22 34"
                stroke="rgba(28, 26, 46, 0.38)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              {/* Gold Kintsugi Seam filling with song progress */}
              <path
                d="M22 8.5 L18.5 15.5 L24.5 21 L20 28.5 L22 34"
                stroke="#E8B968"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                strokeDasharray="64"
                strokeDashoffset={isHolding ? 0 : crackDashOffset}
                style={{ transition: 'stroke-dashoffset 0.25s linear' }}
              />
              {/* Side micro-crack */}
              <path
                d="M24.5 21 L30 18.5"
                stroke="#E8B968"
                strokeWidth="1.9"
                strokeLinecap="round"
                opacity={mendRatio > 0.45 || isHolding ? 1 : 0.25}
              />
            </svg>
          </button>

          <span
            className="sorry-font-hand"
            style={{ fontSize: '0.72rem', color: 'rgba(251, 246, 236, 0.72)' }}
          >
            {isMended ? 'Dil jud gaya ♡' : SORRY_COPY.holdHeartHint}
          </span>
        </div>

        {/* Steaming Chai Cup (calm phase extra) */}
        {showChai && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
              opacity: 0.95,
              transition: 'opacity 0.6s ease',
            }}
            title={SORRY_COPY.chaiNote}
          >
            <div
              style={{
                width: '54px',
                height: '54px',
                borderRadius: '50%',
                background: 'rgba(13, 16, 33, 0.35)',
                border: '1.5px solid rgba(232, 185, 104, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="34" height="34" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Steam curls */}
                <path
                  d="M15 15 Q13 11 16 7"
                  stroke="#FCE09B"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  style={{ animation: 'steamCurl 2.2s ease-in-out infinite' }}
                />
                <path
                  d="M22 14 Q24 10 21 6"
                  stroke="#FBF6EC"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  style={{ animation: 'steamCurl 2.6s ease-in-out 0.5s infinite' }}
                />
                {/* Kulhad / Chai Cup */}
                <path
                  d="M10 18 L28 18 L25 32 C24.6 33.5, 13.4 33.5, 13 32 Z"
                  fill="#D68C58"
                  stroke="#1C1A2E"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <ellipse cx="19" cy="18" rx="9" ry="2.6" fill="#B56E3E" stroke="#1C1A2E" strokeWidth="1.6" />
                <ellipse cx="19" cy="18.2" rx="6.8" ry="1.6" fill="#E8B968" />
                {/* Handle */}
                <path d="M27.5 20.5 C32 20.5, 32 27.5, 26.5 27.5" stroke="#FBF6EC" strokeWidth="1.8" fill="none" />
              </svg>
            </div>
            <span className="sorry-font-hand" style={{ fontSize: '0.72rem', color: 'rgba(251, 246, 236, 0.72)' }}>
              garam chai ☕
            </span>
          </div>
        )}
      </div>
    </>
  );
}
