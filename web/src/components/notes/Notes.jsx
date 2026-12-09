import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { NOTES, NOTES_HEAD } from '../../content/site.js';
import { scrollToTarget } from '../../lib/scroll.js';
import { textWriter, photoWriter } from './writers.js';
import './Notes.css';
import Skip from '../Skip.jsx';
import { deferInit } from '../../lib/defer.js';
import { NotesText } from '../SrText.jsx';

/**
 * "Their words": the answer to "Curious why everyone loves Scholaria?".
 * The stage stays pinned while you scroll; every scroll (one page each) brings the next note from a scholar.
 * It lands on top of the pile and is written out in front of you: typed messages word by word in a
 * handwriting font, and the real handwritten letters by uncovering the child's own ink, line by line.
 * Scroll back and the notes lift off the pile again.
 */

const FONTS = {
  gochi: "'Gochi Hand', cursive",
  school: "'Schoolbell', cursive",
  caveat: "'Caveat', cursive",
  indie: "'Indie Flower', cursive",
  patrick: "'Patrick Hand', cursive",
};
const rand = i => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function Doodle({ kind }) {
  if (kind === 'heart')
    return (
      <svg viewBox="0 0 24 22" className="dd-heart">
        <path pathLength="1" d="M12 19.5C5 14.6 1.6 10.2 3.6 6.1 5.6 2.3 10.4 2.6 12 6.6c1.5-4 6.6-4.6 8.5-.6 2 4.2-1.6 8.8-8.5 13.5z" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" className="dd-smile">
      <path pathLength="1" d="M12 2.6c5.4 0 9.4 3.9 9.4 9.3s-4 9.5-9.4 9.5-9.4-4-9.4-9.4S6.7 2.6 12 2.6zM8.6 9v1.6M15.4 9v1.6M7.4 14.2c2.4 3.4 6.8 3.4 9.2 0" />
    </svg>
  );
}

function Pen() {
  return (
    <span className="pen-wrap" aria-hidden="true">
      <svg viewBox="0 0 140 20" className="pen">
        <path d="M0 10 16 6.2h6.5v7.6H16z" fill="#d8b55b" />
        <path d="M2.5 10H15" stroke="#7a5b1c" strokeWidth=".9" />
        <rect x="22" y="5.4" width="14" height="9.2" rx="2" fill="#1d1630" />
        <rect x="36" y="4.4" width="3.2" height="11.2" fill="#d8b55b" />
        <rect x="39" y="4" width="86" height="12" rx="6" fill="#6b2d8b" />
        <rect x="42" y="6" width="76" height="2.2" rx="1.1" fill="#fff" opacity=".28" />
        <rect x="60" y="2.4" width="42" height="2.6" rx="1.3" fill="#d8b55b" />
        <rect x="120" y="4.4" width="17" height="11.2" rx="5.6" fill="#1d1630" />
      </svg>
    </span>
  );
}

function Words({ text }) {
  return text
    .split(/(\{heart\}|\{smile\}|\s+)/)
    .filter(Boolean)
    .map((t, i) => {
      if (/^\s+$/.test(t)) return ' ';
      if (t === '{heart}' || t === '{smile}')
        return (
          <span className="w dd" key={i} aria-hidden="true">
            <Doodle kind={t.slice(1, -1)} />
          </span>
        );
      return (
        <span className="w" key={i}>
          {t}
        </span>
      );
    });
}

// memoised: changing the active note must not re-render hundreds of word spans mid-glide
const Note = memo(function Note({ n, setRef }) {
  const style = { '--w': n.w, '--ink': n.ink, '--hand': FONTS[n.font] };
  if (n.kind === 'photo')
    return (
      <figure className="note note-photo" ref={setRef} style={style} lang={n.lang}>
        <div className="np-sheet" style={{ aspectRatio: `${n.W} / ${n.H}` }}>
          <canvas className="np-canvas" aria-hidden="true" />
          <div className="pen-layer">
            <Pen />
          </div>
        </div>
        <figcaption className="sr-only">{n.original}</figcaption>
        <i className="shade" />
      </figure>
    );
  return (
    <figure className={`note note-${n.paper}`} ref={setRef} style={style}>
      {n.photo && <img className="note-img" src={n.photo} alt={n.photoAlt} width="890" height="850" decoding="async" draggable="false" />}
      <blockquote className="note-body">
        <Words text={n.text} />
        <Pen />
      </blockquote>
      <i className="shade" />
    </figure>
  );
});

export default function Notes() {
  const [active, setActive] = useState(-1);
  const deskRef = useRef(null);
  const noteEls = useRef([]);
  const stepEls = useRef([]);
  const writers = useRef([]);
  const tweens = useRef([]);
  const activeRef = useRef(-1);
  const setters = useMemo(() => NOTES.map((_, i) => el => (noteEls.current[i] = el)), []);

  // start everything below the screen
  useEffect(() => {
    noteEls.current.forEach((el, i) => gsap.set(el, { xPercent: -50, yPercent: -50, x: 0, y: innerHeight + el.offsetHeight, rotation: 8 + rand(i) * 8, autoAlpha: 0 }));
  }, []);

  // writers: created once, measured after the handwriting fonts arrive and on resize
  useEffect(() => deferInit(() => {
    writers.current = NOTES.map((n, i) => {
      const el = noteEls.current[i];
      const pen = el.querySelector('.pen-wrap');
      return n.kind === 'photo' ? photoWriter(el.querySelector('canvas'), pen, n) : textWriter(el.querySelector('.note-body'), pen);
    });
    const measureAll = () => writers.current.forEach(w => w.measure());
    measureAll();
    const fams = Object.values(FONTS).map(f => document.fonts.load(`24px ${f.split(',')[0]}`));
    Promise.all(fams).then(measureAll, measureAll);
    let t = 0;
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(measureAll, 120);
    };
    addEventListener('resize', onResize);
    if (RM()) writers.current.forEach(w => w.set(1));
    return () => {
      removeEventListener('resize', onResize);
      clearTimeout(t);
      tweens.current.forEach(tw => tw?.kill());
    };
  }), []);

  // which step of the pinned stage you're on (the step that covers the middle of the screen)
  useEffect(() => {
    const on = new Set();
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(e => (e.isIntersecting ? on.add(+e.target.dataset.i) : on.delete(+e.target.dataset.i)));
        setActive(on.size ? Math.max(...on) : -1);
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );
    stepEls.current.forEach(s => io.observe(s));
    return () => io.disconnect();
  }, []);

  const finish = i => {
    tweens.current[i]?.kill();
    writers.current[i]?.set(1);
    noteEls.current[i]?.classList.remove('writing');
  };
  const write = i => {
    const w = writers.current[i];
    if (!w || w.p >= 1 || activeRef.current !== i) return;
    const el = noteEls.current[i];
    const st = { p: w.p };
    el.classList.add('writing');
    tweens.current[i]?.kill();
    tweens.current[i] = gsap.to(st, {
      p: 1,
      duration: w.duration * (1 - st.p),
      ease: 'none',
      onUpdate: () => w.set(st.p),
      onComplete: () => el.classList.remove('writing'),
    });
  };

  // the pile: notes below the active one sit underneath it, later ones wait below the screen
  useEffect(() => {
    activeRef.current = active;
    const desk = deskRef.current;
    const Wd = desk.clientWidth;
    const rm = RM();
    noteEls.current.forEach((el, i) => {
      let to;
      let shade = 0;
      const waiting = active < 0 || i > active;
      if (waiting) {
        // fully below the screen wherever the desk sits (phones have a short desk); hidden once there,
        // so the browser doesn't keep painting notes nobody can see
        to = { x: (rand(i) - 0.5) * 80, y: innerHeight + el.offsetHeight * 0.6, rotation: 6 + rand(i + 3) * 10, scale: 1 };
      } else if (i === active) {
        to = { x: 0, y: 0, rotation: (rand(i + 7) - 0.5) * 4, scale: 1, autoAlpha: 1 };
      } else {
        const d = active - i;
        shade = Math.min(d, 3) * 0.06;
        to = {
          x: (rand(i + 11) - 0.5) * Wd * 0.12,
          y: -d * 7,
          rotation: (rand(i + 5) - 0.5) * 16,
          scale: 1 - Math.min(d, 4) * 0.035,
          autoAlpha: d > 3 ? 0 : 1,
        };
      }
      if (!waiting && el.style.visibility === 'hidden' && to.autoAlpha) gsap.set(el, { autoAlpha: 1 });
      gsap.to(el.querySelector('.shade'), { opacity: shade, duration: rm ? 0 : 0.9, overwrite: 'auto' });
      if (i < active) finish(i); // notes going into the pile are complete
      else if (i !== active) {
        tweens.current[i]?.kill(); // a note sent back down pauses where it was
        el.classList.remove('writing');
      }
      gsap.set(el, { zIndex: 10 + i });
      gsap.to(el, {
        ...to,
        duration: rm ? 0 : i === active ? 1.15 : 0.95,
        ease: i === active ? 'power3.out' : 'power2.inOut',
        overwrite: 'auto',
        onComplete:
          i === active
            ? () => (rm ? writers.current[i]?.set(1) : gsap.delayedCall(0.08, () => write(i)))
            : waiting
              ? () => gsap.set(el, { autoAlpha: 0 })
              : undefined,
      });
    });
  }, [active]);

  const shown = Math.max(0, active);
  const n = NOTES[shown];
  const pad = v => String(v).padStart(2, '0');

  return (
    <section className="notes" id="stories" aria-labelledby="notes-h">
      <NotesText />
      <div className="notes-stage">
        <div className="notes-desk" ref={deskRef} aria-hidden="true">
          {NOTES.map((note, i) => (
            <Note key={note.id} n={note} setRef={setters[i]} />
          ))}
        </div>

        <Skip to="#programmes" label="Skip to programmes" />

        <aside className="notes-panel">
          <p className="np-kick">{NOTES_HEAD.kick}</p>
          <p className="np-h" aria-hidden="true" dangerouslySetInnerHTML={{ __html: NOTES_HEAD.h }} />
          <div className="np-quote" key={shown} aria-hidden="true">
            <p className={n.kind === 'photo' ? 'np-pull long' : 'np-pull'}>{n.pull}</p>
            <p className="np-who">
              <b>{n.who}</b>
              <span>{n.via}</span>
            </p>
          </div>
          <div className="np-nav">
            <span className="np-count">
              {pad(shown + 1)} <i>/</i> {pad(NOTES.length)}
            </span>
            <span className="np-dots">
              {NOTES.map((note, i) => (
                <button
                  key={note.id}
                  type="button"
                  className={i === shown ? 'on' : i < shown ? 'past' : ''}
                  aria-label={`Note ${i + 1}: ${note.who}`}
                  aria-current={i === shown ? 'true' : undefined}
                  onClick={() => scrollToTarget(stepEls.current[i])}
                />
              ))}
            </span>
          </div>
        </aside>
      </div>

      {/* one invisible screen per note: these are what the one-scroll-one-page pager stops on */}
      <div className="notes-steps" aria-hidden="true">
        {NOTES.map((note, i) => (
          <div className="notes-step" data-page data-i={i} key={note.id} ref={el => (stepEls.current[i] = el)} />
        ))}
      </div>
    </section>
  );
}
