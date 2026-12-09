/* Section-by-section scrolling ("one scroll, one section").

   Every element with [data-page] is a page. A wheel flick, trackpad swipe, touch swipe or
   arrow / Page / Space key moves exactly one page, with one smooth glide.
   - Trackpads keep firing wheel events for a second after the fingers lift ("inertia"). After each
     glide we wait for the wheel to go quiet before listening again, so one swipe never skips two pages.
   - A page taller than the screen is paged through first, then the next page follows.
   - Lenis (when present) only performs the glides; it ignores raw input itself (see App.jsx).
   - With reduced motion the jumps are instant. */

let lenis = null;
export const setLenis = l => (lenis = l);

const DURATION = 1.6; // slow and calm: one page per gesture
// easeInOutCubic: starts moving straight away (no laggy start), then settles gently
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let animating = false;
let quiet = false; // waiting for trackpad inertia to die down
let lastWheel = 0;
let lastAbs = 0; // strength of the previous wheel event
let accum = 0;
let accumTimer = 0;

const pages = () => [...document.querySelectorAll('[data-page]')];
// very short windows (e.g. 400% browser zoom): paging steps aside and the page scrolls normally (WCAG 1.4.10)
const free = () => innerHeight < 480;
const pageTop = el => el.getBoundingClientRect().top + scrollY;
const current = () => (lenis ? lenis.scroll : scrollY);

function glide(y, offset = 0) {
  const max = document.documentElement.scrollHeight - innerHeight;
  const top = Math.max(0, Math.min(max, Math.round(y + offset)));
  if (Math.abs(top - current()) < 2) return false;
  animating = true;
  const done = () => {
    animating = false;
    quiet = true;
  };
  if (lenis && !RM()) {
    lenis.scrollTo(top, { duration: DURATION, easing: ease, force: true, lock: true, onComplete: done });
  } else {
    window.scrollTo({ top, behavior: 'instant' });
    setTimeout(done, 60);
  }
  return true;
}

/** Where one step in direction `dir` (+1 down, -1 up) should land. */
function stepTarget(dir) {
  const els = pages();
  if (!els.length) return null;
  const y = current();
  const vh = innerHeight;
  const tops = els.map(pageTop);
  let i = 0;
  for (let k = 0; k < els.length; k++) if (tops[k] <= y + 4) i = k;
  const bottom = tops[i] + els[i].offsetHeight;
  if (dir > 0) {
    if (bottom - (y + vh) > 8) return Math.min(y + vh * 0.85, bottom - vh); // more of this page below
    return i + 1 < els.length ? tops[i + 1] : null;
  }
  if (y - tops[i] > 8) return Math.max(tops[i], y - vh * 0.85); // back up within this page
  if (i === 0) return null;
  const prevBottom = tops[i - 1] + els[i - 1].offsetHeight;
  return Math.max(tops[i - 1], prevBottom - vh);
}

function step(dir) {
  const t = stepTarget(dir);
  if (t == null || !glide(t)) quiet = true;
}

/** Smoothly go to a section (used by links such as "us" and the island menu). */
export function scrollToTarget(target) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  glide(pageTop(el));
}

/* ---------- input ---------- */
function onWheel(e) {
  if (e.ctrlKey || free()) return; // pinch-zoom on trackpads, or a very short window
  e.preventDefault();
  const now = performance.now();
  const gap = now - lastWheel;
  lastWheel = now;
  const a = Math.abs(e.deltaY);
  const rising = a > lastAbs * 1.6 + 6;
  lastAbs = a;
  if (animating) return;
  if (quiet) {
    // Trackpad inertia never gets stronger, while a new swipe starts with a clear jump in strength
    // (or after a pause). Anything else right after a glide is the tail of the last swipe.
    if (gap < 400 && !rising) return;
    quiet = false;
  }
  accum += e.deltaY;
  clearTimeout(accumTimer);
  accumTimer = setTimeout(() => (accum = 0), 220);
  if (Math.abs(accum) < 28) return; // ignore tiny nudges
  const dir = Math.sign(accum);
  accum = 0;
  step(dir);
}

let touchY = null;
function onTouchStart(e) {
  touchY = e.touches.length === 1 && !free() ? e.touches[0].clientY : null;
}
function onTouchMove(e) {
  if (touchY !== null && e.cancelable) e.preventDefault(); // the page moves only by whole sections
}
function onTouchEnd(e) {
  if (touchY === null) return;
  const dy = touchY - e.changedTouches[0].clientY;
  touchY = null;
  if (animating || Math.abs(dy) < 40) return;
  quiet = false;
  step(Math.sign(dy));
}

const KEYS = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 };
function onKey(e) {
  const t = e.target;
  if (t.closest?.('input, textarea, select, [contenteditable="true"]')) return;
  if (e.altKey || e.ctrlKey || e.metaKey || free()) return;
  // Space must still press a focused button, link or summary (WCAG 2.1.1)
  if (e.key === ' ' && t.closest?.('button, a, summary, label, [role="button"], [role="link"]')) return;
  let dir = KEYS[e.key];
  if (e.key === ' ' && e.shiftKey) dir = -1;
  if (e.key === 'Home' || e.key === 'End') {
    e.preventDefault();
    const els = pages();
    if (els.length && !animating) glide(pageTop(e.key === 'Home' ? els[0] : els[els.length - 1]));
    return;
  }
  if (!dir) return;
  e.preventDefault();
  if (!animating) {
    quiet = false;
    step(dir);
  }
}

// after a resize, settle on the top of the page you were on
let resizeTimer = 0;
function onResize() {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (animating) return;
    const els = pages();
    const y = current();
    let best = null;
    for (const el of els) {
      const t = pageTop(el);
      if (t <= y + innerHeight / 2) best = t;
    }
    if (best != null && Math.abs(best - y) > 2 && els.every(el => el.offsetHeight <= innerHeight + 4)) glide(best);
  }, 200);
}

/** Turn on section paging. Returns a function that turns it off. */
export function enablePaging() {
  addEventListener('wheel', onWheel, { passive: false });
  addEventListener('touchstart', onTouchStart, { passive: true });
  addEventListener('touchmove', onTouchMove, { passive: false });
  addEventListener('touchend', onTouchEnd, { passive: true });
  addEventListener('keydown', onKey);
  addEventListener('resize', onResize);
  return () => {
    removeEventListener('wheel', onWheel);
    removeEventListener('touchstart', onTouchStart);
    removeEventListener('touchmove', onTouchMove);
    removeEventListener('touchend', onTouchEnd);
    removeEventListener('keydown', onKey);
    removeEventListener('resize', onResize);
    clearTimeout(accumTimer);
    clearTimeout(resizeTimer);
  };
}
