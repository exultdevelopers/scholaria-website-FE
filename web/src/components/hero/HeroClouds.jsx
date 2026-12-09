import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { createSkyEngine } from '../sky/skyEngine.js';
import { deferInit } from '../../lib/defer.js';

/* Clouds drifting across the hero's morning sky (the sky the rest of the page climbs into).
   The cursor blows them like wind. Drawn only while the hero is on screen. */
export default function HeroClouds() {
  const ref = useRef(null);
  useEffect(
    () =>
      deferInit(() => {
        const canvas = ref.current;
        const sky = createSkyEngine(canvas, { cloudsOnly: true, opacity: 1, density: 0.8 });
        sky.resize();
        const ro = new ResizeObserver(() => sky.resize());
        ro.observe(canvas);
        const tick = (time, dtMs) => sky.frame(1, scrollY, time * 1000, dtMs);
        let on = false;
        const io = new IntersectionObserver(
          ([en]) => {
            if (en.isIntersecting === on) return;
            on = en.isIntersecting;
            if (on) gsap.ticker.add(tick);
            else gsap.ticker.remove(tick);
          },
          { rootMargin: '-2px 0px' }
        );
        io.observe(canvas);
        const onMove = e => {
          const r = canvas.getBoundingClientRect();
          sky.pointer(e.clientX - r.left, e.clientY - r.top);
        };
        addEventListener('pointermove', onMove, { passive: true });
        return () => {
          gsap.ticker.remove(tick);
          io.disconnect();
          ro.disconnect();
          removeEventListener('pointermove', onMove);
        };
      }),
    []
  );
  return <canvas className="hero-clouds" ref={ref} aria-hidden="true" />;
}
