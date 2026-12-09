import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
// three.js (most of the page's JavaScript) is loaded on demand, so the page and the crisp letters
// appear first and the jigsaw switches on a moment later
let THREE = null;
const loadThree = () => (THREE ? Promise.resolve(THREE) : import('./three-lite.js').then(m => (THREE = m)));
import { BRAND, PHOTOS, HERO_LETTERS, HERO_US } from '../../content/site.js';
import { heroDot } from '../../lib/heroDot.js';
import { dprCap } from '../../lib/device.js';
import { scrollToTarget } from '../../lib/scroll.js';
import { motion } from '../../lib/motion.js';

const WORD = [...BRAND.hero.word];
const N = WORD.length;
const DOT_I = WORD.indexOf('i'); // this letter is drawn dotless ("ı"); its dot is a separate element
const GLYPH = WORD.map((ch, i) => (i === DOT_I ? 'ı' : ch));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);
const TAB = 0.24; // how far a jigsaw knob reaches beyond its square, in piece units

/* ---------------- shaders ----------------
   Each letter is a jigsaw. Every piece is a small quad carrying two images:
   its front is its part of the purple letter, its back is its part of the child's photo.
   uP (0 → 1) sends one clean wave across the letter from where the cursor came in: each piece lifts,
   flips over in 3D and settles, so the photo is built piece by piece.
   Each piece is drawn twice: first as a soft shadow on the page (SHADOW), then the piece itself.
   Flat pieces are plain squares that tile seamlessly; knobs grow only while a piece is lifted,
   and sockets are cut only while it is truly in the air, so nothing ever shows a hole at rest. */
const VERT = /* glsl */ `
  attribute vec2 aCell;   // piece centre, relative to the letter centre (px)
  attribute vec4 aEdge;   // knob on right, bottom, left, top: +1 out, -1 in, 0 flat
  attribute vec3 aSeed;
  uniform float uP, uIntro, uPiece, uPersp, uTilt, uHop;
  uniform vec2 uRegion, uOrigin, uCenter, uView;
  uniform vec3 uMouse;    // x, y, radius
  uniform vec4 uPulse;    // x, y, radius, strength
  varying vec2 vQ, vFront, vBack;
  varying vec4 vEdge;
  varying float vKnob, vSock, vShade, vAir, vLift;

  mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
  vec3 turn(vec3 p, vec2 axis, float ang) {
    vec3 a = vec3(axis, 0.);
    float c = cos(ang), s = sin(ang);
    return p * c + cross(a, p) * s + a * dot(a, p) * (1. - c);
  }
  float sstep(float t) { return t * t * t * (t * (t * 6. - 15.) + 10.); } // smootherstep

  void main() {
    // one synced wave, starting where the cursor entered the letter
    float maxD = length(uRegion);
    float delay = clamp(distance(aCell, uOrigin) / maxD, 0., 1.) * .4 + aSeed.x * .025;
    float t = clamp((uP - delay) / .575, 0., 1.);
    float k = sstep(t);
    float air = sin(3.14159265 * t);
    vec2 dir = aCell - uOrigin;
    dir = length(dir) > 1. ? normalize(dir) : vec2(1., 0.);
    vec2 axis = vec2(-dir.y, dir.x);

    // the cursor and click ripples tilt loose pieces a little
    vec2 home = uCenter + aCell;
    vec2 dm = home - uMouse.xy;
    float near = smoothstep(uMouse.z, 0., length(dm)) * (1. - air);
    near = near * near * (3. - 2. * near);
    vec2 nAxis = length(dm) > 1. ? normalize(vec2(-dm.y, dm.x)) : vec2(0., 1.);
    float ripple = smoothstep(80., 0., abs(distance(home, uPulse.xy) - uPulse.z)) * uPulse.w;

    // intro: pieces glide in from around the screen and lock into place
    float ti = clamp((uIntro - aSeed.z * .35) / .65, 0., 1.);
    float ki = sstep(ti);
    float spin = (1. - ki) * (aSeed.y * 6. - 3.);

    vec2 v = position.xy * uPiece * (1. + 2. * ${TAB.toFixed(2)});
    vec3 p = vec3(v, 0.);
    p = turn(p, axis, 3.14159265 * k + spin);
    p = turn(p, nAxis, near * .38 + ripple * .6);
    p.xy = rot(air * air * (aSeed.y - .5) * .14) * p.xy;
    float lift = air * uPiece * 1.15 + near * uPiece * .45 + ripple * uPiece * 1.1 + (1. - ki) * uPiece * 4.;
    p.z += lift;
    p.xy *= 1. + air * .04;

    vec2 local = rot(uTilt) * (aCell + p.xy) * uHop;
    float persp = uPersp / max(uPersp - p.z, uPersp * .2);
    vec2 world = uCenter + local * persp;
  #ifdef SHADOW
    // the shadow falls down-right, further the higher the piece is
    world = uCenter + rot(uTilt) * (aCell + p.xy) * uHop + vec2(.22, .45) * lift;
  #endif
    vec2 from = vec2(aSeed.x, aSeed.y) * uView * 1.2 - uView * .1;
    world = mix(from, world, ki);

    vQ = position.xy * (1. + 2. * ${TAB.toFixed(2)});
    vFront = aCell + v;
    vBack = aCell + (2. * dot(v, axis) * axis - v); // the back is read mirrored so the photo lands the right way round
    vEdge = aEdge;
    vKnob = max(max(air, near * .7), max(ripple, 1. - ki));
    vSock = max(smoothstep(.4, .85, air), 1. - ki); // sockets open only high in the air and close before landing
    vShade = .9 + .1 * abs(cos(3.14159265 * k + spin));
    vAir = max(air, 1. - ki);
    vLift = clamp(lift / (uPiece * 1.2), 0., 1.) * ki;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 0., 1.);
  }
`;
const FRAG = /* glsl */ `
  uniform sampler2D uFront, uBack;
  uniform vec2 uRegion;
  uniform float uPiece;
  varying vec2 vQ, vFront, vBack;
  varying vec4 vEdge;
  varying float vKnob, vSock, vShade, vAir, vLift;

  float box(vec2 q, float h) { vec2 d = abs(q) - h; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
  float knob(float d, vec2 q, vec2 side, float e) {
    if (e == 0.) return d;
    float g = e > 0. ? vKnob : vSock;
    float r = .17 * g;
    float c = length(q - side * (.5 + e * .1 * g)) - r;
    return e > 0. ? min(d, c) : max(d, -c);
  }

  void main() {
    // jigsaw outline as a signed distance (negative inside); flat pieces overlap a hair to hide seams
    float d = box(vQ, .5 + .9 / uPiece);        // every piece overlaps its neighbours by a hair, so corners never crack
    d = knob(d, vQ, vec2(1., 0.), vEdge.x);
    d = knob(d, vQ, vec2(0., 1.), vEdge.y);
    d = knob(d, vQ, vec2(-1., 0.), vEdge.z);
    d = knob(d, vQ, vec2(0., -1.), vEdge.w);
    float aa = fwidth(d);

    // the camera flips y (screen coordinates), so a piece lying flat reports as back-facing
    bool front = !gl_FrontFacing;
  #ifdef SHADOW
    // shadows read both faces (whichever has content) and are blurred and faint
    if (vLift < .01) discard;
    vec2 uvF = vFront / uRegion + .5;
    vec2 uvB = vBack / uRegion + .5;
    float a = max(texture2D(uFront, uvF).a, texture2D(uBack, uvB).a);
    float soft = 1. - smoothstep(-.08, .06, d);
    float sa = a * soft * vLift * .07;
    if (sa < .003) discard;
    gl_FragColor = vec4(.24, .1, .32, sa);
  #else
    float mask = 1. - smoothstep(-aa, aa, d);
    if (mask < .01) discard;
    vec2 uv = (front ? vFront : vBack) / uRegion + .5;
    vec4 col = front ? texture2D(uFront, uv) : texture2D(uBack, uv);
    if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) col = vec4(0.);
    // a cut edge that catches the light (top-left) and falls into shade (bottom-right) while lifted
    float rim = smoothstep(-.07, 0., d) * vAir;
    float light = dot(normalize(vQ + 1e-4), vec2(-.707, -.707));
    col.rgb *= vShade * (1. + rim * light * .22) * mix(1., .86, rim * .6);
    float a = col.a * mask;
    if (a < .01) discard;
    gl_FragColor = vec4(col.rgb, a);
  #endif
  }
`;

/* The "board" under each jigsaw: the photo printed faintly, like the picture on a puzzle board.
   It fades in during the second half of the flip so the gaps between turning pieces show the photo, not paper. */
const UNDER_VERT = /* glsl */ `
  uniform vec2 uRegion, uCenter;
  uniform float uTilt, uHop;
  varying vec2 vUv;
  void main() {
    vec2 l = vec2(position.x, -position.y) * uRegion;
    vUv = l / uRegion + .5;
    float c = cos(uTilt), s = sin(uTilt);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(uCenter + mat2(c, s, -s, c) * l * uHop, 0., 1.);
  }
`;
const UNDER_FRAG = /* glsl */ `
  uniform sampler2D uBack;
  uniform float uUnder;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(uBack, vUv);
    float a = c.a * uUnder;
    if (a < .005) discard;
    gl_FragColor = vec4(c.rgb * .94, a);
  }
`;

const loadImage = src =>
  new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = src;
  });

/**
 * "Curious?" as eight jigsaws. At rest the letters are crisp brand-purple text.
 * Hover a letter and its pieces lift off the page in one smooth wave, flip over and settle as a photo
 * of a child, casting soft shadows as they go; leave and they flip back into the letter.
 * Near the cursor, pieces tilt like loose tiles. Click ripples make them jump.
 * Without WebGL, or with reduced motion, the letters stay as text and the photos simply fade in.
 */
export default function CuriousWord({ wordRef, pulseRef }) {
  const canvasRef = useRef(null);
  const curRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const word = wordRef.current;
    const hero = word.closest('.hero');
    const canvas = canvasRef.current;
    const cur = curRef.current;
    const ring = ringRef.current;
    const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const letters = [...word.querySelectorAll('.l')];
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    let dead = false;

    // per letter: p = photo progress 0..1, rot = tilt (deg), hop = click hop scale, ox/oy = where the
    // flip wave starts (px from the letter centre), cx/cy/w/h = box in hero coords, lx/ly = lean
    const st = letters.map((l, i) => ({
      l,
      i,
      card: l.querySelector('.card'),
      base: l.querySelector('.base'),
      dot: l.querySelector('.tittle'),
      p: 0,
      rot: 0,
      hop: 1,
      tilt: HERO_LETTERS[i][4],
      ox: 0,
      oy: 0,
      cx: 0,
      cy: 0,
      w: 1,
      h: 1,
      lx: 0,
      ly: 0,
      live: false,
      bt: '',
      mesh: null,
      shadow: null,
      under: null,
      u: null
    }));
    if (import.meta.env.DEV) window.__curious = st; // dev only: lets automated checks inspect / pose the letters
    let fs = 100;
    const geo = { left: 0, top: 0, W: 1, H: 1, T: 0, B: 0 };
    const dot = { x: 0, y: 0, d: 0, shown: 0, drop: 0 }; // dot centre inside its letter box (px); drop = its "dotting" animation

    /* ---------- layout ---------- */
    const fitSize = () => {
      const two = innerWidth / innerHeight < 0.8;
      word.classList.toggle('two', two);
      word.style.setProperty('--fs', '100px');
      const span = a => a.reduce((s, l) => s + l.offsetWidth, 0);
      const w = two ? Math.max(span(letters.slice(0, 4)), span(letters.slice(4))) : span(letters);
      fs = Math.min((100 * Math.min(innerWidth * 0.9, 1700)) / w, innerHeight * (two ? 0.26 : 0.4));
      word.style.setProperty('--fs', fs + 'px');
    };
    // where the i's dot sits: draw "i" and dotless "ı" in the page font and take the difference
    const measureDot = () => {
      if (DOT_I < 0) return;
      const s = st[DOT_I];
      const cs = getComputedStyle(s.base);
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(s.w + fs);
      cv.height = Math.ceil(s.h);
      const x = cv.getContext('2d', { willReadFrequently: true });
      x.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
      const mt = x.measureText('i');
      const base = (s.h - (mt.fontBoundingBoxAscent + mt.fontBoundingBoxDescent)) / 2 + mt.fontBoundingBoxAscent;
      x.fillText('i', 0, base);
      const a = x.getImageData(0, 0, cv.width, cv.height).data;
      x.clearRect(0, 0, cv.width, cv.height);
      x.fillText('ı', 0, base);
      const b = x.getImageData(0, 0, cv.width, cv.height).data;
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = 0; y < cv.height; y++)
        for (let xx = 0; xx < cv.width; xx++) {
          const o = ((y * cv.width + xx) << 2) + 3;
          if (a[o] > 128 && b[o] < 60) {
            if (xx < x0) x0 = xx;
            if (xx > x1) x1 = xx;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
          }
        }
      if (x1 < 0) return;
      dot.d = Math.max(x1 - x0, y1 - y0) + 1;
      dot.x = (x0 + x1 + 1) / 2;
      dot.y = (y0 + y1 + 1) / 2;
      Object.assign(s.dot.style, { width: dot.d + 'px', height: dot.d + 'px', left: dot.x - dot.d / 2 + 'px', top: dot.y - dot.d / 2 + 'px' });
    };
    const measure = () => {
      const hr = hero.getBoundingClientRect();
      const wr = word.getBoundingClientRect();
      geo.left = hr.left + scrollX;
      geo.top = hr.top + scrollY;
      geo.W = hero.clientWidth;
      geo.H = hero.clientHeight;
      for (const s of st) {
        s.w = s.l.offsetWidth;
        s.h = s.l.offsetHeight;
        s.cx = wr.left - hr.left + s.l.offsetLeft + s.w / 2;
        s.cy = wr.top - hr.top + s.l.offsetTop + s.h / 2;
      }
      geo.T = Math.min(...st.map(s => s.cy - s.h / 2));
      geo.B = Math.max(...st.map(s => s.cy + s.h / 2));
      measureDot();
    };

    /* ---------- photo cards ---------- */
    let images = {};
    const cardBox = () => {
      const ch = fs * 0.84;
      return { cw: ch * 0.78, ch, rad: fs * 0.07 };
    };
    const crop = (img, i, cw, ch) => {
      const [, fx, fy, zoom] = HERO_LETTERS[i];
      let ih = ch * zoom;
      let iw = (ih * img.naturalWidth) / img.naturalHeight;
      if (iw < cw) {
        iw = cw;
        ih = (iw * img.naturalHeight) / img.naturalWidth;
      }
      return { iw, ih, ox: clamp(cw / 2 - fx * iw, cw - iw, 0), oy: clamp(ch / 2 - fy * ih, ch - ih, 0) };
    };
    const styleCards = () => {
      const { cw, ch, rad } = cardBox();
      st.forEach(s => {
        const img = images[HERO_LETTERS[s.i][0]];
        const c = img ? crop(img, s.i, cw, ch) : { iw: cw, ih: ch, ox: 0, oy: 0 };
        Object.assign(s.card.style, {
          width: cw + 'px',
          height: ch + 'px',
          borderRadius: rad + 'px',
          backgroundSize: `${c.iw}px ${c.ih}px`,
          backgroundPosition: `${c.ox}px ${c.oy}px`
        });
      });
    };

    /* ---------- WebGL jigsaws ---------- */
    let gl = null;
    const shared = { uIntro: { value: 0 } }; // filled in once three.js has arrived
    const initGL = () => {
      try {
        shared.uView = { value: new THREE.Vector2(1, 1) };
        shared.uMouse = { value: new THREE.Vector3(-9999, -9999, 1) };
        shared.uPulse = { value: new THREE.Vector4(-9999, -9999, 0, 0) };
        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
        const dpr = dprCap(2, 1.5);
        renderer.setPixelRatio(dpr);
        const camera = new THREE.OrthographicCamera(0, 1, 0, 1, -10, 10);
        gl = { renderer, camera, scene: new THREE.Scene(), dpr };
        return true;
      } catch {
        gl = null;
        return false;
      }
    };
    const disposeMeshes = () =>
      st.forEach(s => {
        if (!s.mesh) return;
        gl?.scene.remove(s.mesh, s.shadow, s.under);
        s.mesh.geometry.dispose();
        s.under.geometry.dispose();
        s.under.material.dispose();
        s.u.uFront.value.dispose();
        s.u.uBack.value.dispose();
        s.mesh.material.dispose();
        s.shadow.material.dispose();
        s.mesh = s.shadow = s.under = s.u = null;
      });

    const buildPuzzles = () => {
      if (!gl) return;
      disposeMeshes();
      const { cw, ch, rad } = cardBox();
      const piece = Math.max(16, fs * 0.15);
      const cs = getComputedStyle(st[0].base);
      const font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
      const m = document.createElement('canvas').getContext('2d');
      m.font = font;
      const mt = m.measureText('C');
      const asc = mt.fontBoundingBoxAscent;
      const desc = mt.fontBoundingBoxDescent;
      const dpr = gl.dpr;
      const plane = new THREE.PlaneGeometry(1, 1);

      st.forEach(s => {
        const ink = m.measureText(GLYPH[s.i]).width;
        const cols = Math.ceil((Math.max(s.w, ink, cw) + piece * 0.5) / piece);
        const rows = Math.ceil(Math.max(s.h, ch) / piece);
        const RW = cols * piece;
        const RH = rows * piece;

        // front: the letter, placed exactly where the text letter sits
        const front = document.createElement('canvas');
        front.width = Math.ceil(RW * dpr);
        front.height = Math.ceil(RH * dpr);
        const fx = front.getContext('2d', { willReadFrequently: true });
        fx.scale(dpr, dpr);
        fx.font = font;
        fx.letterSpacing = cs.letterSpacing;
        fx.fillStyle = getComputedStyle(s.base).color; // "us" is slate, like "eduzone" in the logo
        fx.fillText(GLYPH[s.i], (RW - s.w) / 2, (RH - s.h) / 2 + (s.h - (asc + desc)) / 2 + asc);

        // back: the photo card, centred
        const back = document.createElement('canvas');
        back.width = front.width;
        back.height = front.height;
        const bx = back.getContext('2d', { willReadFrequently: true });
        bx.scale(dpr, dpr);
        const img = images[HERO_LETTERS[s.i][0]];
        if (img) {
          const k = crop(img, s.i, cw, ch);
          bx.save();
          bx.beginPath();
          bx.roundRect((RW - cw) / 2, (RH - ch) / 2, cw, ch, rad);
          bx.clip();
          bx.drawImage(img, (RW - cw) / 2 + k.ox, (RH - ch) / 2 + k.oy, k.iw, k.ih);
          bx.restore();
        }

        // which cells have anything on either side
        const fd = fx.getImageData(0, 0, front.width, front.height).data;
        const bd = bx.getImageData(0, 0, back.width, back.height).data;
        const filled = (c, r) => {
          const x0 = Math.floor(c * piece * dpr);
          const y0 = Math.floor(r * piece * dpr);
          const x1 = Math.min(front.width, Math.ceil((c + 1) * piece * dpr));
          const y1 = Math.min(front.height, Math.ceil((r + 1) * piece * dpr));
          for (let y = y0; y < y1; y += 2)
            for (let x = x0; x < x1; x += 2) {
              const o = ((y * front.width + x) << 2) + 3;
              if (fd[o] > 8 || bd[o] > 8) return true;
            }
          return false;
        };
        // jigsaw knobs: each shared edge gets one knob, out on one side and in on the other
        const hEdge = [...Array(rows)].map(() => [...Array(cols)].map(() => (Math.random() < 0.5 ? 1 : -1)));
        const vEdge = [...Array(rows)].map(() => [...Array(cols)].map(() => (Math.random() < 0.5 ? 1 : -1)));
        const cells = [];
        const edges = [];
        const seeds = [];
        for (let r = 0; r < rows; r++)
          for (let c = 0; c < cols; c++) {
            if (!filled(c, r)) continue;
            cells.push(-RW / 2 + (c + 0.5) * piece, -RH / 2 + (r + 0.5) * piece);
            edges.push(c < cols - 1 ? hEdge[r][c] : 0, r < rows - 1 ? vEdge[r][c] : 0, c > 0 ? -hEdge[r][c - 1] : 0, r > 0 ? -vEdge[r - 1][c] : 0);
            seeds.push(Math.random(), Math.random(), Math.random());
          }

        const geom = new THREE.InstancedBufferGeometry();
        geom.index = plane.index.clone();
        geom.setAttribute('position', plane.getAttribute('position').clone());
        geom.setAttribute('aCell', new THREE.InstancedBufferAttribute(new Float32Array(cells), 2));
        geom.setAttribute('aEdge', new THREE.InstancedBufferAttribute(new Float32Array(edges), 4));
        geom.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(seeds), 3));
        geom.instanceCount = cells.length / 2;

        const tex = c => {
          const t = new THREE.CanvasTexture(c);
          t.colorSpace = THREE.NoColorSpace; // pass the colours through untouched
          t.minFilter = THREE.LinearFilter;
          t.generateMipmaps = false;
          t.flipY = false;
          return t;
        };
        // one uniforms object, shared by the piece and its shadow
        s.u = {
          ...shared,
          uP: { value: 0 },
          uPiece: { value: piece },
          uPersp: { value: fs * 5 },
          uTilt: { value: 0 },
          uHop: { value: 1 },
          uRegion: { value: new THREE.Vector2(RW, RH) },
          uOrigin: { value: new THREE.Vector2(0, RH / 2) },
          uCenter: { value: new THREE.Vector2(s.cx, s.cy) },
          uFront: { value: tex(front) },
          uBack: { value: tex(back) },
          uUnder: { value: 0 }
        };
        const mat = defines =>
          new THREE.ShaderMaterial({
            vertexShader: VERT,
            fragmentShader: FRAG,
            defines,
            uniforms: s.u,
            transparent: true,
            depthTest: false,
            depthWrite: false,
            side: THREE.DoubleSide
          });
        s.shadow = new THREE.Mesh(geom, mat({ SHADOW: 1 }));
        s.mesh = new THREE.Mesh(geom, mat({}));
        s.under = new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.ShaderMaterial({ vertexShader: UNDER_VERT, fragmentShader: UNDER_FRAG, uniforms: s.u, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide })
        );
        s.under.renderOrder = -N + s.i;
        s.shadow.renderOrder = s.i;
        s.mesh.renderOrder = N + s.i; // boards, then every shadow, then every piece
        for (const o of [s.under, s.shadow, s.mesh]) {
          o.frustumCulled = false;
          o.visible = s.live;
          gl.scene.add(o);
        }
      });
    };

    const sizeRenderer = () => {
      if (!gl) return;
      gl.renderer.setSize(geo.W, geo.H, false);
      gl.camera.right = geo.W;
      gl.camera.bottom = geo.H;
      gl.camera.updateProjectionMatrix();
      shared.uView.value.set(geo.W, geo.H);
    };

    let ready = false;
    const relayout = () => {
      fitSize();
      measure();
      styleCards();
      sizeRenderer();
      if (ready) buildPuzzles();
    };
    let rt = 0;
    const onResize = () => {
      clearTimeout(rt);
      rt = setTimeout(relayout, 120);
    };
    fitSize();
    measure();
    addEventListener('resize', onResize);

    /* ---------- reveal / hide ---------- */
    const dur = t => (gl ? t : 0.35);
    const fillOn = (s, X, Y) => {
      // the wave starts where the cursor came in (or from below, for the automatic reveals)
      if (s.p < 0.02) {
        s.ox = X === undefined ? 0 : X - (geo.left - scrollX) - s.cx;
        s.oy = Y === undefined ? s.h / 2 : Y - (geo.top - scrollY) - s.cy;
      }
      gsap.killTweensOf(s);
      gsap.to(s, { p: 1, duration: dur(0.95 * (1 - s.p) + 0.15), ease: 'power1.inOut' });
      gsap.to(s, { rot: RM ? 0 : s.tilt, duration: dur(0.8), ease: 'power3.out', delay: dur(0.35) });
    };
    // a letter holds its photo for a moment after the cursor leaves, so a sweep leaves a trail of faces
    const fillOff = (s, delay = 1.1) => {
      gsap.to(s, { p: 0, duration: dur(0.85), ease: 'power1.inOut', delay });
      gsap.to(s, { rot: 0, duration: dur(0.6), ease: 'power2.inOut', delay });
    };

    let touched = false;
    const offs = [];
    const on = (el, type, fn, opts) => {
      el.addEventListener(type, fn, opts);
      offs.push(() => el.removeEventListener(type, fn, opts));
    };
    st.forEach(s => {
      on(s.l, 'pointerenter', e => e.pointerType === 'mouse' && fillOn(s, e.clientX, e.clientY));
      on(s.l, 'pointerleave', e => e.pointerType === 'mouse' && fillOff(s));
      on(s.l, 'pointerdown', e => {
        if (e.pointerType === 'mouse') return;
        touched = true;
        fillOn(s, e.clientX, e.clientY);
        fillOff(s, 2.6);
      });
    });

    /* ---------- pointer + cursor ---------- */
    const m = { x: innerWidth / 2, y: innerHeight / 2, in: false };
    const c = { x: m.x, y: m.y };
    let lr = 7;
    let q = 0;
    let lastMove = 0;
    let overLink = false;
    const label = cur.querySelector('.lbl');
    let labelText = '';
    on(window, 'pointermove', e => {
      // the custom cursor belongs to the hero; everywhere else the normal pointer is used
      const inHero = e.pointerType === 'mouse' && FINE && !!e.target.closest?.('.hero');
      document.documentElement.classList.toggle('has-cursor', inHero);
      cur.classList.toggle('show', inHero);
      lastMove = performance.now();
      m.in = true;
      m.x = e.clientX;
      m.y = e.clientY;
    }, { passive: true });
    on(window, 'pointerover', e => {
      overLink = !!e.target.closest?.('a,button,[data-cursor]');
      const t = e.target.closest?.('[data-cursor]')?.dataset.cursor || '';
      if (t !== labelText) {
        labelText = t;
        if (t) label.textContent = t;
        cur.classList.toggle('labelled', !!t);
      }
    });
    // "us" takes you to About us
    const usLink = word.querySelector('.us');
    on(usLink, 'click', e => {
      e.preventDefault();
      scrollToTarget(HERO_US.href);
    });
    on(window, 'pointerdown', () => cur.classList.add('down'));
    on(window, 'pointerup', e => {
      cur.classList.remove('down');
      if (e.pointerType !== 'mouse') m.in = false;
    });
    on(document, 'mouseout', e => {
      if (!e.relatedTarget) {
        m.in = false;
        cur.classList.remove('show');
      }
    });

    // click pulse: a ring that makes the pieces jump as it passes; letters hop too
    const pulse = { x: 0, y: 0, r: 0, a: 0, speed: 600, max: 1 };
    pulseRef.current = (x, y, speed) => {
      if (RM) return;
      Object.assign(pulse, { x: x - (geo.left - scrollX), y: y - (geo.top - scrollY), r: 0, a: 1, speed, max: Math.hypot(geo.W, geo.H) * 0.6 });
      st.forEach(s => {
        const d = Math.hypot(s.cx - pulse.x, s.cy - pulse.y);
        gsap.fromTo(s, { hop: 1 }, { hop: 1.05, duration: 0.24, yoyo: true, repeat: 1, ease: 'sine.inOut', delay: d / speed, overwrite: false });
      });
    };

    let heroOn = true;
    // the -2px margin matters: a hero merely touching the screen edge (one page down) still counts as visible otherwise
    const io = new IntersectionObserver(([en]) => (heroOn = en.isIntersecting), { rootMargin: '-2px 0px' });
    io.observe(hero);

    let gathering = true;
    let introT = -1;
    let onIntroDone = null; // set by start(): the wave of faces waits for the word to finish assembling // intro clock; runs on capped frame time so a slow first frame can't skip it
    // style writes are skipped when the value hasn't changed (fewer style recalcs per frame)
    const put = (el, key, v) => {
      if (el['_' + key] !== v) el.style[key] = el['_' + key] = v;
    };
    let glDrawn = true; // whether the WebGL canvas currently shows anything
    let lastRing = '';
    const frame = (time, dtMs) => {
      const dt = Math.min(dtMs, 50) / 16.7;
      const follow = 1 - Math.pow(0.68, dt);
      c.x += (m.x - c.x) * follow;
      c.y += (m.y - c.y) * follow;
      const hx = c.x - (geo.left - scrollX);
      const hy = c.y - (geo.top - scrollY);

      // the cursor grows into a glass ring as it nears the word
      const L = st[0].cx - st[0].w / 2;
      const R = st[N - 1].cx + st[N - 1].w / 2;
      const T = geo.T;
      const B = geo.B;
      const mx = m.x - (geo.left - scrollX);
      const my = m.y - (geo.top - scrollY);
      const out = Math.hypot(Math.max(L - mx, 0, mx - R), Math.max(T - my, 0, my - B));
      const mouse = FINE && m.in;
      const near = mouse ? 1 - smooth(clamp(out / (fs * 0.45))) : 0;
      const link = overLink && near < 0.05 ? 1 : 0;
      const ease = 1 - Math.pow(0.86, dt);
      lr += (7 + fs * 0.17 * near + (link ? 17 : 0) - lr) * ease;
      q += (Math.max(near, link) - q) * ease;
      put(cur, 'transform', `translate3d(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px,0)`);
      const ringKey = (lr * 2).toFixed(1) + '|' + q.toFixed(3);
      if (ringKey !== lastRing) {
        lastRing = ringKey;
        ring.style.width = ring.style.height = (lr * 2).toFixed(1) + 'px';
        ring.style.setProperty('--q', q.toFixed(3));
      }
      // the custom cursor runs everywhere; everything else only while the hero is on screen
      if (!heroOn) return;

      if (pulse.a > 0) {
        pulse.r += (pulse.speed * Math.min(dtMs, 50)) / 1000;
        pulse.a = Math.max(0, 1 - pulse.r / pulse.max);
      }
      if (gl && gathering && introT >= 0) {
        introT = Math.min(1, introT + Math.min(dtMs, 34) / 1900);
        shared.uIntro.value = introT;
        if (introT >= 1) {
          gathering = false;
          onIntroDone?.();
        }
      }

      const mouseR = fs * 0.42;
      for (const s of st) {
        // letters (and their photos) lean gently towards the cursor
        const dx = hx - s.cx;
        const dy = hy - s.cy;
        const f = mouse && !RM ? smooth(clamp(1 - Math.hypot(dx, dy) / (fs * 1.6))) : 0;
        s.lx += (dx * 0.05 * f - s.lx) * 0.12 * dt;
        s.ly += (dy * 0.05 * f - s.ly) * 0.12 * dt;
        if (!f && Math.abs(s.lx) + Math.abs(s.ly) < 0.3) s.lx = s.ly = 0;
        const bt = `translate(${s.lx.toFixed(1)}px,${s.ly.toFixed(1)}px) scale(${s.hop.toFixed(3)})`;
        if (bt !== s.bt) s.base.style.transform = s.bt = bt;

        // the crisp photo card takes over once the last pieces have landed
        const show = gl ? smooth(clamp((s.p - 0.93) / 0.07)) : s.p;
        put(s.card, 'opacity', show.toFixed(3));
        if (show > 0) put(s.card, 'transform', `translate(-50%,-50%) translate(${s.lx.toFixed(1)}px,${s.ly.toFixed(1)}px) rotate(${s.rot.toFixed(2)}deg) scale(${s.hop.toFixed(3)})`);

        if (s.i === DOT_I && dot.d) {
          // the dot rides on its letter, hides while the letter is a photo, and hands over to the island
          const vis = (1 - smooth(clamp(s.p * 4))) * dot.drop;
          put(s.dot, 'opacity', heroDot.taken ? '0' : vis.toFixed(3));
          put(s.dot, 'transform', `translate(${s.lx.toFixed(1)}px,${(s.ly - (1 - dot.drop) * fs * 0.5).toFixed(1)}px) scale(${(s.hop * (0.5 + dot.drop * 0.5)).toFixed(3)})`);
          heroDot.x = geo.left + s.cx - s.w / 2 + dot.x + s.lx;
          heroDot.y = geo.top + s.cy - s.h / 2 + dot.y + s.ly;
          heroDot.d = dot.d * s.hop;
          heroDot.ready = dot.drop > 0.99 && vis > 0.99;
        }
        if (gl && s.mesh) {
          // The jigsaw is drawn only while something is happening to the letter; otherwise the crisp
          // text letter shows. Both sit in exactly the same place, so the swap can't be seen.
          const cursorNear = mouse && Math.hypot(Math.max(Math.abs(hx - s.cx) - s.w / 2, 0), Math.max(Math.abs(hy - s.cy) - s.h / 2, 0)) < mouseR;
          const rippling = pulse.a > 0 && Math.abs(Math.hypot(s.cx - pulse.x, s.cy - pulse.y) - pulse.r) < 100 + Math.hypot(s.w, s.h) / 2;
          const live = gathering || s.p > 0.001 || cursorNear || rippling;
          if (live !== s.live) {
            s.live = live;
            s.base.style.opacity = live ? '0' : '1';
          }
          s.mesh.visible = s.shadow.visible = s.under.visible = live && show < 1;
          const u = s.u;
          u.uUnder.value = smooth(clamp((s.p - 0.18) / 0.55));
          u.uP.value = s.p;
          u.uTilt.value = (s.rot * Math.PI) / 180;
          u.uHop.value = s.hop;
          u.uOrigin.value.set(s.ox, s.oy);
          u.uCenter.value.set(s.cx + s.lx, s.cy + s.ly);
        }
      }
      if (gl && ready) {
        // nothing in motion: the crisp text letters are showing, so skip the full-screen WebGL draw
        const anyLive = st.some(s => s.mesh && s.mesh.visible);
        if (anyLive || glDrawn) {
          shared.uMouse.value.set(hx, hy, mouse ? mouseR : 1);
          shared.uPulse.value.set(pulse.x, pulse.y, pulse.r, pulse.a);
          gl.renderer.render(gl.scene, gl.camera);
          glDrawn = anyLive;
        }
      }
    };
    gsap.ticker.add(frame);

    /* ---------- start: load photos, cut the jigsaws, assemble the word ---------- */
    let idle = 0;
    let useGL = false;
    const start = async () => {
      // the photos and three.js download in parallel
      const three = RM ? Promise.resolve(null) : loadThree().catch(() => null);
      try {
        const keys = Object.keys(PHOTOS);
        const imgs = await Promise.all(keys.map(k => loadImage(PHOTOS[k])));
        images = Object.fromEntries(keys.map((k, i) => [k, imgs[i]]));
      } catch {
        /* photos failed: letters still work, cards stay empty */
      }
      if ((await three) && !dead) useGL = initGL();
      // only the word's own font matters here (document.fonts.ready would also wait for every
      // handwriting font further down the page); never wait more than 1.5 s
      const cs = getComputedStyle(st[0].base);
      await Promise.race([document.fonts.load(`${cs.fontWeight} 100px ${cs.fontFamily}`).catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
      if (dead) return;
      fitSize();
      measure();
      styleCards();
      if (useGL && Object.keys(images).length) {
        sizeRenderer();
        buildPuzzles();
        // compile the jigsaw's shaders off the main thread where the browser allows it, so the first
        // frame doesn't freeze the page (it starts rendering only once they're ready)
        try {
          await gl.renderer.compileAsync(gl.scene, gl.camera);
        } catch {
          /* older browsers: they compile on the first frame instead */
        }
        if (dead) return;
        ready = true;
        word.classList.add('gl');
        if (shownEarly) {
          // slow device: the letters are already showing, so skip the assembly and go straight to play
          introT = 1;
          gathering = false;
        } else {
          st.forEach(s => {
            s.live = true;
            s.base.style.opacity = '0';
          });
          introT = 0;
        }
      } else {
        gl = null;
        gathering = false;
        word.classList.add('plain');
      }
      word.classList.add('ready');
      if (RM || !gl) dot.drop = 1;
      if (RM) return;
      // the dot drops onto the i, like dotting it by hand
      const dotIt = () => gsap.to(dot, { drop: 1, duration: 0.75, ease: 'bounce.out' });
      // once the word has assembled, a wave of faces runs across it
      const wave = () => st.forEach((s, i) => later(() => { if (s.p < 0.01) { fillOn(s); fillOff(s, 0.6); } }, i * 110));
      if (gathering) onIntroDone = () => {
        dotIt();
        later(wave, 900);
      };
      else {
        dotIt();
        later(wave, 900);
      }
      // when nobody is exploring, faces surface one at a time as an invitation
      let lastIdle = -1;
      idle = setInterval(() => {
        if (document.hidden || !heroOn || gathering || motion.paused) return;
        if (FINE ? performance.now() - lastMove < 5000 : touched) return;
        if (st.some(s => s.p > 0.01)) return;
        let i;
        do i = (Math.random() * N) | 0; while (i === lastIdle);
        lastIdle = i;
        fillOn(st[i]);
        fillOff(st[i], 1.6);
      }, 3600);
    };
    // if the jigsaw isn't ready within 0.9 s (slow phone or network), show the crisp letters right away
    let shownEarly = false;
    later(() => {
      if (word.classList.contains('ready')) return;
      shownEarly = true;
      fitSize(); // fit first, so the letters don't resize after they appear
      word.classList.add('ready');
      dot.drop = 1;
    }, 900);
    start();

    return () => {
      dead = true;
      gsap.ticker.remove(frame);
      offs.forEach(f => f());
      removeEventListener('resize', onResize);
      clearTimeout(rt);
      io.disconnect();
      clearInterval(idle);
      timers.forEach(clearTimeout);
      st.forEach(s => gsap.killTweensOf(s));
      gsap.killTweensOf(dot);
      heroDot.ready = false;
      if (gl) {
        disposeMeshes();
        gl.renderer.dispose();
        gl = null;
      }
      word.classList.remove('gl', 'plain', 'ready');
      st.forEach(s => {
        s.base.style.opacity = '';
        s.base.style.transform = '';
      });
      document.documentElement.classList.remove('has-cursor');
      pulseRef.current = null;
    };
  }, [wordRef, pulseRef]);

  return (
    <>
      <canvas className="matter" ref={canvasRef} aria-hidden="true" />
      <h1 className="word" ref={wordRef} aria-label={BRAND.hero.word}>
        {(() => {
          const letter = i => (
            <span className={i >= HERO_US.from && i < HERO_US.to ? 'l l-us' : 'l'} aria-hidden="true" key={i}>
              <span className="base">{GLYPH[i]}</span>
              {i === DOT_I && <span className="tittle" />}
              <span className="card" style={{ backgroundImage: `url('${PHOTOS[HERO_LETTERS[i][0]]}')` }} />
            </span>
          );
          const out = [];
          for (let i = 0; i < N; i++) {
            if (i === HERO_US.from) {
              const us = [];
              for (let j = HERO_US.from; j < HERO_US.to; j++) us.push(letter(j));
              out.push(
                <a className="us" href={HERO_US.href} aria-label={HERO_US.label} data-cursor={`${HERO_US.label} ↓`} key="us">
                  {us}
                </a>
              );
              i = HERO_US.to - 1;
            } else out.push(letter(i));
            if (i === 3) out.push(<span className="br" key="br" />);
          }
          return out;
        })()}
      </h1>
      {createPortal(
        <div className="cur" ref={curRef} aria-hidden="true">
          <span className="ring" ref={ringRef} />
          <span className="lbl" />
        </div>,
        document.body
      )}
    </>
  );
}
