import { useEffect, useState } from 'react';

/* "Pause animations" (WCAG 2.2.2 Pause, Stop, Hide).
   Ambient motion that starts by itself (drifting ideas, dust in the light, stars, clouds, birds, the rotating
   word, glows) stops while paused. Things the visitor triggers, like scrolling to the next step, still play.
   The choice is remembered on this device. Each animation engine reads time through its own clock,
   which simply stands still while paused. */
const KEY = 'scholaria-motion';
let stored = null;
try {
  stored = localStorage.getItem(KEY);
} catch {
  /* storage may be blocked */
}
export const motion = { paused: stored === 'paused' };
if (typeof document !== 'undefined') document.documentElement.classList.toggle('still', motion.paused);

const subs = new Set();
export function setPaused(p) {
  motion.paused = p;
  try {
    localStorage.setItem(KEY, p ? 'paused' : 'playing');
  } catch {
    /* fine: just not remembered */
  }
  document.documentElement.classList.toggle('still', p);
  subs.forEach(f => f(p));
}
export const onMotion = f => {
  subs.add(f);
  return () => subs.delete(f);
};

/** A clock for ambient animation: it advances with real time, and stands still while paused. */
export function makeClock() {
  let last = null;
  let v = 0;
  return t => {
    if (last === null) last = t;
    const d = t - last;
    last = t;
    if (!motion.paused) v += d;
    return v;
  };
}

export function useMotionPaused() {
  const [p, setP] = useState(motion.paused);
  useEffect(() => onMotion(setP), []);
  return p;
}
