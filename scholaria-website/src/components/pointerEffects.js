import { $, $$, prefersReducedMotion } from '../lib/utils.js';
import { pointer } from '../state.js';

/**
 * Desktop pointer niceties:
 * - the "wisp" cursor, which grows and shows a label over `[data-cursor]` elements;
 * - 3D tilt on `.tilt` cards; magnetic pull on `.mag` buttons.
 * The wisp is hidden on touch screens by CSS.
 */
export function createPointerEffects() {
  const wisp = $('#wisp');
  const position = { x: -99, y: -99 };

  document.addEventListener('pointerover', (event) => {
    const target = event.target.closest('[data-cursor]');
    wisp.classList.toggle('big', Boolean(target));
    wisp.textContent = target ? target.dataset.cursor : '';
  });

  if (!prefersReducedMotion) {
    $$('.tilt').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const box = card.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        card.style.transform = `rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg) translateY(-4px)`;
        // --mx/--my drive the holographic sheen on pillar cards.
        card.style.setProperty('--mx', `${((x + 0.5) * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${((y + 0.5) * 100).toFixed(1)}%`);
      });
      card.addEventListener('pointerleave', () => (card.style.transform = ''));
    });

    $$('.mag').forEach((button) => {
      button.addEventListener('pointermove', (event) => {
        const box = button.getBoundingClientRect();
        const x = event.clientX - box.left;
        const y = event.clientY - box.top;
        // --mx/--my position the light spot on primary buttons.
        button.style.setProperty('--mx', `${x}px`);
        button.style.setProperty('--my', `${y}px`);
        button.style.transform = `translate(${((x - box.width / 2) * 0.18).toFixed(1)}px,${((y - box.height / 2) * 0.3).toFixed(1)}px)`;
      });
      button.addEventListener('pointerleave', () => (button.style.transform = ''));
    });
  }

  /** Ease the wisp towards the pointer. Called every frame. */
  function update(dt) {
    position.x += (pointer.x - position.x) * 0.22 * dt;
    position.y += (pointer.y - position.y) * 0.22 * dt;
    wisp.style.transform = `translate(${position.x}px,${position.y}px)`;
  }

  return { update };
}
