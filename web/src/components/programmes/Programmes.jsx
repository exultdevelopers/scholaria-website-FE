import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { BEAM_WORDS, PRISM_HEADS, PROGRAMMES, SKILLS, SPECTRUM } from '../../content/site.js';
import { scrollToTarget } from '../../lib/scroll.js';
import { setDark } from '../../lib/theme.js';
import { createPrism } from './prism.js';
import Scrapbook from './Scrapbook.jsx';
import IdeaField from '../hero/IdeaField.jsx';
import './Programmes.css';
import Skip from '../Skip.jsx';
import { deferInit } from '../../lib/defer.js';
import { ProgrammesText } from '../SrText.jsx';

/**
 * Programmes, as an answer to "why do they write like that?".
 * 1  The room goes dark; a beam of light carrying the children's words runs into a glass prism.
 * 2  The prism splits it into seven colours: the seven life skills.
 * 3–5 The light dims to a warm lamp and a scrapbook opens: one spread per programme, pages turn as you scroll.
 */
const HEADS = PRISM_HEADS.length;
const STEPS = HEADS + PROGRAMMES.length;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const NARROW = '(max-width: 759px)';
// the ideas behind the book: cream at rest, each lighting up in one of the seven skill colours
const CREAM = [244, 236, 222];
const ACCENTS = SPECTRUM.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));

export default function Programmes() {
  const [active, setActive] = useState(-1);
  const [spread, setSpread] = useState(-1);
  const [narrow, setNarrow] = useState(() => matchMedia(NARROW).matches);
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const labelEls = useRef([]);
  const stepEls = useRef([]);
  const scene = useRef(null);
  const spreadRef = useRef(-1);
  const field = useRef(null); // the ideas behind the book: pulse(x, y)
  const bookedRef = useRef(false);

  useEffect(() => {
    spreadRef.current = spread;
  }, [spread]);

  useEffect(() => {
    const mq = matchMedia(NARROW);
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // the light: created once, drawn only while the section is on screen
  useEffect(() => deferInit(() => {
    const canvas = canvasRef.current;
    const sec = sectionRef.current;
    const s = createPrism(canvas, { colors: SPECTRUM, words: BEAM_WORDS, labels: labelEls.current });
    scene.current = s;
    s.resize();
    document.fonts.ready.then(() => s.resize());
    const ro = new ResizeObserver(() => s.resize());
    ro.observe(canvas);

    let on = false;
    const rm = RM();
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
    // the page is dark here: the cursor and the island adapt
    const dark = new IntersectionObserver(([en]) => setDark('programmes', en.isIntersecting), { rootMargin: '-50% 0px -50% 0px' });
    dark.observe(sec);

    const onMove = e => {
      if (e.pointerType !== 'mouse') return;
      s.pointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    };
    sec.addEventListener('pointermove', onMove);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      dark.disconnect();
      ro.disconnect();
      sec.removeEventListener('pointermove', onMove);
      setDark('programmes', false);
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

  // the light follows the step; from step 3 the book takes over
  useEffect(() => {
    const s = scene.current;
    if (!s) return;
    const st = s.state;
    const d = RM() ? 0 : 1;
    gsap.killTweensOf([st, st.focus]);
    if (active < 0) {
      gsap.to(st, { beam: 0, out: 0, spread: 0, words: 0, labels: 0, duration: 0.6 * d, ease: 'power2.in' });
    } else if (active === 0) {
      gsap.to(st, { beam: 1, words: 1, duration: 1.6 * d, ease: 'power2.inOut', delay: 0.25 * d });
      gsap.to(st, { out: 0, spread: 0, labels: 0, duration: 0.8 * d, ease: 'power2.inOut' });
    } else {
      const first = active === 1;
      gsap.to(st, { beam: 1, words: first ? 0.6 : 0.15, duration: 0.8 * d });
      gsap.to(st, { out: 1, duration: 1.5 * d, ease: 'power3.out', delay: first ? 0.15 * d : 0 });
      gsap.to(st, { spread: 1, duration: 1.8 * d, ease: 'expo.out', delay: first ? 0.35 * d : 0 });
      gsap.to(st, { labels: first ? 1 : 0, duration: 0.9 * d, delay: first ? 0.9 * d : 0 });
    }
    if (RM()) gsap.delayedCall(0.01, () => s.frame(0, 16));

    // the book: arrives closed, then the cover opens; later steps turn the pages
    const p = active - HEADS;
    if (p < 0) {
      setSpread(-1);
      return;
    }
    if (spreadRef.current < 0 && d) {
      const t = setTimeout(() => setSpread(p), 700);
      return () => clearTimeout(t);
    }
    setSpread(p);
  }, [active]);

  const shown = Math.max(0, active);
  const booked = active >= HEADS;
  useEffect(() => {
    bookedRef.current = booked;
  }, [booked]);

  return (
    <section className={`prog${booked ? ' booked' : ''}`} id="programmes" ref={sectionRef} aria-labelledby="prog-h">
      {/* click anywhere around the book: a pulse runs through the ideas */}
      <ProgrammesText />
      <div className="prog-stage" onPointerDown={e => booked && field.current?.pulse(e.clientX, e.clientY)}>
        <canvas className="prog-light" ref={canvasRef} aria-hidden="true" />
        <div className="prog-lamp" aria-hidden="true" />
        <div className="prog-ideas" aria-hidden="true">
          <IdeaField apiRef={field} base={CREAM} accents={ACCENTS} activeRef={bookedRef} pinned />
        </div>

        <ul className="prog-labels" aria-hidden="true">
          {SKILLS.map(([name], k) => (
            <li key={name} ref={el => (labelEls.current[k] = el)} style={{ '--c': SPECTRUM[k] }}>
              {name}
            </li>
          ))}
        </ul>

        <div className="prog-copy" aria-hidden="true">
          {PRISM_HEADS.map((h, i) => (
            <div className={`prog-block${!booked && shown === i ? ' on' : ''}`} key={i} aria-hidden={booked || shown !== i}>
              <p className="prog-kick">{h.kick}</p>
              <p className="prog-h" dangerouslySetInnerHTML={{ __html: h.h }} />
              <p className="prog-lead">{h.lead}</p>
            </div>
          ))}
        </div>

        <Scrapbook spread={spread} show={booked} narrow={narrow} />

        <Skip to="#us" label="Skip to about us" tone="dark" />

        <div className="prog-dots">
          {Array.from({ length: STEPS }, (_, i) => (
            <button
              key={i}
              type="button"
              className={i === shown ? 'on' : i < shown ? 'past' : ''}
              aria-label={i < HEADS ? `Step ${i + 1}` : PROGRAMMES[i - HEADS].name}
              onClick={() => scrollToTarget(stepEls.current[i])}
            />
          ))}
        </div>
      </div>

      {/* one invisible screen per step: the one-scroll-one-page pager stops on these */}
      <div className="prog-steps" aria-hidden="true">
        {Array.from({ length: STEPS }, (_, i) => (
          <div className="prog-step" data-page data-i={i} key={i} ref={el => (stepEls.current[i] = el)} />
        ))}
      </div>
    </section>
  );
}
