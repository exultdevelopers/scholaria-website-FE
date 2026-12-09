import { $, $$ } from '../lib/utils.js';
import { burst, chime } from '../lib/effects.js';
import { pointer, sky } from '../state.js';
import { BADGES, SPARK_FACTS } from '../data/content.js';
import { toast } from './toasts.js';

const TOTAL_SPARKS = 7;
/** Pointer distance (px) that earns the Wind Maker badge. */
const WIND_MAKER_DISTANCE = 6000;

/**
 * The curiosity hunt: seven glowing sparks hidden through the page. Each one reveals a fact;
 * the nav chip counts them. Badges are awarded for exploring.
 */
export function createCuriosityHunt() {
  const chip = $('#hunt');
  const dots = $$('#pd i');
  const count = $('#hcount');
  const earned = new Set();
  let found = 0;

  function award(key) {
    if (earned.has(key)) return;
    earned.add(key);
    toast(BADGES[key].title, BADGES[key].text, 'badge');
  }

  $$('main .spark').forEach((spark, i) => {
    spark.addEventListener('click', () => {
      if (spark.classList.contains('got')) return;
      spark.classList.add('got');
      const box = spark.getBoundingClientRect();
      burst(box.left + box.width / 2, box.top + box.height / 2);
      chime();

      found++;
      dots[found - 1].classList.add('on');
      chip.setAttribute('aria-label', `Curiosity hunt: ${found} of ${TOTAL_SPARKS} sparks found`);
      count.textContent = `${found} of ${TOTAL_SPARKS} found so far.`;
      chip.classList.add('bump');
      setTimeout(() => chip.classList.remove('bump'), 350);

      toast(`Spark ${found} of ${TOTAL_SPARKS}`, SPARK_FACTS[i] ?? SPARK_FACTS[0], 'spark');
      if (found === TOTAL_SPARKS) setTimeout(() => award('star'), 900);
    });
  });

  // The chip toggles a short explanation; any other click closes it.
  chip.addEventListener('click', (event) => {
    event.stopPropagation();
    chip.setAttribute('aria-expanded', String(chip.getAttribute('aria-expanded') !== 'true'));
  });
  document.addEventListener('click', () => chip.setAttribute('aria-expanded', 'false'));

  /** Called every frame to check the exploration badges. */
  function update() {
    if (sky.progress > 0.6) award('cloud');
    if (sky.progress > 6.95) award('owl');
    if (pointer.travel > WIND_MAKER_DISTANCE) award('wind');
  }

  function announce() {
    toast(
      'The curiosity hunt is on',
      'Seven glowing sparks are hidden in the sky. Tap them to collect facts. Your count is up in the top bar.',
      'spark',
    );
  }

  return { update, announce };
}
