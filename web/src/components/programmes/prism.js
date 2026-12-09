/* The prism scene: a beam of light (carrying the children's words) enters a glass prism and leaves it as
   seven coloured rays, one per life skill. For the programmes, the rays are re-routed: each colour flows
   into the programme cards that build that skill (positions come from setRoutes()).

   Drawn on one 2D canvas with additive blending ('lighter'), so overlapping colours mix towards white
   near the prism, as real light does. Everything animatable lives in `state` and is tweened from outside;
   frame() draws it. Geometry is prepared in resize(), never per frame. */

import { dprCap } from '../../lib/device.js';
import { makeClock, motion } from '../../lib/motion.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const lp = (p, q, t) => ({ x: lerp(p.x, q.x, t), y: lerp(p.y, q.y, t) });
const smooth = t => t * t * (3 - 2 * t);
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

export function createPrism(canvas, { colors, words, labels }) {
  const ctx = canvas.getContext('2d');
  const RGB = colors.map(hex);
  const N = colors.length;

  const state = {
    beam: 0, // 0 → 1: the white beam travels to the prism
    out: 0, // 0 → 1: the rays leave the prism
    spread: 0, // 0 = one white ray, 1 = full spectrum
    words: 0, // the children's words drifting in the beam
    labels: 0, // skill names at the ends of the rays
    focus: Array(N).fill(1), // brightness of each ray of the free spectrum
    route: 0, // 0 = free spectrum, 1 = rays flow into the programme cards
  };

  let W = 1;
  let H = 1;
  let dpr = 1;
  let g = null;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

  // routed rays: key → { k, x, y, w, tx, ty, tw, a, ta }; they glide to new targets and fade in/out
  const routes = new Map();

  // dust in the light
  const motes = Array.from({ length: 70 }, () => ({ t: Math.random(), o: (Math.random() - 0.5) * 2, v: 0.03 + Math.random() * 0.05, tw: Math.random() * 6.28 }));
  const rayMotes = Array.from({ length: 90 }, () => ({ k: (Math.random() * N) | 0, t: Math.random(), o: (Math.random() - 0.5) * 2, v: 0.015 + Math.random() * 0.03, tw: Math.random() * 6.28 }));
  // the children's words, pre-drawn once
  let sprites = [];
  const makeSprites = () => {
    sprites = words.map((w, i) => {
      const c = document.createElement('canvas');
      const x = c.getContext('2d');
      const fs = 19;
      const font = `italic 400 ${fs}px 'Instrument Serif', Georgia, serif`;
      x.font = font;
      const tw = Math.ceil(x.measureText(w).width) + 16;
      c.width = tw * dpr;
      c.height = Math.ceil(fs * 1.6) * dpr;
      x.scale(dpr, dpr);
      x.font = font;
      x.fillStyle = '#fff4e2';
      x.textBaseline = 'middle';
      x.fillText(w, 8, fs * 0.8);
      return { c, w: tw, h: fs * 1.6, ph: i / words.length, o: (i % 2 ? 1 : -1) * (0.75 + ((i * 7) % 3) * 0.3) };
    });
  };

  function geometry() {
    const narrow = W < 760;
    const cx = narrow ? W * 0.3 : W * 0.43;
    const cy = narrow ? H * 0.83 : H * 0.57;
    const side = narrow ? Math.min(W * 0.26, 120) : Math.min(H * 0.25, W * 0.16);
    const A = { x: cx, y: cy - side * 0.577 };
    const B = { x: cx - side / 2, y: cy + side * 0.289 };
    const C = { x: cx + side / 2, y: cy + side * 0.289 };
    return {
      narrow,
      A,
      B,
      C,
      side,
      S: { x: -40, y: narrow ? H * 1.0 : H * 0.9 },
      E: lp(A, B, 0.6), // where the beam enters
      X: lp(A, C, 0.55), // where the rays leave
      yTop: narrow ? H * 0.64 : H * 0.06,
      yBot: narrow ? H * 1.04 : H * 0.98,
      xEnd: W + 80,
    };
  }

  function resize() {
    W = canvas.clientWidth || 1;
    H = canvas.clientHeight || 1;
    dpr = dprCap(1.5, 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g = geometry();
    makeSprites();
  }

  // the ends of the seven free rays (moved by the mouse and by `spread`)
  const ends = Array.from({ length: N }, () => ({ x: 0, y: 0 }));
  function rays(sy, my) {
    const { X, xEnd, yTop, yBot } = g;
    // with no spread, the light carries straight on as one white ray
    const straight = lerp(sy + (X.y - sy) * ((xEnd - g.S.x) / (X.x - g.S.x)), (yTop + yBot) / 2, 0.75);
    for (let k = 0; k < N; k++) {
      const fanned = lerp(yTop, yBot, k / (N - 1)) + my;
      ends[k].x = X.x + (xEnd - X.x) * state.out;
      ends[k].y = X.y + (lerp(straight, fanned, state.spread) - X.y) * state.out;
    }
  }

  // a wedge from the prism (half-width w0) to an end point (half-width w1)
  function wedge(c, e, w0, w1) {
    const { X } = g;
    const dx = e.x - X.x;
    const dy = e.y - X.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    c.beginPath();
    c.moveTo(X.x + nx * w0, X.y + ny * w0);
    c.lineTo(e.x + nx * w1, e.y + ny * w1);
    c.lineTo(e.x - nx * w1, e.y - ny * w1);
    c.lineTo(X.x - nx * w0, X.y - ny * w0);
    c.closePath();
  }
  const rayWidth = () => (lerp(3, (g.yBot - g.yTop) / (N - 1), state.spread) * 1.04 + 2) * state.out;

  // one coloured ray: a wide soft glow, then the ray itself
  function drawRay(k, e, w0, w1, f) {
    const { X } = g;
    const [r, gg, b] = RGB[k];
    for (const [mul, al] of [
      [1.9, 0.08],
      [1, 0.42],
    ]) {
      const gr = ctx.createLinearGradient(X.x, X.y, e.x, e.y);
      gr.addColorStop(0, `rgba(${r},${gg},${b},${(al * 1.5 * f).toFixed(3)})`);
      gr.addColorStop(0.5, `rgba(${r},${gg},${b},${(al * 0.8 * f).toFixed(3)})`);
      gr.addColorStop(1, `rgba(${r},${gg},${b},${(al * 0.6 * f).toFixed(3)})`);
      ctx.fillStyle = gr;
      wedge(ctx, e, w0 * mul, w1 * mul);
      ctx.fill();
    }
  }

  const clock = makeClock();
  function frame(realTime, dtMs) {
    if (!g) return;
    const time = clock(realTime); // ambient time: stands still while animations are paused
    const dt = motion.paused ? 0 : Math.min(dtMs, 50) / 1000;
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 3);
    mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 3);
    const { S: S0, E, X, A, B, C } = g;
    const sy = S0.y + mouse.y * H * 0.05;
    const S = { x: S0.x, y: sy };
    const my = -mouse.y * H * 0.06;
    rays(sy, my);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    // 1. the white beam travelling to the prism
    if (state.beam > 0) {
      const head = lp(S, E, smooth(state.beam));
      for (const [lw, al] of [
        [34, 0.035],
        [16, 0.07],
        [6, 0.22],
        [2, 0.75],
      ]) {
        ctx.strokeStyle = `rgba(255,246,228,${al})`;
        ctx.lineWidth = lw;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(S.x, S.y);
        ctx.lineTo(head.x, head.y);
        ctx.stroke();
      }
      // dust in the beam
      const dx = E.x - S.x;
      const dy = E.y - S.y;
      const L = Math.hypot(dx, dy);
      const nx = -dy / L;
      const ny = dx / L;
      for (const m of motes) {
        m.t += m.v * dt;
        if (m.t > 1) m.t -= 1;
        if (m.t > state.beam) continue;
        const a = Math.sin(Math.PI * m.t) * (0.35 + 0.35 * Math.sin(time * 2 + m.tw));
        ctx.fillStyle = `rgba(255,240,210,${a.toFixed(3)})`;
        ctx.fillRect(S.x + dx * m.t + nx * m.o * 14, S.y + dy * m.t + ny * m.o * 14, 1.6, 1.6);
      }
      // the children's words ride the beam into the prism
      if (state.words > 0.01) {
        for (const sp of sprites) {
          const t = (time * 0.022 + sp.ph) % 1;
          if (t > state.beam) continue;
          const a = smooth(clamp(t / 0.15)) * (1 - smooth(clamp((t - 0.72) / 0.26))) * state.words * 0.85;
          if (a < 0.01) continue;
          const sc = 1 - smooth(clamp((t - 0.6) / 0.4)) * 0.5;
          const x = S.x + dx * t + nx * sp.o * 34;
          const y = S.y + dy * t + ny * sp.o * 34;
          if (x - (sp.w * sc) / 2 < 6) continue; // only words fully on screen
          ctx.globalAlpha = a;
          ctx.drawImage(sp.c, x - (sp.w * sc) / 2, y - (sp.h * sc) / 2, sp.w * sc, sp.h * sc);
        }
        ctx.globalAlpha = 1;
      }
      // where the light hits the glass
      const hit = smooth(clamp((state.beam - 0.85) / 0.15));
      if (hit > 0) {
        const rg = ctx.createRadialGradient(E.x, E.y, 0, E.x, E.y, g.side * 0.55);
        rg.addColorStop(0, `rgba(255,240,214,${0.5 * hit})`);
        rg.addColorStop(0.35, `rgba(255,226,190,${0.12 * hit})`);
        rg.addColorStop(1, 'rgba(255,226,190,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(E.x - g.side, E.y - g.side, g.side * 2, g.side * 2);
        ctx.strokeStyle = `rgba(255,250,240,${0.35 * hit})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(E.x, E.y);
        ctx.lineTo(X.x, X.y);
        ctx.stroke();
      }
    }

    // 2. the free spectrum (fades out as the rays are routed into the programmes)
    const free = 1 - state.route;
    const w = rayWidth();
    if (state.out > 0.002 && free > 0.01) {
      for (let k = 0; k < N; k++) drawRay(k, ends[k], 1.5, w * 0.5, state.focus[k] * free);
      for (const m of rayMotes) {
        m.t += m.v * dt;
        if (m.t > 1) m.t -= 1;
        if (m.t > state.out) continue;
        const e = ends[m.k];
        const [r, gg, b] = RGB[m.k];
        const a = Math.sin(Math.PI * m.t) * state.focus[m.k] * free * (0.4 + 0.4 * Math.sin(time * 3 + m.tw));
        if (a < 0.02) continue;
        const half = w * m.t * 0.45 * m.o;
        const dx = e.x - X.x;
        const dy = e.y - X.y;
        const L = Math.hypot(dx, dy) || 1;
        ctx.fillStyle = `rgba(${r},${gg},${b},${a.toFixed(3)})`;
        ctx.fillRect(X.x + dx * m.t - (dy / L) * half, X.y + dy * m.t + (dx / L) * half, 2, 2);
      }
    }

    // 3. routed rays: each colour flows into the cards that build that skill
    if (routes.size) {
      const f = Math.min(1, dt * 5);
      for (const [key, r] of routes) {
        r.x += (r.tx - r.x) * f;
        r.y += (r.ty - r.y) * f;
        r.w += (r.tw - r.w) * f;
        r.a += (r.ta - r.a) * Math.min(1, dt * 4);
        if (r.ta === 0 && r.a < 0.01) {
          routes.delete(key);
          continue;
        }
        const a = r.a * state.route * state.out;
        if (a < 0.01) continue;
        // where the light lands: start from the free ray's end, so routing grows out of the spectrum
        const e = { x: lerp(ends[r.k].x, r.x, state.route), y: lerp(ends[r.k].y, r.y, state.route) };
        drawRay(r.k, e, 1.5, lerp(w * 0.5, r.w, state.route), a);
        // a bright splash where it meets the card
        const [cr, cg, cb] = RGB[r.k];
        const sg = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, r.w * 2.6 + 8);
        sg.addColorStop(0, `rgba(${cr},${cg},${cb},${(0.5 * a).toFixed(3)})`);
        sg.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
        ctx.fillStyle = sg;
        ctx.fillRect(e.x - r.w * 3 - 8, e.y - r.w * 3 - 8, r.w * 6 + 16, r.w * 6 + 16);
      }
    }

    // 4. the glass prism
    ctx.globalCompositeOperation = 'source-over';
    const glass = ctx.createLinearGradient(A.x, A.y, (B.x + C.x) / 2, B.y);
    glass.addColorStop(0, 'rgba(255,255,255,0.13)');
    glass.addColorStop(1, 'rgba(255,255,255,0.03)');
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.lineTo(B.x, B.y);
    ctx.lineTo(C.x, C.y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lerp(A.x, B.x, 0.08), lerp(A.y, B.y, 0.08));
    ctx.lineTo(lerp(A.x, B.x, 0.5), lerp(A.y, B.y, 0.5));
    ctx.stroke();

    // 5. skill names at the ends of the free rays (DOM labels; transform only when moved)
    if (labels && !g.narrow) {
      for (let k = 0; k < N; k++) {
        const el = labels[k];
        if (!el) continue;
        const e = ends[k];
        const px = X.x + (e.x - X.x) * 0.86;
        const py = X.y + (e.y - X.y) * 0.86;
        const tr = `translate3d(${px.toFixed(0)}px,${py.toFixed(0)}px,0)`;
        if (el._tr !== tr) el.style.transform = el._tr = tr;
        const op = (state.labels * free * (0.3 + 0.7 * state.focus[k])).toFixed(2);
        if (el._op !== op) el.style.opacity = el._op = op;
      }
    }
  }

  return {
    state,
    resize,
    frame,
    /** where the rays should flow: [{ key, k, x, y, w }] (empty = none) */
    setRoutes(list) {
      for (const r of routes.values()) r.ta = 0;
      for (const t of list) {
        let r = routes.get(t.key);
        if (!r) {
          const e = ends[t.k];
          r = { k: t.k, x: e.x, y: e.y, w: t.w, a: 0 };
          routes.set(t.key, r);
        }
        Object.assign(r, { tx: t.x, ty: t.y, tw: t.w, ta: 1 });
      }
    },
    get narrow() {
      return g?.narrow;
    },
    pointer(nx, ny) {
      mouse.tx = clamp(nx, -1, 1);
      mouse.ty = clamp(ny, -1, 1);
    },
  };
}
