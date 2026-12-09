import { useEffect, useRef } from 'react';
import { ALT_M, CLIMB } from '../../content/site.js';
import { scrollToTarget } from '../../lib/scroll.js';

/* The altimeter from the original prototype, as a scrollbar: the page is a climb from the ground
   ("Curious?", 0 m) to the night sky ("What will you wonder about next?", ∞). Each section is a stop
   you can fly to. Hidden on small screens, where the island menu does the same job. */
const fmt = v => (v < 1000 ? `${Math.round(v / 10) * 10} m` : `${(v / 1000).toFixed(1)} km`);

export default function Altimeter() {
  const ref = useRef(null);
  const mk = useRef(null);
  const rd = useRef(null);
  const btns = useRef([]);
  useEffect(() => {
    let max = 1;
    let tops = [];
    const place = () => {
      max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      tops = CLIMB.map(s => {
        const el = document.getElementById(s.id);
        return el ? Math.min(max, el.getBoundingClientRect().top + scrollY) : 0;
      });
      tops.forEach((t, i) => {
        const b = btns.current[i];
        if (b) b.style.top = `${(t / max) * 100}%`;
      });
      update();
    };
    let raf = 0;
    let last = '';
    const update = () => {
      raf = 0;
      const y = scrollY;
      // the readout climbs section by section: each section's top is its altitude
      let i = 0;
      while (i < tops.length - 2 && y >= tops[i + 1]) i++;
      const span = Math.max(1, tops[i + 1] - tops[i]);
      const k = Math.max(0, Math.min(1, (y - tops[i]) / span));
      const v = ALT_M[i] + (ALT_M[i + 1] - ALT_M[i]) * k;
      const label = y >= tops[tops.length - 1] - 4 ? 'Alt ∞' : `Alt ${fmt(v)}`;
      const top = `${((Math.min(y, max) / max) * 100).toFixed(2)}%`;
      mk.current.style.top = rd.current.style.top = top;
      if (label !== last) rd.current.textContent = last = label;
      const el = ref.current;
      el.classList.add('moving');
      clearTimeout(el._t);
      el._t = setTimeout(() => el.classList.remove('moving'), 1200);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    place();
    document.fonts.ready.then(place);
    const ro = new ResizeObserver(place);
    ro.observe(document.body);
    addEventListener('scroll', onScroll, { passive: true });
    return () => {
      ro.disconnect();
      removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <nav className="alti" ref={ref} aria-label="Altitude: jump to a section">
      <i className="alti-rail" aria-hidden="true" />
      {CLIMB.map((s, i) => (
        <button key={s.id} type="button" ref={el => (btns.current[i] = el)} onClick={() => scrollToTarget('#' + s.id)}>
          <span className="alti-at">{s.alt}</span> {s.label}
        </button>
      ))}
      <i className="alti-mk" ref={mk} aria-hidden="true" />
      <span className="alti-rd" ref={rd} aria-hidden="true">
        Alt 0 m
      </span>
    </nav>
  );
}
