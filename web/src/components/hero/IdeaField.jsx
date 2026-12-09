import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { dprCap } from '../../lib/device.js';
import { IDEAS } from '../../content/site.js';
import { deferInit } from '../../lib/defer.js';
import { makeClock, motion } from '../../lib/motion.js';

/** How fast a click pulse travels, px per second. The letters use it to time their hop. */
export const PULSE_SPEED = 620;

const FONT = {
  ser: s => `italic 400 ${s}px 'Instrument Serif', Georgia, serif`,
  sf: s => `500 ${s}px Inter, 'Nirmala UI', 'Noto Sans Malayalam', system-ui, sans-serif`,
  mono: s => `400 ${s * 0.72}px 'Space Mono', ui-monospace, monospace`
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const INK = [14, 26, 58];
const CORAL = [232, 74, 68];

/**
 * The hero background: a field of ideas.
 * Things children learn (π, E = mc², അ, ♪, "why?") drift faintly over exercise-book paper.
 * Near the cursor they light up and join with thin lines, like a mind connecting what it knows.
 * A click sends a pulse that lights up every idea it passes. When nobody is exploring,
 * small constellations form on their own.
 */
/* Also used behind the programmes scrapbook, on the dark room: there the ideas are cream and each lights
   up in one of the seven skill colours. Props:
   base       colour of the resting ideas and their links ([r, g, b])
   accents    colours an idea lights up in (one per idea, cycling)
   activeRef  optional ref: the field only draws while activeRef.current is true
   pinned     the field sits in a pinned (sticky) stage at the top of the screen */
export default function IdeaField({ apiRef, wordRef, base = INK, accents = [CORAL], activeRef, pinned = false }) {
  const canvasRef = useRef(null);

  useEffect(() => deferInit(() => {
    const cv = canvasRef.current;
    const ctx = cv.getContext('2d');
    const host = cv.parentElement;
    const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0;
    let H = 0;
    let items = [];
    const pulses = [];
    const m = { x: -9999, y: -9999, in: false, last: 0 };
    const par = { x: 0, y: 0 };
    // geometry is measured on resize only, never inside the frame loop (reading layout there causes stutter)
    const geo = { top: 0, left: 0, wl: 0, wt: 0, wr: 0, wb: 0 };
    const measure = () => {
      const hr = host.getBoundingClientRect();
      geo.left = hr.left + scrollX;
      geo.top = hr.top + scrollY;
      // the word and the line under it stay readable: ideas behind them are fainter
      const w1 = wordRef?.current?.getBoundingClientRect();
      const w2 = wordRef?.current?.nextElementSibling?.getBoundingClientRect() ?? w1;
      if (!w1) return;
      geo.wl = Math.min(w1.left, w2.left) - hr.left - 20;
      geo.wt = w1.top - hr.top - 20;
      geo.wr = Math.max(w1.right, w2.right) - hr.left + 20;
      geo.wb = w2.bottom - hr.top + 20;
    };

    const shuffled = [...IDEAS].sort(() => Math.random() - 0.5);
    // Each idea is drawn once into a small bitmap (ink and coral versions); frames only stamp the bitmaps.
    // Shaping text with fillText 30+ times a frame was the most expensive part of the hero.
    let dpr = 1;
    const SP = 1.16; // sprites are made at the largest size an idea reaches when lit
    const sprite = (it, rgb) => {
      const c = document.createElement('canvas');
      const x = c.getContext('2d');
      const font = FONT[it.f](it.size * SP);
      x.font = font;
      const w = Math.ceil(x.measureText(it.t).width + it.size * 0.6);
      const h = Math.ceil(it.size * SP * 1.7);
      c.width = Math.max(1, w * dpr);
      c.height = Math.max(1, h * dpr);
      x.scale(dpr, dpr);
      x.font = font;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillStyle = `rgb(${rgb})`;
      x.fillText(it.t, w / 2, h / 2);
      return { c, w, h };
    };
    const makeSprites = () => {
      for (const it of items) {
        it.ink = sprite(it, base);
        it.coral = sprite(it, it.acc);
      }
    };
    const build = () => {
      dpr = dprCap(1.5, 1); // faint background marks don't need full retina resolution
      W = host.clientWidth;
      H = host.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // one idea per cell of a jittered grid, so they spread evenly without looking gridded
      const small = W < 640;
      const cell = Math.max(small ? 120 : 165, Math.sqrt((W * H) / (small ? 22 : 36)));
      const cols = Math.max(1, Math.round(W / cell));
      const rows = Math.max(1, Math.round(H / cell));
      const cw = W / cols;
      const ch = H / rows;
      items = [];
      let n = 0;
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const z = 0.45 + Math.random() * 0.55; // depth: nearer ideas are bigger, clearer and move more
          items.push({
            ...shuffled[n % shuffled.length],
            acc: accents[n++ % accents.length],
            x: (c + 0.18 + Math.random() * 0.64) * cw,
            y: (r + 0.18 + Math.random() * 0.64) * ch,
            z,
            size: (15 + z * 24) * (small ? 0.85 : 1),
            ph: Math.random() * Math.PI * 2,
            sp: 0.6 + Math.random() * 0.8,
            h: 0,
            px: 0,
            py: 0
          });
        }
      makeSprites();
      measure();
      if (RM) draw(0, 16.7);
    };

    const draw = (time, dtMs) => {
      const dt = Math.min(dtMs, 50) / 16.7;
      const mx = m.x - (pinned ? 0 : geo.left - scrollX);
      const my = m.y - (pinned ? 0 : geo.top - scrollY);
      const R = Math.min(270, Math.max(170, W * 0.2));
      const { wl, wt, wr: wrr, wb } = geo;

      // gentle parallax towards the cursor
      const tx = m.in ? (mx - W / 2) * -0.025 : 0;
      const ty = m.in ? (my - H / 2) * -0.025 : 0;
      par.x += (tx - par.x) * 0.04 * dt;
      par.y += (ty - par.y) * 0.04 * dt;

      for (const p of pulses) {
        p.r += (PULSE_SPEED * Math.min(dtMs, 50)) / 1000;
        p.a = 1 - p.r / p.max;
      }
      while (pulses.length && pulses[0].a <= 0) pulses.shift();

      const decay = Math.pow(0.982, dt);
      for (const it of items) {
        const t = time * 0.001 * it.sp;
        it.px = it.x + Math.sin(t * 0.35 + it.ph) * 16 * it.z + par.x * it.z;
        it.py = it.y + Math.cos(t * 0.29 + it.ph) * 12 * it.z + par.y * it.z;
        let target = 0;
        if (m.in) target = Math.pow(clamp(1 - Math.hypot(it.px - mx, it.py - my) / R), 1.3);
        for (const p of pulses) {
          const band = Math.abs(Math.hypot(it.px - p.x, it.py - p.y) - p.r);
          if (band < 60) target = Math.max(target, (1 - band / 60) * p.a);
        }
        it.h = target > it.h ? it.h + (target - it.h) * Math.min(1, 0.25 * dt) : it.h * decay;
        it.dim = it.px > wl && it.px < wrr && it.py > wt && it.py < wb ? 0.4 : 1;
      }

      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round';

      // connections between lit ideas
      const LINK = R * 1.3;
      for (let i = 0; i < items.length; i++) {
        const a = items[i];
        if (a.h < 0.08) continue;
        for (let j = i + 1; j < items.length; j++) {
          const b = items[j];
          if (b.h < 0.08) continue;
          const dx = b.px - a.px;
          const dy = b.py - a.py;
          const d = Math.hypot(dx, dy);
          if (d > LINK || d < 1) continue;
          const al = Math.min(a.h, b.h) * (1 - d / LINK) * 0.55 * Math.min(a.dim, b.dim);
          const ra = a.size * 0.75;
          const rb = b.size * 0.75;
          if (d < ra + rb + 4) continue;
          ctx.strokeStyle = `rgba(${base},${al.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.px + (dx / d) * ra, a.py + (dy / d) * ra);
          ctx.lineTo(b.px - (dx / d) * rb, b.py - (dy / d) * rb);
          ctx.stroke();
        }
      }
      // threads from the cursor to the ideas it is near
      if (m.in) {
        for (const it of items) {
          if (it.h < 0.15) continue;
          const dx = it.px - mx;
          const dy = it.py - my;
          const d = Math.hypot(dx, dy) || 1;
          const ri = it.size * 0.75;
          if (d < ri + 10) continue;
          ctx.strokeStyle = `rgba(${it.acc},${(it.h * 0.45 * it.dim).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.setLineDash([2, 5]);
          ctx.beginPath();
          ctx.moveTo(mx + (dx / d) * 10, my + (dy / d) * 10);
          ctx.lineTo(it.px - (dx / d) * ri, it.py - (dy / d) * ri);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      // the pulse itself: a faint ring
      for (const p of pulses) {
        ctx.strokeStyle = `rgba(${accents[0]},${(p.a * 0.22).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      // the ideas
      for (const it of items) {
        if (!it.ink) continue;
        const h = it.h;
        const alpha = (0.09 + 0.1 * it.z + h * 0.78) * it.dim;
        const k = clamp(h * 1.4) * 0.85; // how coral the idea is
        const sc = (1 + h * 0.16) / SP;
        const w = it.ink.w * sc;
        const hh = it.ink.h * sc;
        const x = it.px - w / 2;
        const y = it.py - hh / 2;
        if (k < 0.995) {
          ctx.globalAlpha = alpha * (1 - k);
          ctx.drawImage(it.ink.c, x, y, w, hh);
        }
        if (k > 0.005) {
          ctx.globalAlpha = alpha * k;
          ctx.drawImage(it.coral.c, x, y, w, hh);
        }
      }
      ctx.globalAlpha = 1;
    };

    // when nobody is exploring, a few neighbouring ideas connect on their own
    const idle = RM
      ? 0
      : setInterval(() => {
          if (document.hidden || motion.paused || performance.now() - m.last < 3500 || !items.length) return;
          const a = items[(Math.random() * items.length) | 0];
          if (a.dim < 1) return;
          const near = items
            .filter(b => b !== a)
            .sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))
            .slice(0, 2 + ((Math.random() * 2) | 0));
          [a, ...near].forEach((it, i) => gsap.to(it, { h: 0.75, duration: 0.9, delay: i * 0.25, ease: 'power2.out' }));
        }, 3200);

    const onMove = e => {
      m.x = e.clientX;
      m.y = e.clientY;
      m.in = e.pointerType === 'mouse';
      m.last = performance.now();
    };
    const onOut = e => {
      if (!e.relatedTarget) m.in = false;
    };
    addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseout', onOut);

    apiRef.current = {
      pulse(x, y) {
        if (RM) return;
        pulses.push({ x: x - (pinned ? 0 : geo.left - scrollX), y: y - (pinned ? 0 : geo.top - scrollY), r: 0, a: 1, max: Math.hypot(W, H) * 0.55 });
        m.last = performance.now();
      }
    };

    let visible = true;
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting), { rootMargin: '-2px 0px' }); // edge-touching ≠ visible
    io.observe(host);
    const ro = new ResizeObserver(build);
    ro.observe(host);
    build();
    document.fonts.ready.then(() => {
      makeSprites(); // again, now with the real fonts
      measure();
      if (RM) draw(0, 16.7);
    });
    // the word settles size after its font loads and its intro runs; re-measure then
    const late = setTimeout(measure, 1800);
    addEventListener('resize', measure);
    const clock = makeClock();
    const frame = (time, dtMs) => visible && !RM && (!activeRef || activeRef.current) && draw(clock(time * 1000), dtMs);
    gsap.ticker.add(frame);

    return () => {
      gsap.ticker.remove(frame);
      clearInterval(idle);
      clearTimeout(late);
      removeEventListener('resize', measure);
      removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseout', onOut);
      io.disconnect();
      ro.disconnect();
      items.forEach(it => gsap.killTweensOf(it));
      apiRef.current = null;
    };
    // colours are fixed per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [apiRef, wordRef]);

  return <canvas ref={canvasRef} className="ideas" />;
}
