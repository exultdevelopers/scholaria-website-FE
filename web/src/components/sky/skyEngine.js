/* The sky, from the original "Ascent of Curiosity" prototype: one day's sky in eight keyframes
   (STOPS: dawn → night), soft cloud sprites your cursor blows like wind, stars, stardust and shooting
   stars at night.
   f (0–7) picks the moment of the day; the caller sets it from the scroll position.
   cloudsOnly: no sky fill, just the clouds (the hero uses this, faintly, over its own paper).
   Clouds are drawn on a half-resolution layer and tinted in one pass, so a full screen of them is cheap. */
import { STOPS } from '../../content/site.js';
import { motion, makeClock } from '../../lib/motion.js';

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const Z = STOPS.map(s => hex(s[1])); // zenith
const HZ = STOPS.map(s => hex(s[2])); // horizon
const CT = STOPS.map(s => hex(s[3])); // cloud tint
const CA = STOPS.map(s => s[4]); // cloud opacity
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const at = (arr, f) => {
  const i = Math.max(0, Math.min(arr.length - 1, Math.floor(f)));
  const j = Math.min(arr.length - 1, i + 1);
  const t = clamp(f - i);
  return Array.isArray(arr[i]) ? mix(arr[i], arr[j], t) : arr[i] + (arr[j] - arr[i]) * t;
};
const css = c => `rgb(${c.map(v => Math.round(v)).join(',')})`;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// one soft cloud: many faint radial puffs
function makeSprite() {
  const s = document.createElement('canvas');
  s.width = 256;
  s.height = 160;
  const g = s.getContext('2d');
  for (let k = 0; k < 48; k++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random());
    const x = 128 + Math.cos(a) * r * 90;
    const y = 88 + Math.sin(a) * r * 30 - (1 - r) * 16;
    const rad = 16 + Math.random() * 34 * (1.1 - r * 0.5);
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(255,255,255,.32)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, rad, 0, 7);
    g.fill();
  }
  return s;
}
let SPRITES = null;
const sprites = () => (SPRITES ||= Array.from({ length: 5 }, makeSprite));

/** the sky's colours at moment f (for things that should match it) */
export function skyAt(f) {
  return { zenith: at(Z, f), horizon: at(HZ, f), cloud: at(CT, f) };
}

export function createSkyEngine(canvas, { cloudsOnly = false, opacity = 1, density = 1 } = {}) {
  const ctx = canvas.getContext('2d');
  const layer = document.createElement('canvas');
  const lx = layer.getContext('2d');
  const clock = makeClock();
  let W = 1;
  let H = 1;
  let clouds = [];
  let stars = [];
  const dust = [];
  const shoot = [];
  const p = { x: -999, y: -999, vx: 0, vy: 0, act: 0 };
  let travel = 0;

  function seed() {
    const mob = W < 600;
    const n = Math.round((RM() ? 26 : mob ? 60 : 120) * density);
    const sp = sprites();
    clouds = Array.from({ length: n }, (_, i) => {
      const d = [0.45, 0.7, 1][i % 3]; // depth: nearer clouds are bigger and move more
      return { x: Math.random() * W, y: Math.random(), d, s: (120 + Math.random() * 230) * d * (mob ? 0.7 : 1), sp: sp[i % sp.length], a: 0.3 + Math.random() * 0.5, vx: 0, vy: 0 };
    });
    stars = cloudsOnly ? [] : Array.from({ length: mob ? 140 : 260 }, () => ({ x: Math.random(), y: Math.random(), r: 0.4 + Math.random() * 1.3, a: 0.4 + Math.random() * 0.6, p: Math.random() * 7, t: 0.5 + Math.random() * 1.5, z: Math.random() }));
  }

  function resize() {
    W = canvas.clientWidth || innerWidth;
    H = canvas.clientHeight || innerHeight;
    // soft by nature: drawn at 1x
    canvas.width = Math.round(W);
    canvas.height = Math.round(H);
    layer.width = Math.ceil(W / 2);
    layer.height = Math.ceil(H / 2);
    if (!clouds.length || Math.abs(clouds.length - Math.round((W < 600 ? 60 : 120) * density)) > 10) seed();
  }

  /** x, y in canvas pixels; call on pointer move */
  function pointer(x, y) {
    const vx = x - p.x;
    const vy = y - p.y;
    if (p.x > -999 && Math.abs(vx) < 200) {
      p.vx = p.vx * 0.5 + vx * 0.5;
      p.vy = p.vy * 0.5 + vy * 0.5;
      travel += Math.hypot(vx, vy);
    }
    p.x = x;
    p.y = y;
    p.act = 90;
  }

  /** f: moment of the day (0–7); scroll: page scroll for cloud parallax; dt: frame time in ms */
  function frame(f, scroll, time, dtMs) {
    const T = clock(time) / 16.67; // ambient time in frames (stands still while paused)
    const dt = Math.min(3, dtMs / 16.67);
    const still = motion.paused || RM();
    p.vx *= Math.pow(0.9, dt);
    p.vy *= Math.pow(0.9, dt);
    p.act -= dt;

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    if (cloudsOnly) ctx.clearRect(0, 0, W, H);
    else {
      const zen = at(Z, f);
      const hor = at(HZ, f);
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, css(zen));
      g.addColorStop(0.55, css(mix(zen, hor, 0.45)));
      g.addColorStop(1, css(hor));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // stars come out at dusk
      const sa = ss(4.4, 6.6, f);
      if (sa > 0) {
        ctx.fillStyle = '#fff';
        for (const s of stars) {
          ctx.globalAlpha = sa * s.a * (0.55 + 0.45 * Math.sin(T * 0.04 * s.t + s.p));
          ctx.beginPath();
          ctx.arc(s.x * W, (((s.y * H - scroll * 0.03 * s.z) % H) + H) % H, s.r, 0, 7);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }

    // clouds, on the half-resolution layer
    lx.setTransform(1, 0, 0, 1, 0, 0);
    lx.globalCompositeOperation = 'source-over';
    lx.clearRect(0, 0, layer.width, layer.height);
    const span = H * 1.5;
    for (const c of clouds) {
      const yy = ((((c.y * span - scroll * 0.22 * c.d) % span) + span) % span) - H * 0.25;
      const dx = c.x - p.x;
      const dy = yy - p.y;
      const dist = Math.hypot(dx, dy) || 1;
      const R = 180 + c.s * 0.55;
      if (p.act > 0 && dist < R) {
        // the cursor is wind: clouds near it are pushed along and part around it
        const k = (1 - dist / R) ** 2 * c.d;
        c.vx += (p.vx * 0.1 + (dx / dist) * 0.3) * k;
        c.vy += (p.vy * 0.1 + (dy / dist) * 0.18) * k;
      }
      c.vx *= 0.965;
      c.vy *= 0.965;
      c.x += ((still ? 0 : 0.1 + 0.16 * c.d) + c.vx) * dt;
      c.y += (c.vy * dt) / span;
      if (c.x > W + c.s) c.x = -c.s;
      else if (c.x < -c.s) c.x = W + c.s;
      const speed = Math.hypot(c.vx, c.vy);
      const st = Math.min(speed * 0.05, 0.7);
      const ang = Math.atan2(c.vy, c.vx);
      lx.setTransform(0.5, 0, 0, 0.5, 0, 0);
      lx.translate(c.x, yy);
      if (st > 0.01) {
        lx.rotate(ang);
        lx.scale(1 + st, 1 / (1 + st * 0.4)); // stretched by the wind
        lx.rotate(-ang);
      }
      lx.globalAlpha = c.a;
      lx.drawImage(c.sp, -c.s / 2, -c.s * 0.31, c.s, c.s * 0.625);
    }
    lx.setTransform(1, 0, 0, 1, 0, 0);
    lx.globalCompositeOperation = 'source-atop';
    lx.globalAlpha = 1;
    lx.fillStyle = css(at(CT, f));
    lx.fillRect(0, 0, layer.width, layer.height);
    ctx.globalAlpha = at(CA, f) * opacity;
    ctx.drawImage(layer, 0, 0, W, H);
    ctx.globalAlpha = 1;

    if (cloudsOnly) return;
    // stardust behind the cursor and shooting stars, at night
    ctx.globalCompositeOperation = 'lighter';
    const night = ss(5.2, 6.5, f);
    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.l -= 0.018 * dt;
      if (d.l <= 0) {
        dust.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = d.l * night;
      ctx.fillStyle = d.c;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r * d.l + 0.3, 0, 7);
      ctx.fill();
    }
    if (!still && f > 6.1 && Math.random() < 0.005 * dt) shoot.push({ x: W * (0.4 + Math.random() * 0.6), y: Math.random() * H * 0.4, l: 1 });
    for (let i = shoot.length - 1; i >= 0; i--) {
      const s = shoot[i];
      s.x -= 14 * dt;
      s.y += 6 * dt;
      s.l -= 0.02 * dt;
      if (s.l <= 0) {
        shoot.splice(i, 1);
        continue;
      }
      const gr = ctx.createLinearGradient(s.x, s.y, s.x + 120, s.y - 52);
      gr.addColorStop(0, `rgba(255,255,255,${s.l})`);
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = 1;
      ctx.strokeStyle = gr;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + 120, s.y - 52);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  /** at night the cursor leaves a little stardust */
  function sprinkle(f) {
    if (f > 5.2 && dust.length < 160 && !RM())
      for (let k = 0; k < 2; k++)
        dust.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 0.8 - p.vx * 0.04, vy: (Math.random() - 0.5) * 0.8 + 0.25, l: 1, r: 1 + Math.random() * 1.8, c: Math.random() < 0.3 ? '#FFE27A' : '#fff' });
  }

  return { resize, frame, pointer, sprinkle, leave: () => (p.act = 0), travel: () => travel };
}
