import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { BRAND, NAV, NAV_CTA } from '../../content/site.js';
import { heroDot } from '../../lib/heroDot.js';
import { scrollToTarget } from '../../lib/scroll.js';
import './Island.css';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const inOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = t => t * t * (3 - 2 * t);
const BRAND_RGB = [107, 45, 139];
const ISLAND_RGB = [22, 16, 30];

/**
 * The Dynamic Island: the site's navigation, born from the dot of the "i" in "Curious?".
 * As you scroll down, the dot leaps off its letter (squashing and stretching as it jumps), flies to the
 * top of the screen and grows into a dark pill holding the logo and the menu. Scroll back up and it
 * shrinks into a dot and lands back on the i. The whole thing is tied to the scroll position.
 * On phones the pill shows the logo and a menu button; tapping it expands the island into a menu.
 */
export default function Island() {
  const ref = useRef(null);
  const rowRef = useRef(null);
  const panelRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const openRef = useRef(false);
  useEffect(() => {
    openRef.current = open;
    // toggled directly: the scroll animation also manages this element's classes, so React must not overwrite them
    ref.current?.classList.toggle('open', open);
  }, [open]);

  useEffect(() => {
    const el = ref.current;
    const row = rowRef.current;
    const panel = panelRef.current;
    const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let t = 0;
    const size = { w: 0, h: 0 };
    const nat = { w: 300, h: 52, pw: 320, ph: 300 };
    let visible = false;
    let lastKey = '';

    // the island's natural size (measured off the frame loop)
    let heroH = innerHeight;
    const measureSize = () => {
      heroH = document.getElementById('top')?.offsetHeight || innerHeight;
      nat.h = innerWidth < 720 ? 48 : 54;
      nat.w = innerWidth < 720 ? Math.min(innerWidth - 24, 380) : Math.min(row.scrollWidth + 12, innerWidth - 24);
      nat.pw = Math.min(innerWidth - 24, 380);
      nat.ph = nat.h + panel.scrollHeight;
    };
    measureSize();
    document.fonts.ready.then(measureSize);
    addEventListener('resize', measureSize);

    const frame = (time, dtMs) => {
      const dt = Math.min(dtMs, 50) / 16.7;
      // no layout reads in here: the hero's height is measured on resize
      const span = heroH * 0.4;
      const target = clamp(scrollY / span);
      t = RM ? target : t + (target - t) * (1 - Math.pow(0.7, dt));
      if (Math.abs(t - target) < 0.0005) t = target;

      if (t < 0.002) {
        if (visible) {
          lastKey = '';
          el._formed = false;
          el.classList.remove('on', 'formed');
          visible = false;
        }
        heroDot.taken = false;
        if (openRef.current) setOpen(false);
        return;
      }
      if (!visible) {
        el.classList.add('on');
        visible = true;
      }
      heroDot.taken = true;

      // start: exactly where the dot sits on the i (or the top centre if the hero isn't ready yet)
      const d = heroDot.d || 40;
      const x0 = heroDot.d ? heroDot.x - scrollX : innerWidth / 2;
      const y0 = heroDot.d ? heroDot.y - scrollY : 14 + nat.h / 2;
      const x1 = innerWidth / 2;
      const y1 = 14 + nat.h / 2;

      // phase 1 (0 → .55): the leap, with a hop and squash-and-stretch
      const t1 = clamp(t / 0.55);
      const k1 = inOut(t1);
      const hop = Math.sin(Math.PI * t1) * Math.min(150, innerHeight * 0.14);
      const cx = lerp(x0, x1, k1);
      const cy = lerp(y0, y1, k1) - hop;
      // phase 2 (.5 → 1): the dot grows into the pill
      const t2 = clamp((t - 0.5) / 0.5);
      const k2 = smooth(t2);
      let w = lerp(d, nat.w, k2);
      let h = lerp(d, nat.h, k2);
      const formed = t > 0.999;
      if (formed !== el._formed) el.classList.toggle('formed', (el._formed = formed));
      if (formed) {
        // fully formed: it eases between its pill size and the open menu size
        const tw = openRef.current ? nat.pw : nat.w;
        const th = openRef.current ? nat.ph : nat.h;
        size.w = size.w ? size.w + (tw - size.w) * (1 - Math.pow(0.75, dt)) : tw;
        size.h = size.h ? size.h + (th - size.h) * (1 - Math.pow(0.75, dt)) : th;
        w = size.w;
        h = size.h;
      } else size.w = size.h = 0;
      const air = Math.sin(Math.PI * t1) * (1 - k2);
      const sx = 1 - 0.16 * air;
      const sy = 1 + 0.26 * air;
      const col = BRAND_RGB.map((v, i) => Math.round(lerp(v, ISLAND_RGB[i], k2)));
      const W = w.toFixed(1) + 'px';
      const Hh = h.toFixed(1) + 'px';
      const R = (formed && openRef.current ? 26 : Math.min(w, h) / 2).toFixed(1) + 'px';
      const T = `translate3d(${(cx - w / 2).toFixed(1)}px,${(cy - (formed ? nat.h / 2 : h / 2)).toFixed(1)}px,0) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
      const C = `rgb(${col})`;
      const K = clamp((t - 0.84) / 0.16).toFixed(3);
      // once settled, nothing is written at all
      const key = W + Hh + R + T + C + K;
      if (key === lastKey) return;
      lastKey = key;
      el.style.width = W;
      el.style.height = Hh;
      el.style.borderRadius = R;
      el.style.transform = T;
      el.style.backgroundColor = C;
      el.style.setProperty('--content', K);
    };
    gsap.ticker.add(frame);

    // highlight the section you're reading
    const io = new IntersectionObserver(
      entries => entries.forEach(en => en.isIntersecting && setActive('#' + en.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    NAV.forEach(n => {
      const s = document.querySelector(n.href);
      if (s) io.observe(s);
    });
    const topIo = new IntersectionObserver(([en]) => en.isIntersecting && setActive(''), { rootMargin: '-45% 0px -50% 0px' });
    const hero = document.getElementById('top');
    if (hero) topIo.observe(hero);

    return () => {
      gsap.ticker.remove(frame);
      removeEventListener('resize', measureSize);
      io.disconnect();
      topIo.disconnect();
      heroDot.taken = false;
    };
  }, []);

  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    scrollToTarget(href);
  };

  return (
    <nav className="island" ref={ref} aria-label="Main">
      <div className="isl-row" ref={rowRef}>
        <a className="isl-logo" href="#top" onClick={e => go(e, '#top')}>
          {BRAND.wordmark}
          <span>{BRAND.sub}</span>
        </a>
        <ul className="isl-nav">
          {NAV.map(n => (
            <li key={n.href}>
              <a href={n.href} className={active === n.href ? 'active' : ''} aria-current={active === n.href ? 'true' : undefined} onClick={e => go(e, n.href)}>
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <a className="isl-cta" href={NAV_CTA.href} onClick={e => go(e, NAV_CTA.href)}>
          {NAV_CTA.label}
        </a>
        <button className="isl-menu" type="button" aria-expanded={open} aria-controls="isl-panel" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(o => !o)}>
          <i />
          <i />
        </button>
      </div>
      <div className="isl-panel" id="isl-panel" ref={panelRef} hidden={!open}>
        {NAV.map(n => (
          <a key={n.href} href={n.href} className={active === n.href ? 'active' : ''} onClick={e => go(e, n.href)}>
            {n.label}
          </a>
        ))}
        <a className="isl-cta" href={NAV_CTA.href} onClick={e => go(e, NAV_CTA.href)}>
          {NAV_CTA.label}
        </a>
      </div>
    </nav>
  );
}
