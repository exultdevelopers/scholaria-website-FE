import { $$, clamp, prefersReducedMotion } from '../lib/utils.js';

/**
 * Scroll-in effects:
 * - `.rv` text is split into words that fade and un-blur one after another.
 * - `.cnt[data-to]` numbers count up from zero.
 */
export function initReveal() {
  $$('.rv').forEach(splitIntoWords);

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        if (entry.target.classList.contains('cnt')) countUp(entry.target);
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.3 },
  );
  $$('.rv, .cnt').forEach((el) => observer.observe(el));
}

/** Wrap every word (and every inline element, e.g. <em>) in a staggered `.w` span. */
function splitIntoWords(el) {
  const parts = [];
  el.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      for (const word of node.textContent.split(/(\s+)/)) {
        if (!word) continue;
        parts.push(
          /^\s+$/.test(word)
            ? document.createTextNode(' ')
            : Object.assign(document.createElement('span'), { className: 'w', textContent: word }),
        );
      }
    } else {
      const wrapper = document.createElement('span');
      wrapper.className = 'w';
      wrapper.append(node.cloneNode(true));
      parts.push(wrapper);
    }
  });
  el.textContent = '';
  let index = 0;
  for (const part of parts) {
    if (part.className === 'w') part.style.setProperty('--i', index++);
    el.append(part);
  }
}

function countUp(el) {
  const to = Number(el.dataset.to);
  if (prefersReducedMotion) {
    el.textContent = to;
    return;
  }
  const start = performance.now();
  const step = (now) => {
    const t = clamp((now - start) / 1600);
    el.textContent = Math.round(to * (1 - (1 - t) ** 3));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
