import { $, clamp, prefersReducedMotion } from '../lib/utils.js';
import { pointer } from '../state.js';
import { IDEAS } from '../data/content.js';

const INK = [14, 26, 58];
const ACCENT = [146, 17, 167];
/** Sprites are rendered slightly larger than drawn so they stay sharp while growing. */
const OVERSAMPLE = 1.16;
const FONTS = {
  serif: (size) => `italic 400 ${size}px 'Instrument Serif',Georgia,serif`,
  sans: (size) => `600 ${size}px Nunito,'Nirmala UI','Noto Sans Malayalam',system-ui,sans-serif`,
  bold: (size) => `800 ${size * 0.74}px Nunito,system-ui,sans-serif`,
};

/**
 * A very faint field of learning symbols (π, why?, H₂O, അ …) behind the hero.
 * Near the pointer they brighten, turn purple and join up with thin lines; a tap
 * sends out a ripple; when idle, small constellations light up on their own.
 */
export function createIdeaField(canvas, host) {
  const g = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = 1;
  let items = [];
  let lastTime = 0;
  const pulses = [];
  const parallax = { x: 0, y: 0 };
  /** Area covered by the headline and intro; symbols inside it are dimmed. */
  let textBox = { left: 0, top: 0, right: 0, bottom: 0 };

  function renderSprite(item, rgb) {
    const sprite = document.createElement('canvas');
    const x = sprite.getContext('2d');
    const font = FONTS[item.style](item.size * OVERSAMPLE);
    x.font = font;
    const w = Math.ceil(x.measureText(item.text).width + item.size * 0.6);
    const h = Math.ceil(item.size * OVERSAMPLE * 1.7);
    sprite.width = Math.max(1, w * dpr);
    sprite.height = Math.max(1, h * dpr);
    x.scale(dpr, dpr);
    x.font = font;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = `rgb(${rgb})`;
    x.fillText(item.text, w / 2, h / 2);
    return { canvas: sprite, w, h };
  }

  function paintSprites() {
    for (const item of items) {
      item.inkSprite = renderSprite(item, INK);
      item.accentSprite = renderSprite(item, ACCENT);
    }
  }

  function measureTextBox() {
    const hostBox = host.getBoundingClientRect();
    const word = $('#word').getBoundingClientRect();
    const lead = $('.hero .lead').getBoundingClientRect();
    textBox = {
      left: Math.min(word.left, lead.left) - hostBox.left - 20,
      top: word.top - hostBox.top - 20,
      right: Math.max(word.right, lead.right) - hostBox.left + 20,
      bottom: lead.bottom - hostBox.top + 20,
    };
  }

  /** Lay symbols out on a jittered grid so they never clump. */
  function build() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = host.clientWidth;
    height = host.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);

    const small = width < 640;
    const cell = Math.max(small ? 120 : 165, Math.sqrt((width * height) / (small ? 22 : 36)));
    const cols = Math.max(1, Math.round(width / cell));
    const rows = Math.max(1, Math.round(height / cell));
    const cellW = width / cols;
    const cellH = height / rows;
    const shuffled = [...IDEAS].sort(() => Math.random() - 0.5);

    items = [];
    let n = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const depth = 0.45 + Math.random() * 0.55;
        const [text, style] = shuffled[n++ % shuffled.length];
        items.push({
          text,
          style,
          x: (c + 0.18 + Math.random() * 0.64) * cellW,
          y: (r + 0.18 + Math.random() * 0.64) * cellH,
          depth,
          size: (15 + depth * 24) * (small ? 0.85 : 1),
          phase: Math.random() * 6.28,
          speed: 0.6 + Math.random() * 0.8,
          highlight: 0,
          idleGlow: 0,
          px: 0,
          py: 0,
          dim: 1,
        });
      }
    }
    paintSprites();
    measureTextBox();
  }

  function draw(now) {
    if (window.scrollY > height) return;
    const seconds = prefersReducedMotion ? 0 : now / 1000;
    const top = host.offsetTop - window.scrollY;
    const mx = pointer.x;
    const my = pointer.y - top;
    const active = pointer.activeFrames > 0 && pointer.x > -999;
    const reach = Math.min(270, Math.max(170, width * 0.2));
    const dt = Math.min(3, (now - lastTime) / 16.67 || 1);
    lastTime = now;

    parallax.x += ((active ? (mx - width / 2) * -0.025 : 0) - parallax.x) * 0.04 * dt;
    parallax.y += ((active ? (my - height / 2) * -0.025 : 0) - parallax.y) * 0.04 * dt;

    for (const pulse of pulses) {
      pulse.radius += 10 * dt;
      pulse.alpha = 1 - pulse.radius / pulse.max;
    }
    while (pulses.length && pulses[0].alpha <= 0) pulses.shift();

    // Move every symbol and work out how lit up it should be.
    for (const item of items) {
      const t = seconds * item.speed;
      item.px =
        item.x + Math.sin(t * 0.35 + item.phase) * 16 * item.depth + parallax.x * item.depth;
      item.py =
        item.y + Math.cos(t * 0.29 + item.phase) * 12 * item.depth + parallax.y * item.depth;

      let target = item.idleGlow;
      if (active)
        target = Math.max(target, clamp(1 - Math.hypot(item.px - mx, item.py - my) / reach) ** 1.3);
      for (const pulse of pulses) {
        const band = Math.abs(Math.hypot(item.px - pulse.x, item.py - pulse.y) - pulse.radius);
        if (band < 60) target = Math.max(target, (1 - band / 60) * pulse.alpha);
      }
      item.highlight =
        target > item.highlight
          ? item.highlight + (target - item.highlight) * Math.min(1, 0.25 * dt)
          : item.highlight * 0.982 ** dt;
      item.idleGlow *= 0.985 ** dt;
      const insideText =
        item.px > textBox.left &&
        item.px < textBox.right &&
        item.py > textBox.top &&
        item.py < textBox.bottom;
      item.dim = insideText ? 0.35 : 1;
    }

    g.clearRect(0, 0, width, height);
    g.lineCap = 'round';
    g.lineWidth = 1;
    drawLinks(reach * 1.3);
    if (active) drawPointerLines(mx, my);
    for (const pulse of pulses) {
      g.strokeStyle = `rgba(${ACCENT},${(pulse.alpha * 0.14).toFixed(3)})`;
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(pulse.x, pulse.y, pulse.radius, 0, Math.PI * 2);
      g.stroke();
    }
    drawSymbols();
  }

  /** Thin ink lines between lit symbols that are close to each other. */
  function drawLinks(maxLength) {
    for (let i = 0; i < items.length; i++) {
      const a = items[i];
      if (a.highlight < 0.08) continue;
      for (let j = i + 1; j < items.length; j++) {
        const b = items[j];
        if (b.highlight < 0.08) continue;
        const dx = b.px - a.px;
        const dy = b.py - a.py;
        const d = Math.hypot(dx, dy);
        const ra = a.size * 0.75;
        const rb = b.size * 0.75;
        if (d > maxLength || d < ra + rb + 4) continue;
        const alpha =
          Math.min(a.highlight, b.highlight) * (1 - d / maxLength) * 0.32 * Math.min(a.dim, b.dim);
        g.strokeStyle = `rgba(${INK},${alpha.toFixed(3)})`;
        g.beginPath();
        g.moveTo(a.px + (dx / d) * ra, a.py + (dy / d) * ra);
        g.lineTo(b.px - (dx / d) * rb, b.py - (dy / d) * rb);
        g.stroke();
      }
    }
  }

  /** Dotted purple lines from the pointer to the symbols it is lighting up. */
  function drawPointerLines(mx, my) {
    g.setLineDash([2, 5]);
    for (const item of items) {
      if (item.highlight < 0.15) continue;
      const dx = item.px - mx;
      const dy = item.py - my;
      const d = Math.hypot(dx, dy) || 1;
      const r = item.size * 0.75;
      if (d < r + 10) continue;
      g.strokeStyle = `rgba(${ACCENT},${(item.highlight * 0.28 * item.dim).toFixed(3)})`;
      g.beginPath();
      g.moveTo(mx + (dx / d) * 10, my + (dy / d) * 10);
      g.lineTo(item.px - (dx / d) * r, item.py - (dy / d) * r);
      g.stroke();
    }
    g.setLineDash([]);
  }

  /** Cross-fade each symbol from ink to accent colour as it lights up. */
  function drawSymbols() {
    for (const item of items) {
      if (!item.inkSprite) continue;
      const alpha = (0.045 + 0.05 * item.depth + item.highlight * 0.42) * item.dim;
      const accentMix = clamp(item.highlight * 1.4) * 0.85;
      const scale = (1 + item.highlight * 0.16) / OVERSAMPLE;
      const w = item.inkSprite.w * scale;
      const h = item.inkSprite.h * scale;
      const x = item.px - w / 2;
      const y = item.py - h / 2;
      if (accentMix < 0.995) {
        g.globalAlpha = alpha * (1 - accentMix);
        g.drawImage(item.inkSprite.canvas, x, y, w, h);
      }
      if (accentMix > 0.005) {
        g.globalAlpha = alpha * accentMix;
        g.drawImage(item.accentSprite.canvas, x, y, w, h);
      }
    }
    g.globalAlpha = 1;
  }

  // A tap or click on empty sky sends a ripple through the symbols.
  host.addEventListener('pointerdown', (event) => {
    if (prefersReducedMotion || event.target.closest('a,button')) return;
    const top = host.offsetTop - window.scrollY;
    pulses.push({
      x: event.clientX,
      y: event.clientY - top,
      radius: 0,
      alpha: 1,
      max: Math.hypot(width, height) * 0.55,
    });
  });

  // When nobody is interacting, light up a random symbol and its nearest neighbours.
  if (!prefersReducedMotion) {
    setInterval(() => {
      if (
        document.hidden ||
        pointer.activeFrames > -120 ||
        !items.length ||
        window.scrollY > height
      )
        return;
      const seed = items[(Math.random() * items.length) | 0];
      if (seed.dim < 1) return;
      const neighbours = items
        .filter((item) => item !== seed)
        .sort(
          (p, q) => Math.hypot(p.x - seed.x, p.y - seed.y) - Math.hypot(q.x - seed.x, q.y - seed.y),
        )
        .slice(0, 2 + ((Math.random() * 2) | 0));
      [seed, ...neighbours].forEach((item, i) => setTimeout(() => (item.idleGlow = 0.75), i * 250));
    }, 3200);
  }

  // Re-render once web fonts arrive so symbols use the right typeface.
  document.fonts?.ready.then(() => {
    paintSprites();
    measureTextBox();
  });

  return { build, draw };
}
