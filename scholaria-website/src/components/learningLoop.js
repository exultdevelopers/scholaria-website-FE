import { $$, clamp } from '../lib/utils.js';
import { viewport } from '../state.js';
import { LOOP_STEPS } from '../data/content.js';

/**
 * "How learning feels here": the section is pinned while vertical scrolling
 * slides the four step cards sideways and fills the progress bar.
 */
export function createLearningLoop(section, track, progressBar) {
  track.innerHTML = LOOP_STEPS.map(
    (step, i) => `
    <div class="frame" style="--fc:${step.color};--fbg:${step.tint}">
      <div class="fart"><svg viewBox="0 0 150 130" aria-hidden="true">${step.icon}</svg></div>
      <div>
        <b>Step ${i + 1} of ${LOOP_STEPS.length}</b>
        <h3>${step.title}</h3>
        <p>${step.text}</p>
        <ul>${step.points.map((point) => `<li>${point}</li>`).join('')}</ul>
        <span class="why">${step.takeaway}</span>
      </div>
    </div>`,
  ).join('');
  const frames = $$('.frame', track);

  /** Phones show the steps as a plain vertical list (see learning-loop.css), so nothing moves. */
  const phone = window.matchMedia('(max-width: 640px)');

  function update() {
    if (phone.matches) {
      if (track.style.transform) {
        track.style.transform = '';
        frames.forEach((frame) => frame.classList.remove('on'));
      }
      return;
    }
    const box = section.getBoundingClientRect();
    const progress = clamp(-box.top / (box.height - viewport.height));
    const maxShift = track.scrollWidth - track.clientWidth;
    track.style.transform = `translateX(${(-progress * maxShift).toFixed(1)}px)`;
    progressBar.style.width = `${progress * 100}%`;
    const activeIndex = Math.min(frames.length - 1, Math.floor(progress * frames.length));
    frames.forEach((frame, i) => frame.classList.toggle('on', i === activeIndex));
  }

  return { update };
}
