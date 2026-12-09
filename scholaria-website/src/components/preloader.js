import { $ } from '../lib/utils.js';

const FONT_TIMEOUT_MS = 2500;
const CLOUD_SPRITES = 5;

/**
 * "Counting clouds… n %": paints the cloud sprites a few at a time, waits for web fonts
 * (at most 2.5 s), then parts like a cloud. Resolves when the page is ready to animate.
 */
export async function runPreloader(addCloudSprite) {
  const screen = $('#pre');
  const percent = $('#pct');
  let shown = 0;
  let goal = 0;

  const tick = () => {
    shown += (goal - shown) * 0.2;
    percent.textContent = Math.round(shown);
    if (shown < 99.5) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  for (let i = 0; i < CLOUD_SPRITES; i++) {
    addCloudSprite();
    goal = (i + 1) * 14;
    await new Promise((resolve) => setTimeout(resolve, 60));
  }
  await Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, FONT_TIMEOUT_MS)),
  ]);
  goal = 100;

  return function hide() {
    screen.classList.add('done');
  };
}
