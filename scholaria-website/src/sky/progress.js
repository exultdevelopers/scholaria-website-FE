import { $$, clamp, prefersReducedMotion } from '../lib/utils.js';
import { LAST_STOP } from '../data/sky.js';

/** Document-relative top of every `[data-alt]` section, one per sky stop. */
let sectionTops = [];

export function measureSections() {
  sectionTops = $$('[data-alt]').map((el) => el.getBoundingClientRect().top + window.scrollY);
}

/** Sky progress for the current scroll position: section index plus progress through it. */
export function scrollProgress() {
  const y = window.scrollY;
  let i = 0;
  while (i < sectionTops.length - 1 && y >= sectionTops[i + 1]) i++;
  if (i >= LAST_STOP) return LAST_STOP;
  return i + clamp((y - sectionTops[i]) / (sectionTops[i + 1] - sectionTops[i]));
}

/** Scroll so that sky stop `i` is reached. */
export function scrollToStop(i) {
  window.scrollTo({ top: sectionTops[i] + 1, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
}
