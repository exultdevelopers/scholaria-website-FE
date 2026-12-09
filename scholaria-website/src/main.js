/**
 * Entry point. Renders the data-driven parts of the page, wires up interactions and runs
 * a single requestAnimationFrame loop that drives every animation.
 * See docs/DEVELOPER_GUIDE.md for how the pieces fit together.
 */
import './styles/main.css';
import { $, prefersReducedMotion } from './lib/utils.js';
import { trackPointer, decayPointer } from './lib/pointer.js';
import { sky, viewport } from './state.js';
import { createSkyCanvas } from './sky/skyCanvas.js';
import { applyTheme } from './sky/theme.js';
import { measureSections, scrollProgress, scrollToStop } from './sky/progress.js';
import { createAltimeter } from './components/altimeter.js';
import { createHeroWord } from './components/heroWord.js';
import { createIdeaField } from './components/ideaField.js';
import { renderPillars } from './components/pillars.js';
import { renderQuests } from './components/quests.js';
import { createLearningLoop } from './components/learningLoop.js';
import { createPrism } from './components/prism.js';
import { createProgrammeSheet } from './components/programmeSheet.js';
import { createEnquiryForm } from './components/enquiryForm.js';
import { createCuriosityHunt } from './components/curiosityHunt.js';
import { createPointerEffects } from './components/pointerEffects.js';
import { initReveal } from './components/reveal.js';
import { runPreloader } from './components/preloader.js';

/** Ignore sky changes smaller than this, so the theme is not recomputed every frame. */
const THEME_EPSILON = 0.002;

trackPointer();

// Render content and set up each section.
const skyCanvas = createSkyCanvas($('#sky'));
const heroWord = createHeroWord();
const ideaField = createIdeaField($('#ideas'), $('#a0'));
renderPillars($('#deck'));
const learningLoop = createLearningLoop($('#a4'), $('#track'), $('#lp'));
const prism = createPrism($('#a6'));
const enquiryForm = createEnquiryForm();
const programmeSheet = createProgrammeSheet({
  onEnquire(programmeName) {
    enquiryForm.selectProgramme(programmeName);
    setTimeout(
      () => $('#a7').scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' }),
      900,
    );
  },
});
renderQuests($('#quests'), programmeSheet.open);
const hunt = createCuriosityHunt();
const pointerEffects = createPointerEffects();
const altimeter = createAltimeter($('.alti'), scrollToStop);
initReveal();

if (window.matchMedia('(hover: none)').matches) {
  $('#hint').textContent = 'Touch and drag across the sky. You are the wind.';
}

/** Re-measure everything that depends on the window size or page layout. */
function measure() {
  viewport.width = window.innerWidth;
  viewport.height = window.innerHeight;
  skyCanvas.resize();
  measureSections();
  prism.resize();
  ideaField.build();
}

let lastFrame = performance.now();
let themedProgress = -1;

function frame(now) {
  // dt is measured in 60 fps frames, capped so a background tab does not cause a jump.
  const dt = Math.min(3, (now - lastFrame) / 16.67);
  lastFrame = now;
  sky.time += dt;

  // Ease the sky towards the scroll position.
  const target = scrollProgress();
  sky.progress += (target - sky.progress) * Math.min(1, 0.07 * dt);
  if (Math.abs(target - sky.progress) < 0.0005) sky.progress = target;
  decayPointer(dt);

  if (Math.abs(sky.progress - themedProgress) >= THEME_EPSILON) {
    themedProgress = sky.progress;
    applyTheme(sky.progress);
    altimeter.update(sky.progress);
  }
  skyCanvas.draw(dt);
  heroWord.update();
  ideaField.draw(now);
  learningLoop.update();
  prism.update(now, dt);
  pointerEffects.update(dt);
  hunt.update();

  requestAnimationFrame(frame);
}

window.addEventListener('resize', measure);

runPreloader(skyCanvas.addCloudSprite).then((hidePreloader) => {
  measure();
  skyCanvas.seed();
  requestAnimationFrame(frame);
  setTimeout(() => {
    hidePreloader();
    measure(); // Layout settles once fonts have swapped in.
  }, 450);
  setTimeout(() => $('#hint').classList.add('on'), 3200);
  setTimeout(hunt.announce, 2200);
});
