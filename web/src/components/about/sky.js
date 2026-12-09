/* The About sky: night → dawn → morning behind the giant "scholaria" horizon.
   state.p     0 = pre-dawn, 1 = sunrise, 2 = morning (the sky colours blend between them)
   state.sun   0 → 1: the sun climbs from behind the letters
   state.flock 0 → 1: a flock of small birds flies in and forms "100+" in the sky
   Everything is prepared in resize(); frame() only draws. */

import { dprCap } from '../../lib/device.js';
import { makeClock, motion } from '../../lib/motion.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixc = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));

// [top, middle, horizon] for each phase
const SKIES = [
  ['#07060d', '#1a1230', '#3b2347'],
  ['#2b2d6b', '#a2648f', '#ffb98b'],
  ['#5fa8ef', '#b9dcfb', '#fff1e3'],
].map(s => s.map(hex));
const GLOW = [hex('#8a4a7a'), hex('#ffb072'), hex('#fff6de')];

export function createSky(canvas, { label = '100+' } = {}) {
  const ctx = canvas.getContext('2d');
  const state = { p: 0, sun: 0, flock: 0 };
  let W = 1;
  let H = 1;
  let dpr = 1;
  let horizon = 0; // top of the letters
  let stars = [];
  let birds = [];
  let clouds = [];
  const mouse = { x: -9999, y: -9999, sx: 0 };

  function makeFlock() {
    // sample the shape of "100+" and give each bird a place in it
    const narrow = W < 760;
    const fs = narrow ? Math.min(W * 0.3, 150) : Math.min(W * 0.21, H * 0.32, 320);
    const c = document.createElement('canvas');
    const x = c.getContext('2d');
    c.width = Math.ceil(fs * 2.6);
    c.height = Math.ceil(fs * 1.1);
    x.font = `700 ${fs}px Geist, Inter, system-ui, sans-serif`;
    x.textBaseline = 'middle';
    x.fillText(label, 0, c.height / 2);
    const tw = Math.ceil(x.measureText(label).width);
    const data = x.getImageData(0, 0, c.width, c.height).data;
    const step = Math.max(4.5, fs / 24); // dense enough for the digits to read clearly
    const pts = [];
    for (let yy = 0; yy < c.height; yy += step)
      for (let xx = 0; xx < tw; xx += step) {
        const jx = xx + (Math.random() - 0.5) * step * 0.5;
        const jy = yy + (Math.random() - 0.5) * step * 0.5;
        if (data[(Math.round(jy) * c.width + Math.round(jx)) * 4 + 3] > 140) pts.push([jx, jy]);
      }
    const cx = narrow ? W * 0.5 : W * 0.7;
    const cy = narrow ? H * 0.64 : H * 0.33;
    const ox = cx - tw / 2;
    const oy = cy - c.height / 2;
    const old = birds;
    birds = pts.map(([px, py], i) => {
      const b = old[i] || { x: -60 - Math.random() * W * 0.5, y: H * (0.1 + Math.random() * 0.5), vx: 0, vy: 0, ph: Math.random() * 6.28, f: 9 + Math.random() * 5 };
      b.tx = ox + px;
      b.ty = oy + py;
      b.hx = -80 - Math.random() * W * 0.4; // where it waits, off to the left
      b.hy = H * (0.05 + Math.random() * 0.55);
      b.s = step * (0.5 + Math.random() * 0.16);
      return b;
    });
  }

  function resize(h) {
    W = canvas.clientWidth || 1;
    H = canvas.clientHeight || 1;
    dpr = dprCap(1.5, 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    if (h != null) horizon = h;
    stars = Array.from({ length: Math.round((W * H) / 9000) }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.75, r: Math.random() * 1.2 + 0.3, tw: Math.random() * 6.28 }));
    clouds = Array.from({ length: 6 }, (_, i) => ({
      x: Math.random() * W,
      y: H * (0.1 + (i % 3) * 0.12 + Math.random() * 0.05),
      s: (W < 760 ? 0.6 : 1) * (60 + Math.random() * 60),
      v: 4 + Math.random() * 6,
      puffs: Array.from({ length: 4 }, (_, k) => [(k - 1.5) * 0.9 + Math.random() * 0.3, (Math.random() - 0.5) * 0.4, 0.7 + Math.random() * 0.5]),
    }));
    makeFlock();
  }

  const clock = makeClock();
  function frame(realTime, dtMs) {
    const time = clock(realTime); // ambient time: stands still while animations are paused
    const realDt = Math.min(dtMs, 50) / 1000; // the flock still answers the scroll
    const dt = motion.paused ? 0 : realDt;
    const p = state.p;
    const k = clamp(p, 0, 2);
    const i0 = Math.min(1, Math.floor(k));
    const t = k - i0;
    const sky = SKIES[i0].map((c, j) => mixc(c, SKIES[i0 + 1][j], t));
    const glow = mixc(GLOW[i0], GLOW[i0 + 1], t);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    // the sky
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, `rgb(${sky[0]})`);
    g.addColorStop(0.55, `rgb(${sky[1]})`);
    g.addColorStop(1, `rgb(${sky[2]})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // stars, fading as the day comes
    const night = clamp(1 - p * 1.1);
    if (night > 0.01) {
      ctx.fillStyle = '#fff';
      for (const s of stars) {
        const a = night * (0.45 + 0.45 * Math.sin(time * 1.3 + s.tw));
        if (a < 0.03) continue;
        ctx.globalAlpha = a;
        ctx.fillRect(s.x, s.y, s.r, s.r);
      }
      ctx.globalAlpha = 1;
    }

    // the sun, leaning slightly towards the cursor
    mouse.sx += ((mouse.x > -999 ? (mouse.x / W - 0.5) * W * 0.06 : 0) - mouse.sx) * Math.min(1, realDt * 2);
    const R = Math.min(W, H) * 0.085;
    // on wide screens the sun rises to the right of the words, so it never glows behind the text
    const sx = W * (W < 760 ? 0.5 : 0.64) + mouse.sx;
    const rise = smooth(clamp(state.sun));
    const sy = lerp(horizon + R * 1.4, Math.min(horizon - R * 2.2, H * 0.36), rise);
    // the glow over the horizon
    const hg = ctx.createRadialGradient(sx, sy, 0, sx, sy, Math.max(W, H) * 0.75);
    const ga = lerp(0.35, 0.7, clamp(p)) * (p > 1 ? lerp(1, 0.55, p - 1) : 1);
    hg.addColorStop(0, `rgba(${glow},${ga})`);
    hg.addColorStop(0.35, `rgba(${glow},${ga * 0.35})`);
    hg.addColorStop(1, `rgba(${glow},0)`);
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, W, H);

    ctx.globalCompositeOperation = 'lighter';
    // slow god-rays
    const rays = clamp(p) * (p > 1.2 ? lerp(1, 0.4, (p - 1.2) / 0.8) : 1);
    if (rays > 0.01) {
      const L = Math.max(W, H) * 1.2;
      for (let r = 0; r < 14; r++) {
        const a0 = time * 0.02 + (r / 14) * Math.PI * 2;
        const wdt = 0.05 + ((r * 37) % 5) * 0.012;
        ctx.fillStyle = `rgba(255,214,160,${(0.05 * rays).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(a0) * L, sy + Math.sin(a0) * L);
        ctx.lineTo(sx + Math.cos(a0 + wdt) * L, sy + Math.sin(a0 + wdt) * L);
        ctx.closePath();
        ctx.fill();
      }
    }
    // the sun itself
    const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, R * 2.6);
    const sunCol = mixc(hex('#ff9b6a'), hex('#fff7e6'), clamp(p / 2));
    sg.addColorStop(0, `rgba(${sunCol},1)`);
    sg.addColorStop(0.38, `rgba(${sunCol},0.95)`);
    sg.addColorStop(0.42, `rgba(${sunCol},0.35)`);
    sg.addColorStop(1, `rgba(${sunCol},0)`);
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sx, sy, R * 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    // clouds in the morning
    const day = clamp(p - 1);
    if (day > 0.01) {
      for (const c of clouds) {
        c.x += c.v * dt;
        if (c.x - c.s * 3 > W) c.x = -c.s * 3;
        for (const [px, py, ps] of c.puffs) {
          const x = c.x + px * c.s;
          const y = c.y + py * c.s;
          const r = c.s * ps;
          const cg = ctx.createRadialGradient(x, y, 0, x, y, r);
          cg.addColorStop(0, `rgba(255,255,255,${(0.55 * day).toFixed(3)})`);
          cg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = cg;
          ctx.fillRect(x - r, y - r, r * 2, r * 2);
        }
      }
    }

    // the flock: flies in, gathers into "100+", keeps fluttering; scatters around the cursor
    if (state.flock > 0.001 || birds.some(b => b.x > -40)) {
      const f = state.flock;
      ctx.strokeStyle = `rgba(30,32,60,${(0.85 * clamp(p - 1.2, 0, 0.8) / 0.8).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (const b of birds) {
        const tx = f > 0.5 ? b.tx + Math.sin(time * 0.8 + b.ph) * 2 : b.hx;
        const ty = f > 0.5 ? b.ty + Math.cos(time * 0.7 + b.ph) * 2 : b.hy;
        let ax = (tx - b.x) * 2.2;
        let ay = (ty - b.y) * 2.2;
        const dx = b.x - mouse.x;
        const dy = b.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 90 * 90) {
          const d = Math.sqrt(d2) || 1;
          ax += (dx / d) * 2400 * (1 - d / 90);
          ay += (dy / d) * 2400 * (1 - d / 90);
        }
        b.vx = (b.vx + ax * realDt) * Math.pow(0.12, realDt);
        b.vy = (b.vy + ay * realDt) * Math.pow(0.12, realDt);
        b.x += b.vx * realDt;
        b.y += b.vy * realDt;
        if (b.x < -30) continue;
        const speed = Math.min(1, Math.hypot(b.vx, b.vy) / 300);
        const flap = Math.sin(time * (b.f + speed * 8) + b.ph) * b.s * (0.35 + speed * 0.4);
        ctx.moveTo(b.x - b.s, b.y - flap);
        ctx.quadraticCurveTo(b.x - b.s * 0.4, b.y - flap * 0.2 - b.s * 0.15, b.x, b.y);
        ctx.quadraticCurveTo(b.x + b.s * 0.4, b.y - flap * 0.2 - b.s * 0.15, b.x + b.s, b.y - flap);
      }
      ctx.stroke();
    }
  }

  return {
    state,
    resize,
    frame,
    pointer(x, y) {
      mouse.x = x;
      mouse.y = y;
    },
  };
}
