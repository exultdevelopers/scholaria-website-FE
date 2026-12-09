import { pointer } from '../state.js';

/** How many frames the pointer stays "active" after it last moved (90 ≈ 1.5 s). */
const ACTIVE_FRAMES = 90;

/** Track the pointer. Velocity is smoothed so a single jumpy event cannot fling the clouds. */
export function trackPointer() {
  window.addEventListener(
    'pointermove',
    (event) => {
      const dx = event.clientX - pointer.x;
      const dy = event.clientY - pointer.y;
      if (pointer.x > -999 && Math.abs(dx) < 200) {
        pointer.vx = pointer.vx * 0.5 + dx * 0.5;
        pointer.vy = pointer.vy * 0.5 + dy * 0.5;
        pointer.travel += Math.hypot(dx, dy);
      }
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.activeFrames = ACTIVE_FRAMES;
    },
    { passive: true },
  );
}

/** Let velocity fade out between events. `dt` is measured in 60 fps frames. */
export function decayPointer(dt) {
  pointer.vx *= 0.9 ** dt;
  pointer.vy *= 0.9 ** dt;
  pointer.activeFrames -= dt;
}
