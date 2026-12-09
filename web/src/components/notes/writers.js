/* "Writers" make a note appear as if it is being written right now.
   Both share one interface:
     measure()   read the layout (after fonts load / on resize)
     set(p)      show the note written up to p (0 → 1) and move the pen there
     duration    how long writing the whole note should take, in seconds
   Layout is read only in measure(), never per frame. */

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);

function placePen(pen, x, y, lift) {
  if (!pen) return;
  pen.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
  pen.style.setProperty('--lift', lift.toFixed(3));
}

/** Typed words in a handwriting font, written word by word (each word is wiped in left to right). */
export function textWriter(body, pen) {
  let words = [];
  let C = 1;
  let fs = 16;
  let p = 0;

  const setQ = (w, q) => {
    if (w.q === q) return;
    w.q = q;
    if (w.path) {
      w.path.style.strokeDashoffset = (1 - q).toFixed(3);
      return;
    }
    // handwriting overhangs its box, so the clip reaches past the edges once a word is (partly) written
    w.el.style.clipPath = q >= 1 ? 'none' : q <= 0 ? 'inset(0 100% 0 0)' : `inset(-45% ${(100 - q * 112).toFixed(2)}% -45% -12%)`;
  };

  function set(np) {
    p = np;
    if (!words.length) return;
    const c = np * C;
    let cur = null;
    let prev = null;
    for (const w of words) {
      setQ(w, clamp((c - w.c0) / (w.c1 - w.c0)));
      if (!cur && c < w.c1) cur = w;
      else if (!cur) prev = w;
    }
    let x, y, lift = 0;
    if (!cur) {
      const l = words[words.length - 1];
      x = l.x + l.w;
      y = l.y + l.h * 0.72;
    } else if (c < cur.c0 && prev) {
      // pen lifted, travelling to the next word (or back to the start of the next line)
      const t = smooth(clamp((c - prev.c1) / (cur.c0 - prev.c1)));
      x = lerp(prev.x + prev.w, cur.x, t);
      y = lerp(prev.y, cur.y, t) + cur.h * 0.72;
      lift = Math.sin(Math.PI * t);
    } else {
      // on the paper: the nib wiggles as it forms letters
      const t = clamp((c - cur.c0) / (cur.c1 - cur.c0));
      const k = c / fs;
      x = cur.x + t * cur.w + Math.cos(k * 11) * fs * 0.06;
      y = cur.y + cur.h * 0.72 + Math.sin(k * 11) * fs * 0.13;
    }
    placePen(pen, x, y, lift);
  }

  function measure() {
    fs = parseFloat(getComputedStyle(body).fontSize) || 16;
    let c = 0;
    let prev = null;
    words = [...body.querySelectorAll('.w')].map(el => {
      const w = { el, x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight, path: el.querySelector('path'), q: -1 };
      if (prev) c += w.y > prev.y + prev.h * 0.5 ? fs * 1.3 : fs * 0.42; // new line costs more than a space
      w.c0 = c;
      c += Math.max(w.w, fs * 0.3);
      w.c1 = c;
      prev = w;
      return w;
    });
    C = Math.max(1, c);
    set(p);
  }

  return {
    measure,
    set,
    get p() {
      return p;
    },
    get duration() {
      return clamp(C / (fs * 15), 1.2, 8);
    },
  };
}

/** A photographed handwritten note: the ink is uncovered along each written line, as if the child were writing it. */
export function photoWriter(canvas, pen, n) {
  const { W, H } = n;
  const GAP = W * 0.1; // the hand moving back to the start of the next line
  let c = 0;
  const rows = n.rows.map(([x0, x1, tl, bl, tr, br]) => {
    const r = { x0, x1, top: x => lerp(tl, tr, (x - x0) / (x1 - x0)), bot: x => lerp(bl, br, (x - x0) / (x1 - x0)), c0: c };
    c += x1 - x0;
    r.c1 = c;
    c += GAP;
    return r;
  });
  const C = c - GAP;

  const ink = new Image();
  const paper = new Image();
  ink.src = n.src;
  paper.src = n.paper;
  let ready = false;
  let ctx = null;
  let p = 0;
  let drawn = 0; // cost already drawn onto the canvas
  let sx = 1;
  let sy = 1;

  function redraw() {
    if (!ready || !ctx) return;
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.drawImage(paper, 0, 0, W, H);
    drawn = 0;
    advance(p * C);
  }

  // draw only what is new since the last frame
  function advance(to) {
    if (!ready || !ctx) return;
    for (const r of rows) {
      if (r.c1 <= drawn || r.c0 >= to) continue;
      const xa = r.x0 + Math.max(0, drawn - r.c0) - 1.5;
      const xb = r.x0 + Math.min(r.x1 - r.x0, to - r.c0);
      if (xb <= xa) continue;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(xa, r.top(xa));
      ctx.lineTo(xb, r.top(xb));
      ctx.lineTo(xb, r.bot(xb));
      ctx.lineTo(xa, r.bot(xa));
      ctx.closePath();
      ctx.clip();
      // copy only the strip that changed, not the whole photo
      const y0 = Math.max(0, Math.floor(Math.min(r.top(xa), r.top(xb))));
      const y1 = Math.min(H, Math.ceil(Math.max(r.bot(xa), r.bot(xb))));
      const sx0 = Math.max(0, Math.floor(xa));
      const sw = Math.min(W, Math.ceil(xb) + 1) - sx0;
      if (sw > 0 && y1 > y0) ctx.drawImage(ink, sx0, y0, sw, y1 - y0, sx0, y0, sw, y1 - y0);
      ctx.restore();
    }
    drawn = Math.max(drawn, to);
  }

  function set(np) {
    p = np;
    const at = np * C;
    if (at < drawn - 0.5) redraw();
    else advance(at);
    // pen
    let r = rows.find(r => at < r.c1) || rows[rows.length - 1];
    let x, y, lift = 0;
    if (at < r.c0) {
      const i = rows.indexOf(r);
      const pr = rows[i - 1];
      const t = smooth(clamp((at - pr.c1) / (r.c0 - pr.c1)));
      x = lerp(pr.x1, r.x0, t);
      y = lerp((pr.top(pr.x1) + pr.bot(pr.x1)) / 2, (r.top(r.x0) + r.bot(r.x0)) / 2, t);
      lift = Math.sin(Math.PI * t);
    } else {
      x = r.x0 + Math.min(r.x1 - r.x0, at - r.c0);
      const k = at / (W * 0.012);
      y = (r.top(x) + r.bot(x)) / 2 + Math.sin(k * 1.7) * H * 0.012;
      x += Math.cos(k * 1.7) * W * 0.003;
    }
    placePen(pen, x * sx, y * sy, lift);
  }

  function measure() {
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    if (!cw || !ch) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    sx = cw / W;
    sy = ch / H;
    ctx = canvas.getContext('2d');
    redraw();
    set(p);
  }

  Promise.all([ink.decode(), paper.decode()])
    .then(() => {
      ready = true;
      redraw();
    })
    .catch(() => {});

  return {
    measure,
    set,
    get p() {
      return p;
    },
    get duration() {
      return clamp(rows.length * 0.68, 3, 8);
    },
  };
}
