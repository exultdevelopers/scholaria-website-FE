import { PROGRAMMES, SKILLS } from '../data/content.js';

/** Programme cards on floating islands. Clicking anywhere on a card opens its detail page. */
export function renderQuests(container, onOpen) {
  container.innerHTML = PROGRAMMES.map(
    (p, i) => `
    <article class="isle" data-p="${i}" data-cursor="Open" style="--c:${p.color};--isl:${p.islandColor}">
      <div class="art">
        <div class="lift">
          <span class="lvl">Quest ${i + 1}</span>
          <svg viewBox="0 0 200 150" aria-hidden="true"><use href="#isl"/><use href="#${p.islandIcon}"/></svg>
        </div>
        <div class="shd"></div>
      </div>
      <div class="cc">
        <h3>${p.name}</h3>
        <p class="tag">${p.tagline}</p>
        <p class="sks-h">Skills it builds</p>
        <ul class="sks">${p.skills.map((k) => `<li>${SKILLS[k].name}</li>`).join('')}</ul>
        <button type="button" class="btn pri sm" style="background:${p.color}">Begin quest →</button>
      </div>
    </article>`,
  ).join('');

  container.addEventListener('click', (event) => {
    const card = event.target.closest('[data-p]');
    if (card) onOpen(Number(card.dataset.p));
  });
}
