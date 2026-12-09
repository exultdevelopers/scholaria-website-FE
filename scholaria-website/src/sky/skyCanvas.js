import { pointer, sky, viewport } from '../state.js';
import { prefersReducedMotion, rgbCss, mixRgb, smoothstep } from '../lib/utils.js';
import { sampleSky } from '../data/sky.js';

const TAU = Math.PI * 2;

/**
 * Full-screen sky behind the page: gradient, clouds that drift and react to the pointer
 * like wind, stars, stardust that follows the pointer at night, and shooting stars.
 */
export function createSkyCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  // Clouds are drawn on a half-resolution layer, then tinted in one pass.
  const cloudLayer = document.createElement('canvas');
  const cloudCtx = cloudLayer.getContext('2d');
  const cloudSprites = [];
  const stardust = [];
  const shootingStars = [];
  let clouds = [];
  let stars = [];

  /** Paint one soft, randomised cloud puff. Called a few times while the preloader runs. */
  function addCloudSprite() {
    const sprite = document.createElement('canvas');
    sprite.width = 256;
    sprite.height = 160;
    const g = sprite.getContext('2d');
    for (let k = 0; k < 48; k++) {
      const angle = Math.random() * TAU;
      const r = Math.sqrt(Math.random());
      const x = 128 + Math.cos(angle) * r * 90;
      const y = 88 + Math.sin(angle) * r * 30 - (1 - r) * 16;
      const radius = 16 + Math.random() * 34 * (1.1 - r * 0.5);
      const puff = g.createRadialGradient(x, y, 0, x, y, radius);
      puff.addColorStop(0, 'rgba(255,255,255,.32)');
      puff.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = puff;
      g.beginPath();
      g.arc(x, y, radius, 0, TAU);
      g.fill();
    }
    cloudSprites.push(sprite);
  }

  /** Scatter clouds and stars. Fewer on phones and with reduced motion. */
  function seed() {
    const mobile = viewport.width < 600;
    const count = prefersReducedMotion ? 26 : mobile ? 60 : 130;
    const depths = [0.45, 0.7, 1];
    clouds = Array.from({ length: count }, (_, i) => {
      const depth = depths[i % 3];
      return {
        x: Math.random() * viewport.width,
        y: Math.random(),
        depth,
        size: (120 + Math.random() * 230) * depth * (mobile ? 0.7 : 1),
        sprite: cloudSprites[i % cloudSprites.length],
        alpha: 0.3 + Math.random() * 0.5,
        vx: 0,
        vy: 0,
      };
    });
    stars = Array.from({ length: mobile ? 140 : 260 }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: 0.4 + Math.random() * 1.3,
      alpha: 0.4 + Math.random() * 0.6,
      phase: Math.random() * 7,
      speed: 0.5 + Math.random() * 1.5,
      depth: Math.random(),
    }));
  }

  function resize() {
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    cloudLayer.width = Math.ceil(viewport.width / 2);
    cloudLayer.height = Math.ceil(viewport.height / 2);
  }

  function drawGradient() {
    const zenith = sampleSky('zenithRgb', sky.progress);
    const horizon = sampleSky('horizonRgb', sky.progress);
    const gradient = ctx.createLinearGradient(0, 0, 0, viewport.height);
    gradient.addColorStop(0, rgbCss(zenith));
    gradient.addColorStop(0.55, rgbCss(mixRgb(zenith, horizon, 0.45)));
    gradient.addColorStop(1, rgbCss(horizon));
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, viewport.width, viewport.height);
  }

  function drawStars() {
    const visibility = smoothstep(4.4, 6.6, sky.progress);
    if (visibility <= 0) return;
    const { width, height } = viewport;
    ctx.fillStyle = '#fff';
    for (const star of stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(sky.time * 0.04 * star.speed + star.phase);
      const y =
        (((star.y * height - window.scrollY * 0.03 * star.depth) % height) + height) % height;
      ctx.globalAlpha = visibility * star.alpha * twinkle;
      ctx.beginPath();
      ctx.arc(star.x * width, y, star.radius, 0, TAU);
      ctx.fill();
    }
  }

  function drawClouds(dt) {
    const { width, height } = viewport;
    const span = height * 1.5;
    const scroll = window.scrollY;
    cloudCtx.setTransform(1, 0, 0, 1, 0, 0);
    cloudCtx.globalCompositeOperation = 'source-over';
    cloudCtx.clearRect(0, 0, cloudLayer.width, cloudLayer.height);

    for (const cloud of clouds) {
      // Parallax: nearer clouds (higher depth) scroll faster; wrap vertically.
      const y =
        ((((cloud.y * span - scroll * 0.22 * cloud.depth) % span) + span) % span) - height * 0.25;
      const dx = cloud.x - pointer.x;
      const dy = y - pointer.y;
      const distance = Math.hypot(dx, dy) || 1;
      const reach = 180 + cloud.size * 0.55;

      // Wind: push clouds along the pointer's motion and away from it.
      if (pointer.activeFrames > 0 && distance < reach) {
        const force = (1 - distance / reach) ** 2 * cloud.depth;
        cloud.vx += (pointer.vx * 0.1 + (dx / distance) * 0.3) * force;
        cloud.vy += (pointer.vy * 0.1 + (dy / distance) * 0.18) * force;
      }
      cloud.vx *= 0.965;
      cloud.vy *= 0.965;
      cloud.x += ((0.1 + 0.16 * cloud.depth) * (prefersReducedMotion ? 0.3 : 1) + cloud.vx) * dt;
      cloud.y += (cloud.vy * dt) / span;
      if (cloud.x > width + cloud.size) cloud.x = -cloud.size;
      else if (cloud.x < -cloud.size) cloud.x = width + cloud.size;

      // Stretch fast-moving clouds along their direction of travel.
      const speed = Math.hypot(cloud.vx, cloud.vy);
      const stretch = Math.min(speed * 0.05, 0.7);
      const angle = Math.atan2(cloud.vy, cloud.vx);
      cloudCtx.setTransform(0.5, 0, 0, 0.5, 0, 0);
      cloudCtx.translate(cloud.x, y);
      if (stretch > 0.01) {
        cloudCtx.rotate(angle);
        cloudCtx.scale(1 + stretch, 1 / (1 + stretch * 0.4));
        cloudCtx.rotate(-angle);
      }
      cloudCtx.globalAlpha = cloud.alpha;
      cloudCtx.drawImage(
        cloud.sprite,
        -cloud.size / 2,
        -cloud.size * 0.31,
        cloud.size,
        cloud.size * 0.625,
      );
    }

    // Tint every cloud with the current stop's cloud colour, then composite.
    cloudCtx.setTransform(1, 0, 0, 1, 0, 0);
    cloudCtx.globalCompositeOperation = 'source-atop';
    cloudCtx.globalAlpha = 1;
    cloudCtx.fillStyle = rgbCss(sampleSky('cloudRgb', sky.progress));
    cloudCtx.fillRect(0, 0, cloudLayer.width, cloudLayer.height);
    ctx.globalAlpha = sampleSky('cloudAlpha', sky.progress);
    ctx.drawImage(cloudLayer, 0, 0, width, height);
  }

  function drawNightEffects(dt) {
    const night = smoothstep(5.2, 6.5, sky.progress);
    ctx.globalCompositeOperation = 'lighter';

    for (let i = stardust.length - 1; i >= 0; i--) {
      const mote = stardust[i];
      mote.x += mote.vx * dt;
      mote.y += mote.vy * dt;
      mote.life -= 0.018 * dt;
      if (mote.life <= 0) {
        stardust.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = mote.life * night;
      ctx.fillStyle = mote.color;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.radius * mote.life + 0.3, 0, TAU);
      ctx.fill();
    }

    if (!prefersReducedMotion && sky.progress > 6.1 && Math.random() < 0.005 * dt) {
      shootingStars.push({
        x: viewport.width * (0.4 + Math.random() * 0.6),
        y: Math.random() * viewport.height * 0.4,
        life: 1,
      });
    }
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const star = shootingStars[i];
      star.x -= 14 * dt;
      star.y += 6 * dt;
      star.life -= 0.02 * dt;
      if (star.life <= 0) {
        shootingStars.splice(i, 1);
        continue;
      }
      const tail = ctx.createLinearGradient(star.x, star.y, star.x + 120, star.y - 52);
      tail.addColorStop(0, `rgba(255,255,255,${star.life})`);
      tail.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = 1;
      ctx.strokeStyle = tail;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(star.x, star.y);
      ctx.lineTo(star.x + 120, star.y - 52);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  /** Draw one frame. `dt` is measured in 60 fps frames. */
  function draw(dt) {
    drawGradient();
    drawStars();
    drawClouds(dt);
    drawNightEffects(dt);
  }

  // Stardust trails the pointer once the sky turns to dusk.
  window.addEventListener(
    'pointermove',
    () => {
      if (sky.progress <= 5.2 || stardust.length >= 160) return;
      for (let k = 0; k < 2; k++) {
        stardust.push({
          x: pointer.x,
          y: pointer.y,
          vx: (Math.random() - 0.5) * 0.8 - pointer.vx * 0.04,
          vy: (Math.random() - 0.5) * 0.8 + 0.25,
          life: 1,
          radius: 1 + Math.random() * 1.8,
          color: Math.random() < 0.3 ? '#8FD35A' : '#fff',
        });
      }
    },
    { passive: true },
  );

  return { addCloudSprite, seed, resize, draw };
}
