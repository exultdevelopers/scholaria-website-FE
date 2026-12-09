/* Sections with a dark background ask for the dark-friendly cursor and island.
   Several sections can ask at once, so the class stays on while any of them does. */
const dark = new Set();
export function setDark(key, on) {
  if (on) dark.add(key);
  else dark.delete(key);
  document.documentElement.classList.toggle('on-dark', dark.size > 0);
}
