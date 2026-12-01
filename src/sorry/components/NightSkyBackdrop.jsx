import React, { useEffect, useRef } from 'react';

/**
 * Night Sky Backdrop ("Dil se Maafi")
 * Deep ink-indigo sky fading to warm dusk amber based on current mood,
 * with subtle halftone dots, film grain, and a lightweight Canvas particle layer
 * (drifting stars, fireflies, and floating paper lanterns) capped at 32 particles.
 * Automatically pauses when document.hidden is true.
 */
export default function NightSkyBackdrop({ mood, isPausedByPage = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = null;
    let visible = !document.hidden;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Strictly cap particles <= 32 for 4x CPU smoothness
    const PARTICLE_COUNT = 30;
    const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const kind = i < 16 ? 'star' : i < 25 ? 'firefly' : 'lantern';
      return {
        kind,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: kind === 'star' ? 0.8 + Math.random() * 1.4 : kind === 'firefly' ? 1.8 + Math.random() * 1.6 : 5 + Math.random() * 3.5,
        vy: kind === 'lantern' ? -(0.2 + Math.random() * 0.28) : kind === 'firefly' ? -(0.12 + Math.random() * 0.18) : 0.04 + Math.random() * 0.08,
        vx: (Math.random() - 0.5) * 0.22,
        phase: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.03,
      };
    });

    const drawStaticOrFrame = (animate) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (animate) {
          p.phase += p.speed;
          p.x += p.vx + Math.sin(p.phase) * (p.kind === 'firefly' ? 0.35 : 0.1);
          p.y += p.vy;

          if (p.y < -24) p.y = h + 20;
          if (p.y > h + 24) p.y = -20;
          if (p.x < -24) p.x = w + 20;
          if (p.x > w + 24) p.x = -20;
        }

        const pulse = 0.45 + 0.55 * Math.sin(p.phase);
        if (p.kind === 'star') {
          ctx.fillStyle = `rgba(251, 246, 236, ${0.25 + pulse * 0.55})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'firefly') {
          ctx.fillStyle = `rgba(252, 224, 155, ${0.28 + pulse * 0.6})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Tiny warm paper lantern / diya silhouette
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.globalAlpha = 0.42 + pulse * 0.32;
          ctx.fillStyle = '#E89B4C';
          ctx.beginPath();
          ctx.roundRect(-p.r * 0.7, -p.r, p.r * 1.4, p.r * 1.75, 2.5);
          ctx.fill();
          ctx.fillStyle = '#FCE09B';
          ctx.beginPath();
          ctx.arc(0, p.r * 0.15, p.r * 0.42, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    };

    if (reducedMotion) {
      drawStaticOrFrame(false);
      return () => window.removeEventListener('resize', resize);
    }

    const loop = () => {
      if (visible && !isPausedByPage) {
        drawStaticOrFrame(true);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      visible = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [isPausedByPage]);

  const skyTop = mood?.skyTop || '#0D1021';
  const skyMid = mood?.skyMid || '#1D2245';
  const skyBottom = mood?.skyBottom || '#6C3F31';

  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(175deg, ${skyTop} 0%, ${skyMid} 52%, ${skyBottom} 100%)`,
          transition: 'background 1.1s ease',
        }}
      />
      {/* Warm crescent moon glow */}
      <div
        style={{
          position: 'absolute',
          top: '8%',
          right: '10%',
          width: '68px',
          height: '68px',
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 35%, rgba(252, 224, 155, 0.32), rgba(232, 185, 104, 0.05) 68%, transparent 72%)',
        }}
      />
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      />
      <div className="sorry-halftone" />
      <div className="sorry-grain" />
    </div>
  );
}
