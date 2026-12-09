/** Small DOM and maths helpers shared by every module. */

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

/** True when the visitor has asked the operating system for less motion. */
export const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
export const lerp = (from, to, t) => from + (to - from) * t;

/** Hermite smoothstep. Swapping edge0 and edge1 gives the inverted curve. */
export const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

export const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mixRgb = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
export const rgbCss = (rgb) => `rgb(${rgb.map((v) => v | 0).join(',')})`;

/** Relative luminance (0 dark … 1 light) of an [r, g, b] colour. */
export const luminance = ([r, g, b]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
