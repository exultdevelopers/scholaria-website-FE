import { $, $$, clamp, hexToRgb, lerp, prefersReducedMotion } from '../lib/utils.js';
import { viewport } from '../state.js';
import { BEAM_WORDS, SKILLS, SPECTRUM } from '../data/content.js';

const RAYS = SPECTRUM.map(hexToRgb);
const RAY_COUNT = RAYS.length;
/** Animation targets for each scroll step: -1 before the section, 0 = beam only, 1 = split into rays. */
const STEP_TARGETS = {
  [-1]: { beam: 0, words: 0, out: 0, spread: 0, labels: 0 },
  0: { beam: 1, words: 1, out: 0, spread: 0, labels: 0 },
  1: { beam: 1, words: 0.6, out: 1, spread: 1, labels: 1 },
};
/** How quickly each property eases towards its target. */
const EASE_RATE = { beam: 1.3, out: 1.6, spread: 1.2, words: 1.8, labels: 2.2 };

const pointAlong = (p, q, t) => ({ x: lerp(p.x, q.x, t), y: lerp(p.y, q.y, t) });
const smooth = (t) => t * t * (3 - 2 * t);

/**
 * 8 km: "Because a light switched on." A beam of light carrying the children's words
 * enters a glass prism; on the next scroll step it splits into seven coloured rays,
 * one per life skill. Pinned with position: sticky; driven by scroll.
 */
export function createPrism(section) {
  const canvas = $('#prism', section);
  const ctx = canvas.getContext('2d');
  const skillItems = (withMeaning) =>
    SKILLS.map((s, k) =>
      withMeaning
        ? `<li>${s.name}: ${s.meaning}</li>`
        : `<li style="--c:${SPECTRUM[k]}">${s.name}</li>`,
    ).join('');
  $('#plabels', section).innerHTML = skillItems(false);
  $('#pchips', section).innerHTML = skillItems(false);
  $('#pskills', section).innerHTML = skillItems(true);
  const labels = $$('#plabels li', section);
  const blocks = $$('.pblock', section);

  const state = { beam: 0, out: 0, spread: 0, words: 0, labels: 0 };
  const target = { ...state };
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const rayEnds = Array.from({ length: RAY_COUNT }, () => ({ x: 0, y: 0 }));
  const beamMotes = Array.from({ length: 70 }, () => ({
    t: Math.random(),
    offset: (Math.random() - 0.5) * 2,
    speed: 0.03 + Math.random() * 0.05,
    twinkle: Math.random() * 6.28,
  }));
  const rayMotes = Array.from({ length: 90 }, () => ({
    ray: (Math.random() * RAY_COUNT) | 0,
    t: Math.random(),
    offset: (Math.random() - 0.5) * 2,
    speed: 0.015 + Math.random() * 0.03,
    twinkle: Math.random() * 6.28,
  }));
  let width = 1;
  let height = 1;
  let dpr = 1;
  let geo = null;
  let wordSprites = [];
  let visible = false;
  let step = null;

  function makeWordSprites() {
    const fontSize = 19;
    const font = `italic 400 ${fontSize}px 'Instrument Serif',Georgia,serif`;
    wordSprites = BEAM_WORDS.map((word, i) => {
      const sprite = document.createElement('canvas');
      const x = sprite.getContext('2d');
      x.font = font;
      const w = Math.ceil(x.measureText(word).width) + 16;
      sprite.width = w * dpr;
      sprite.height = Math.ceil(fontSize * 1.6) * dpr;
      x.scale(dpr, dpr);
      x.font = font;
      x.fillStyle = '#fff4e2';
      x.textBaseline = 'middle';
      x.fillText(word, 8, fontSize * 0.8);
      return {
        canvas: sprite,
        w,
        h: fontSize * 1.6,
        phase: i / BEAM_WORDS.length,
        offset: (i % 2 ? 1 : -1) * (0.75 + ((i * 7) % 3) * 0.3),
      };
    });
  }

  /**
   * Portrait screens (phones, upright tablets) stack the copy above the prism; see prism.css.
   * Must match the CSS media query that shows .pchips instead of the ray labels.
   */
  const stackedQuery = window.matchMedia(
    '(max-width: 759px), (max-width: 1099px) and (orientation: portrait)',
  );
  /** Bottom of each copy block (step 0 and step 1) in stage pixels, measured on resize. */
  let copyBottoms = [0, 0];

  function triangle(cx, cy, side) {
    const A = { x: cx, y: cy - side * 0.577 };
    const B = { x: cx - side / 2, y: cy + side * 0.289 };
    const C = { x: cx + side / 2, y: cy + side * 0.289 };
    return { A, B, C, side, entry: pointAlong(A, B, 0.6), exit: pointAlong(A, C, 0.55) };
  }

  /**
   * Stacked layout: the prism is centred in the space under the copy. The beam rises from the
   * lower-left and the rays fan out evenly to the right edge, so they never cover the text.
   */
  function stackedGeometry(copyBottom) {
    const top = Math.min(copyBottom, height * 0.62);
    const free = height - top;
    const cx = width * 0.36;
    const cy = top + free * 0.5;
    const prism = triangle(cx, cy, Math.min(width * 0.32, free * 0.42, 180));
    const spread = Math.min(free * 0.4, width * 0.42);
    return {
      stacked: true,
      ...prism,
      source: { x: -40, y: Math.min(height + 20, cy + (cx + 40) * 0.6) },
      fanTop: prism.exit.y - spread,
      fanBottom: prism.exit.y + spread,
      rayEndX: width + 80,
    };
  }

  /** Landscape tablets and desktops: copy on the left, prism centre-left, labelled rays. */
  function wideGeometry() {
    const tablet = width < 1100;
    const prism = triangle(
      tablet ? width * 0.5 : width * 0.43,
      tablet ? height * 0.66 : height * 0.57,
      Math.min(height * 0.25, width * 0.16),
    );
    return {
      stacked: false,
      ...prism,
      source: { x: -40, y: height * 0.9 },
      fanTop: height * 0.06,
      fanBottom: height * 0.98,
      rayEndX: width + 80,
    };
  }

  function measureCopyBottoms() {
    const copy = blocks[0].parentElement;
    copyBottoms = blocks.map((block) => copy.offsetTop + block.offsetHeight + 28);
  }

  function resize() {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    if (stackedQuery.matches) measureCopyBottoms();
    geo = stackedQuery.matches ? stackedGeometry(copyBottoms[0]) : wideGeometry();
    makeWordSprites();
  }

  /** Where each ray ends: bundled straight at first, then fanned out by `spread`. */
  function updateRayEnds(sourceY, tilt) {
    const { exit, rayEndX, fanTop, fanBottom, source } = geo;
    const straightY = lerp(
      sourceY + (exit.y - sourceY) * ((rayEndX - source.x) / (exit.x - source.x)),
      (fanTop + fanBottom) / 2,
      0.75,
    );
    for (let k = 0; k < RAY_COUNT; k++) {
      const fanY = lerp(fanTop, fanBottom, k / (RAY_COUNT - 1)) + tilt;
      rayEnds[k].x = exit.x + (rayEndX - exit.x) * state.out;
      rayEnds[k].y = exit.y + (lerp(straightY, fanY, state.spread) - exit.y) * state.out;
    }
  }

  function wedgePath(end, startHalfWidth, endHalfWidth) {
    const { exit } = geo;
    const dx = end.x - exit.x;
    const dy = end.y - exit.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    ctx.beginPath();
    ctx.moveTo(exit.x + nx * startHalfWidth, exit.y + ny * startHalfWidth);
    ctx.lineTo(end.x + nx * endHalfWidth, end.y + ny * endHalfWidth);
    ctx.lineTo(end.x - nx * endHalfWidth, end.y - ny * endHalfWidth);
    ctx.lineTo(exit.x - nx * startHalfWidth, exit.y - ny * startHalfWidth);
    ctx.closePath();
  }

  function drawRay(k, end, startHalfWidth, endHalfWidth) {
    const { exit } = geo;
    const [r, g, b] = RAYS[k];
    // A wide soft glow, then the brighter core.
    for (const [widthScale, alpha] of [
      [1.9, 0.08],
      [1, 0.42],
    ]) {
      const fill = ctx.createLinearGradient(exit.x, exit.y, end.x, end.y);
      fill.addColorStop(0, `rgba(${r},${g},${b},${(alpha * 1.5).toFixed(3)})`);
      fill.addColorStop(0.5, `rgba(${r},${g},${b},${(alpha * 0.8).toFixed(3)})`);
      fill.addColorStop(1, `rgba(${r},${g},${b},${(alpha * 0.6).toFixed(3)})`);
      ctx.fillStyle = fill;
      wedgePath(end, startHalfWidth * widthScale, endHalfWidth * widthScale);
      ctx.fill();
    }
  }

  function drawBeam(time, dt, source) {
    const { entry, exit } = geo;
    const head = pointAlong(source, entry, smooth(state.beam));
    ctx.lineCap = 'round';
    for (const [lineWidth, alpha] of [
      [34, 0.035],
      [16, 0.07],
      [6, 0.22],
      [2, 0.75],
    ]) {
      ctx.strokeStyle = `rgba(255,246,228,${alpha})`;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      ctx.moveTo(source.x, source.y);
      ctx.lineTo(head.x, head.y);
      ctx.stroke();
    }

    const dx = entry.x - source.x;
    const dy = entry.y - source.y;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len;
    const ny = dx / len;

    for (const mote of beamMotes) {
      mote.t += mote.speed * dt;
      if (mote.t > 1) mote.t -= 1;
      if (mote.t > state.beam) continue;
      const alpha = Math.sin(Math.PI * mote.t) * (0.35 + 0.35 * Math.sin(time * 2 + mote.twinkle));
      ctx.fillStyle = `rgba(255,240,210,${alpha.toFixed(3)})`;
      ctx.fillRect(
        source.x + dx * mote.t + nx * mote.offset * 14,
        source.y + dy * mote.t + ny * mote.offset * 14,
        1.6,
        1.6,
      );
    }

    // The children's words ride along the beam, fading in and shrinking near the prism.
    if (state.words > 0.01) {
      for (const sprite of wordSprites) {
        const t = (time * 0.022 + sprite.phase) % 1;
        if (t > state.beam) continue;
        const alpha =
          smooth(clamp(t / 0.15)) * (1 - smooth(clamp((t - 0.72) / 0.26))) * state.words * 0.85;
        if (alpha < 0.01) continue;
        const scale = 1 - smooth(clamp((t - 0.6) / 0.4)) * 0.5;
        const x = source.x + dx * t + nx * sprite.offset * 34;
        const y = source.y + dy * t + ny * sprite.offset * 34;
        if (x - (sprite.w * scale) / 2 < 6) continue;
        ctx.globalAlpha = alpha;
        ctx.drawImage(
          sprite.canvas,
          x - (sprite.w * scale) / 2,
          y - (sprite.h * scale) / 2,
          sprite.w * scale,
          sprite.h * scale,
        );
      }
      ctx.globalAlpha = 1;
    }

    // Glow where the beam hits the glass, plus the refracted segment inside the prism.
    const hit = smooth(clamp((state.beam - 0.85) / 0.15));
    if (hit > 0) {
      const glow = ctx.createRadialGradient(entry.x, entry.y, 0, entry.x, entry.y, geo.side * 0.55);
      glow.addColorStop(0, `rgba(255,240,214,${0.5 * hit})`);
      glow.addColorStop(0.35, `rgba(255,226,190,${0.12 * hit})`);
      glow.addColorStop(1, 'rgba(255,226,190,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(entry.x - geo.side, entry.y - geo.side, geo.side * 2, geo.side * 2);
      ctx.strokeStyle = `rgba(255,250,240,${0.35 * hit})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(entry.x, entry.y);
      ctx.lineTo(exit.x, exit.y);
      ctx.stroke();
    }
  }

  function drawRays(time, dt) {
    const { exit, fanTop, fanBottom } = geo;
    const endWidth =
      (lerp(3, (fanBottom - fanTop) / (RAY_COUNT - 1), state.spread) * 1.04 + 2) * state.out;
    for (let k = 0; k < RAY_COUNT; k++) drawRay(k, rayEnds[k], 1.5, endWidth * 0.5);

    for (const mote of rayMotes) {
      mote.t += mote.speed * dt;
      if (mote.t > 1) mote.t -= 1;
      if (mote.t > state.out) continue;
      const end = rayEnds[mote.ray];
      const [r, g, b] = RAYS[mote.ray];
      const alpha = Math.sin(Math.PI * mote.t) * (0.4 + 0.4 * Math.sin(time * 3 + mote.twinkle));
      if (alpha < 0.02) continue;
      const half = endWidth * mote.t * 0.45 * mote.offset;
      const dx = end.x - exit.x;
      const dy = end.y - exit.y;
      const len = Math.hypot(dx, dy) || 1;
      ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
      ctx.fillRect(
        exit.x + dx * mote.t - (dy / len) * half,
        exit.y + dy * mote.t + (dx / len) * half,
        2,
        2,
      );
    }
  }

  function drawPrismGlass() {
    const { A, B, C } = geo;
    ctx.globalCompositeOperation = 'source-over';
    const glass = ctx.createLinearGradient(A.x, A.y, (B.x + C.x) / 2, B.y);
    glass.addColorStop(0, 'rgba(255,255,255,0.16)');
    glass.addColorStop(1, 'rgba(255,255,255,0.04)');
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.lineTo(B.x, B.y);
    ctx.lineTo(C.x, C.y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // Highlight along the left face.
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lerp(A.x, B.x, 0.08), lerp(A.y, B.y, 0.08));
    ctx.lineTo(lerp(A.x, B.x, 0.5), lerp(A.y, B.y, 0.5));
    ctx.stroke();
  }

  /** Skill labels sit along each ray, kept clear of the altimeter on the right edge. */
  function placeLabels() {
    if (geo.stacked) return;
    const { exit } = geo;
    const opacity = state.labels.toFixed(2);
    labels.forEach((label, k) => {
      const end = rayEnds[k];
      const t = Math.min(0.74, (width - 130 - exit.x) / (end.x - exit.x));
      const transform = `translate3d(${(exit.x + (end.x - exit.x) * t).toFixed(0)}px,${(exit.y + (end.y - exit.y) * t).toFixed(0)}px,0)`;
      // Only touch the DOM when something actually changed.
      if (label.dataset.transform !== transform) {
        label.style.transform = transform;
        label.dataset.transform = transform;
      }
      if (label.dataset.opacity !== opacity) {
        label.style.opacity = opacity;
        label.dataset.opacity = opacity;
      }
    });
  }

  function render(time, dtMs) {
    const dt = Math.min(dtMs, 50) / 1000;
    // When stacked, the prism glides down as the taller second copy block (with chips) appears.
    if (geo.stacked) geo = stackedGeometry(lerp(copyBottoms[0], copyBottoms[1], smooth(state.out)));
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 3);
    mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 3);
    const source = { x: geo.source.x, y: geo.source.y + mouse.y * height * 0.05 };
    updateRayEnds(source.y, -mouse.y * height * 0.06);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';
    if (state.beam > 0) drawBeam(time, dt, source);
    if (state.out > 0.002) drawRays(time, dt);
    drawPrismGlass();
    placeLabels();
  }

  /** Called every frame. Works out the scroll step, eases the state and draws when on screen. */
  function update(now, dtFrames) {
    const box = section.getBoundingClientRect();
    visible = box.top < viewport.height && box.bottom > 0;
    const scrolled = clamp(-box.top / (box.height - viewport.height));
    const nextStep = box.top > viewport.height * 0.4 ? -1 : scrolled < 0.42 ? 0 : 1;
    if (nextStep !== step) {
      step = nextStep;
      Object.assign(target, STEP_TARGETS[step]);
      blocks.forEach((block) =>
        block.classList.toggle('on', Number(block.dataset.b) === Math.max(0, step)),
      );
    }
    if (!visible || !geo) return;
    for (const key in target) {
      state[key] = prefersReducedMotion
        ? target[key]
        : state[key] +
          (target[key] - state[key]) * Math.min(1, dtFrames * 0.016 * EASE_RATE[key] * 3);
    }
    render(now / 1000, dtFrames * 16.67);
  }

  // Desktop only: the beam and rays lean slightly towards the mouse.
  section.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    mouse.tx = clamp((event.clientX / window.innerWidth) * 2 - 1, -1, 1);
    mouse.ty = clamp((event.clientY / window.innerHeight) * 2 - 1, -1, 1);
  });
  document.fonts?.ready.then(() => geo && makeWordSprites());

  return { resize, update };
}
