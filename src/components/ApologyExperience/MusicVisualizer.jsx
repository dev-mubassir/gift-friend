import React from 'react';

export default function MusicVisualizer({ isPlaying, progress = 0, title }) {
  const heights = [14, 22, 18, 29, 16, 26, 20, 30, 17, 24];
  return (
    <div className="apology-player" aria-label={`Music player: ${title}`}>
      <div className="apology-bars" aria-hidden="true">
        {heights.map((height, index) => (
          <span
            key={index}
            style={{
              height: `${isPlaying ? height : Math.max(5, height * 0.35)}px`,
              animationDelay: `${index * 70}ms`,
            }}
            className={isPlaying ? 'active' : ''}
          />
        ))}
      </div>
      <div className="apology-progress" aria-hidden="true">
        <span style={{ width: `${Math.max(0, Math.min(progress * 100, 100))}%` }} />
      </div>
    </div>
  );
}
