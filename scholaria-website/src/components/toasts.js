import { $ } from '../lib/utils.js';
import { TOAST_ICONS } from '../data/illustrations.js';

const VISIBLE_MS = 5200;
const EXIT_MS = 450;

/** Show a small notification in the bottom-left corner. `icon` is 'spark' or 'badge'. */
export function toast(title, text, icon) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `${TOAST_ICONS[icon]}<div><b></b><span></span></div>`;
  $('b', el).textContent = title;
  $('span', el).textContent = text;
  $('#toasts').append(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), EXIT_MS);
  }, VISIBLE_MS);
}
