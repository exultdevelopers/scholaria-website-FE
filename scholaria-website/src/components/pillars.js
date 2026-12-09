import { PILLARS } from '../data/content.js';

/** "Who we are" flip cards: the front shows a promise, the back the details. */
export function renderPillars(deck) {
  deck.innerHTML = PILLARS.map(
    (p) => `
    <button type="button" class="tc" aria-pressed="false" aria-label="${p.name} card. Flip for details"
      style="--c:${p.color};--g:${p.window};--gb:${p.back}">
      <span class="tl tilt"><span class="tin">
        <span class="face">
          <span class="tbar"><b>${p.name}</b><small>${p.verb}</small></span>
          <span class="win"><svg viewBox="0 0 160 120" aria-hidden="true">${p.art}</svg></span>
          <span class="pow">${p.promise}</span>
          <span class="flipme">↻ Tap to flip</span>
        </span>
        <span class="face back">
          <span class="bh">${p.name}</span>
          <span class="bp">${p.detail}</span>
          <span class="bl">${p.list.map((item) => `<span>${item}</span>`).join('')}</span>
        </span>
      </span></span>
    </button>`,
  ).join('');

  deck.addEventListener('click', (event) => {
    const card = event.target.closest('.tc');
    if (card)
      card.setAttribute('aria-pressed', String(card.getAttribute('aria-pressed') !== 'true'));
  });
}
