import { $, $$, clamp, prefersReducedMotion } from '../lib/utils.js';
import { pointer, sky, viewport } from '../state.js';
import { QUESTION_MARK } from '../data/illustrations.js';

const WORD = 'Curious?';

/**
 * The "Curious?" headline. Each letter floats, gets pushed by the pointer like wind,
 * springs back, and grows bolder as the pointer gets close (variable font weight).
 */
export function createHeroWord() {
  const heading = $('#word');
  heading.innerHTML = [...WORD]
    .map((ch) =>
      ch === '?'
        ? `<span aria-hidden="true" class="qm">${QUESTION_MARK}</span>`
        : `<span aria-hidden="true">${ch}</span>`,
    )
    .join('');

  const letters = $$('span', heading)
    .filter((el) => el.parentElement === heading)
    .map((el) => ({
      el,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      weight: 300,
      isMark: el.classList.contains('qm'),
    }));

  function update() {
    if (window.scrollY > viewport.height * 1.1) return;
    const active = pointer.activeFrames > 0;

    letters.forEach((letter, i) => {
      const box = letter.el.getBoundingClientRect();
      const centreX = box.left + box.width / 2 - letter.x;
      const centreY = box.top + box.height / 2 - letter.y;
      const distance = Math.hypot(pointer.x - centreX, pointer.y - centreY);

      // Spring physics: pushed by pointer velocity, pulled home, damped.
      const push = active ? clamp(1 - distance / 260) : 0;
      letter.vx += pointer.vx * push * 0.32 - letter.x * 0.05;
      letter.vy += pointer.vy * push * 0.32 - letter.y * 0.05;
      letter.vx *= 0.86;
      letter.vy *= 0.86;
      letter.x += letter.vx;
      letter.y += letter.vy;

      const targetWeight = 300 + 500 * (active ? clamp(1 - distance / 420) : 0);
      letter.weight += (targetWeight - letter.weight) * 0.1;

      const float = prefersReducedMotion ? 0 : Math.sin(sky.time * 0.035 + i * 0.7) * 7;
      letter.el.style.transform = `translate(${letter.x.toFixed(1)}px,${(letter.y + float).toFixed(1)}px) rotate(${(letter.x * 0.25).toFixed(1)}deg)`;
      letter.el.style.fontVariationSettings = `"wght" ${letter.weight | 0}`;
      // The SVG question mark thickens its stroke to match the letters' weight.
      if (letter.isMark)
        letter.el.style.setProperty('--qw', (6 + (letter.weight - 300) / 50).toFixed(1));
    });
  }

  return { update };
}
