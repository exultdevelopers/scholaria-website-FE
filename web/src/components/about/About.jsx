import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ABOUT, BRAND } from '../../content/site.js';
import { scrollToTarget } from '../../lib/scroll.js';
import { setDark } from '../../lib/theme.js';
import { createSky } from './sky.js';
import './About.css';
import Skip from '../Skip.jsx';
import { deferInit } from '../../lib/defer.js';
import { AboutText } from '../SrText.jsx';

/**
 * About us: a sunrise over the logo.
 * After the dark room of the programmes, the sun comes up. A giant "scholaria" lies across the bottom of
 * the screen as the horizon: a silhouette at night, lit into the real logo colours by morning.
 * Step 1 who we are (pre-dawn) · step 2 what we stand for (sunrise) · step 3 so far (morning: a flock of
 * birds gathers into "100+", one for each young scholar).
 */
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function About() {
  const [active, setActive] = useState(-1);
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const wordRef = useRef(null);
  const stepEls = useRef([]);
  const statEls = useRef([]);
  const sky = useRef(null);
  const centred = useRef(false);

  // the sky: drawn only while the section is on screen
  useEffect(() => deferInit(() => {
    const canvas = canvasRef.current;
    const sec = sectionRef.current;
    const word = wordRef.current;
    const s = createSky(canvas, { label: ABOUT[2].stats[1][0] });
    sky.current = s;
    // the horizon is the top of the letters
    const measure = () => {
      const st = canvas.getBoundingClientRect();
      const r = word.getBoundingClientRect();
      s.resize(r.top - st.top + r.height * 0.2);
    };
    measure();
    document.fonts.ready.then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(canvas);

    const rm = RM();
    let on = false;
    const tick = (time, dtMs) => s.frame(time, dtMs);
    const io = new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting === on) return;
        on = en.isIntersecting;
        if (rm) s.frame(0, 16);
        else if (on) gsap.ticker.add(tick);
        else gsap.ticker.remove(tick);
      },
      { rootMargin: '-2px 0px' }
    );
    io.observe(sec);
    const mid = new IntersectionObserver(
      ([en]) => {
        centred.current = en.isIntersecting;
        sec.dispatchEvent(new Event('darkcheck'));
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );
    mid.observe(sec);

    const onMove = e => e.pointerType === 'mouse' && s.pointer(e.clientX, e.clientY);
    const onLeave = () => s.pointer(-9999, -9999);
    sec.addEventListener('pointermove', onMove);
    sec.addEventListener('pointerleave', onLeave);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      mid.disconnect();
      ro.disconnect();
      sec.removeEventListener('pointermove', onMove);
      sec.removeEventListener('pointerleave', onLeave);
      setDark('about', false);
    };
  }), []);

  // which step you're on
  useEffect(() => {
    const onSet = new Set();
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(e => (e.isIntersecting ? onSet.add(+e.target.dataset.i) : onSet.delete(+e.target.dataset.i)));
        setActive(onSet.size ? Math.max(...onSet) : -1);
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );
    stepEls.current.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  // the sky follows the step; the night steps ask for the dark-friendly cursor and island
  useEffect(() => {
    const sec = sectionRef.current;
    const check = () => setDark('about', centred.current && active < 2);
    check();
    sec.addEventListener('darkcheck', check);
    const s = sky.current;
    if (!s) return () => sec.removeEventListener('darkcheck', check);
    const d = RM() ? 0 : 1;
    const to = [
      { p: 0.15, sun: 0, flock: 0 },
      { p: 1, sun: 0.55, flock: 0 },
      { p: 2, sun: 1, flock: 1 },
    ][Math.max(0, active)];
    gsap.to(s.state, { p: to.p, sun: to.sun, duration: 2.2 * d, ease: 'power2.inOut', overwrite: 'auto' });
    gsap.to(s.state, { flock: to.flock, duration: 0.1, delay: to.flock ? 0.9 * d : 0 });
    if (RM()) gsap.delayedCall(0.01, () => s.frame(0, 16));
    // the numbers count up when morning comes
    if (active === 2) {
      statEls.current.forEach(el => {
        const n = parseInt(el.dataset.n, 10);
        if (!n) return;
        const o = { v: 0 };
        gsap.to(o, { v: n, duration: 1.6 * d, delay: 0.5 * d, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(o.v) + el.dataset.suf) });
      });
    }
    return () => sec.removeEventListener('darkcheck', check);
  }, [active]);

  const shown = Math.max(0, active);
  const phase = ['night', 'dawn', 'morning'][shown];

  return (
    <section className={`about ${phase}`} id="us" ref={sectionRef} aria-labelledby="about-h">
      <AboutText />
      <div className="about-stage">
        <canvas className="about-sky" ref={canvasRef} aria-hidden="true" />
        <div className="about-horizon" ref={wordRef} aria-hidden="true">
          {BRAND.wordmark}
        </div>

        <Skip to="#contact" label="Skip to contact" tone={active < 2 ? 'dark' : 'light'} />

        <div className="about-copy" aria-hidden="true">
          {ABOUT.map((b, i) => (
            <div className={`about-block${shown === i ? ' on' : ''}`} key={i} aria-hidden={shown !== i}>
              <p className="about-kick">{b.kick}</p>
              <p className="about-h" dangerouslySetInnerHTML={{ __html: b.h }} />
              {b.lead && <p className="about-lead">{b.lead}</p>}
              {b.pillars && (
                <ul className="about-pillars">
                  {b.pillars.map(([verb, noun, line]) => (
                    <li key={noun}>
                      <b>{verb}</b>
                      <span>
                        <i>{noun}</i>
                        {line}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {b.stats && (
                <>
                  <ul className="about-stats">
                    {b.stats.map(([v, label], k) => {
                      const m = /^(\d+)(.*)$/.exec(v);
                      return (
                        <li key={label}>
                          <b ref={el => (statEls.current[k] = el)} data-n={m ? m[1] : ''} data-suf={m ? m[2] : ''}>
                            {v}
                          </b>
                          <span>{label}</span>
                        </li>
                      );
                    })}
                  </ul>
                  <a
                    className="about-cta"
                    href="#contact"
                    tabIndex={-1}
                    onClick={e => {
                      e.preventDefault();
                      scrollToTarget('#contact');
                    }}
                  >
                    {b.cta} <span aria-hidden="true">→</span>
                  </a>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="about-steps" aria-hidden="true">
        {ABOUT.map((_, i) => (
          <div className="about-step" data-page data-i={i} key={i} ref={el => (stepEls.current[i] = el)} />
        ))}
      </div>
    </section>
  );
}
