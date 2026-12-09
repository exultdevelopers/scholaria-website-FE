import { useEffect, useRef } from 'react';
import { scrollToTarget } from '../lib/scroll.js';

/**
 * "Back to top": appears once you've scrolled past the first screen; one click glides back to "Curious?".
 * The ring around it fills as you move down the page, so it also shows how far along you are.
 * Scroll handling only writes two style values, at most once per frame.
 */
const R = 21;
const C = 2 * Math.PI * R;

export default function BackToTop() {
  const ref = useRef(null);
  const ring = useRef(null);

  useEffect(() => {
    const el = ref.current;
    let raf = 0;
    let shown = null;
    let lastDash = '';
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      const y = scrollY;
      const on = y > innerHeight * 0.6;
      if (on !== shown) {
        shown = on;
        el.classList.toggle('on', on);
        el.tabIndex = on ? 0 : -1;
      }
      const dash = (C * (1 - Math.min(1, max > 0 ? y / max : 0))).toFixed(1);
      if (dash !== lastDash) ring.current.style.strokeDashoffset = lastDash = dash;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <button type="button" className="totop" ref={ref} aria-label="Back to top" tabIndex={-1} onClick={() => scrollToTarget('#top')}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle className="totop-track" cx="24" cy="24" r={R} />
        <circle className="totop-ring" ref={ring} cx="24" cy="24" r={R} strokeDasharray={C.toFixed(1)} strokeDashoffset={C.toFixed(1)} />
        <path className="totop-arrow" d="M24 31V17M17.5 23.5 24 17l6.5 6.5" />
      </svg>
    </button>
  );
}
