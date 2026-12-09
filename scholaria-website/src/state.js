/**
 * Shared runtime state, read by the animation modules on every frame.
 * Each object has one owner that writes to it; everything else only reads.
 */

/** Window size in CSS pixels. Owner: main.js (resize). */
export const viewport = { width: window.innerWidth, height: window.innerHeight };

/**
 * Pointer position and velocity. Owner: lib/pointer.js.
 * `activeFrames` counts down after the last move; above 0 the pointer counts as "active".
 */
export const pointer = { x: -999, y: -999, vx: 0, vy: 0, activeFrames: 0, travel: 0 };

/**
 * Sky progress: 0 = dawn … 7 = night, fractional in between. Owner: main.js.
 * `time` is a frame clock (1 unit = one 60 fps frame) used by idle animations.
 */
export const sky = { progress: 0, time: 0 };
