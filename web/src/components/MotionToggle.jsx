import { setPaused, useMotionPaused } from '../lib/motion.js';

/** The "pause animations" switch (WCAG 2.2.2). */
export default function MotionToggle({ className = '' }) {
  const paused = useMotionPaused();
  return (
    <button type="button" className={`motion-toggle ${className}`} aria-pressed={paused} onClick={() => setPaused(!paused)}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        {paused ? <path d="M5 3.5v9l7.5-4.5z" fill="currentColor" /> : <path d="M4.5 3.5h2.4v9H4.5zM9.1 3.5h2.4v9H9.1z" fill="currentColor" />}
      </svg>
      {paused ? 'Play animations' : 'Pause animations'}
    </button>
  );
}
