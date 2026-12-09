import { $ } from '../lib/utils.js';
import { ALTITUDES, LAST_STOP, SKY_STOPS } from '../data/sky.js';

/**
 * The altitude rail on the right: one button per sky stop, a glowing marker
 * and a readout that follows the scroll position. It replaces the browser scrollbar.
 */
export function createAltimeter(nav, onSelect) {
  const marker = $('#mk', nav);
  const readout = $('#rd', nav);

  ALTITUDES.forEach((stop, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = stop.label;
    button.style.top = `${(i / LAST_STOP) * 100}%`;
    button.setAttribute('aria-label', `Fly to ${SKY_STOPS[i].name}`);
    button.addEventListener('click', () => onSelect(i));
    nav.append(button);
  });

  function update(progress) {
    const i = Math.min(Math.floor(progress), LAST_STOP - 1);
    const metres =
      ALTITUDES[i].metres + (ALTITUDES[i + 1].metres - ALTITUDES[i].metres) * (progress - i);
    readout.textContent =
      progress > LAST_STOP - 0.03
        ? 'Alt ∞'
        : `Alt ${metres < 1000 ? `${Math.round(metres / 10) * 10} m` : `${(metres / 1000).toFixed(1)} km`}`;
    const top = `${(progress / LAST_STOP) * 100}%`;
    marker.style.top = top;
    readout.style.top = top;
  }

  return { update };
}
