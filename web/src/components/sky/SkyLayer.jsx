import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { createSkyEngine } from './skyEngine.js';
import { skyAnchors, skyF } from '../../lib/skyMap.js';
import { setDark } from '../../lib/theme.js';
import { CLIMB } from '../../content/site.js';

/**
 * The sky behind the climb, from the original prototype: it moves through one day as you scroll
 * (see lib/skyMap.js), with clouds your cursor blows like wind, and stars, stardust and shooting stars
 * at night. The hero keeps its own paper; every section after it is transparent over this sky.
 * It only draws while one of those sections is on screen.
 */
export default function SkyLayer() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const sky = createSkyEngine(canvas);
    let A = [];
    const measure = () => {
      sky.resize();
      A = skyAnchors();
    };
    measure();
    document.fonts.ready.then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);

    let f = skyF(A, scrollY);
    let shown = false;
    const tick = (time, dtMs) => {
      const target = skyF(A, scrollY);
      f += (target - f) * Math.min(1, (dtMs / 1000) * 4);
      if (Math.abs(target - f) < 0.002) f = target;
      sky.frame(f, scrollY, time * 1000, dtMs);
    };
    // draw only while a section of the sky is on screen
    const on = new Set();
    const io = new IntersectionObserver(
      es => {
        es.forEach(e => (e.isIntersecting ? on.add(e.target) : on.delete(e.target)));
        const vis = on.size > 0;
        if (vis && !shown) gsap.ticker.add(tick);
        if (!vis && shown) gsap.ticker.remove(tick);
        shown = vis;
      },
      { rootMargin: '-2px 0px' }
    );
    CLIMB.slice(1).forEach(s => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    const onMove = e => {
      if (!shown) return;
      sky.pointer(e.clientX, e.clientY);
      sky.sprinkle(f);
    };
    addEventListener('pointermove', onMove, { passive: true });
    // the island and the other fixed controls switch to their dark style once the sky is dark
    const darkCheck = setInterval(() => setDark('sky', shown && f > 4.7), 300);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      ro.disconnect();
      removeEventListener('pointermove', onMove);
      clearInterval(darkCheck);
      setDark('sky', false);
    };
  }, []);
  return <canvas className="sky-layer" ref={ref} aria-hidden="true" />;
}
