import { useEffect, useRef, useState } from 'react';
import { BRAND, GOOD_TO_KNOW, PROGRAMMES, SKILLS } from '../../content/site.js';
import { scrollToTarget } from '../../lib/scroll.js';
import { useReveal } from './reveal.js';
import IsleArt from './IsleArt.jsx';
import './Quests.css';

/* 2 km: "Choose your quest." Three floating islands joined by a dotted flight path, one per programme.
   Opening one sweeps a bank of cloud across the screen and reveals the programme's own sheet. */
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const PUFFS = [
  [12, 30, 70], [34, 70, 80], [58, 24, 74], [82, 62, 86], [50, 50, 96], [20, 82, 64], [90, 16, 60], [70, 90, 70],
];

/** Ask the contact form to preselect a programme (see Contact.jsx). */
const pickProgramme = id => dispatchEvent(new CustomEvent('scholaria:programme', { detail: id }));

export default function Quests() {
  const ref = useRef(null);
  const dlg = useRef(null);
  const wipe = useRef(null);
  const opener = useRef(null);
  const [open, setOpen] = useState(null);
  useReveal(ref);

  // a bank of cloud rolls over the screen; behind it, the sheet opens (or closes)
  const cloud = after => {
    if (RM()) return after();
    wipe.current.classList.add('on');
    setTimeout(() => {
      after();
      requestAnimationFrame(() => wipe.current.classList.remove('on'));
    }, 620);
  };
  const show = (p, btn) => {
    opener.current = btn;
    cloud(() => setOpen(p));
  };
  const hide = after => {
    dlg.current?.classList.add('leaving'); // the sheet fades into the cloud
    cloud(() => {
      dlg.current?.classList.remove('leaving');
      dlg.current?.close();
      after?.();
    });
  };

  useEffect(() => {
    const d = dlg.current;
    if (!open || !d) return;
    if (!d.open) d.showModal();
    d.scrollTop = 0;
    document.documentElement.classList.add('modal-open');
    const onClose = () => {
      document.documentElement.classList.remove('modal-open');
      setOpen(null);
      opener.current?.focus({ preventScroll: true });
    };
    d.addEventListener('close', onClose, { once: true });
    return () => d.removeEventListener('close', onClose);
  }, [open]);

  const enquire = p => {
    opener.current = null;
    hide(() => {
      pickProgramme(p.id);
      scrollToTarget('#contact');
    });
  };

  return (
    <section className="alt quests-s" id="programmes" data-page aria-labelledby="prog-h" ref={ref}>
      <div className="wrap">
        <p className="kick rv">
          <b>2 km</b> Programmes
        </p>
        <h2 id="prog-h" className="rv">
          Choose your <em>quest.</em>
        </h2>
        <p className="lead rv">{BRAND.programmesLead}</p>
        <div className="map">
          <svg className="path" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
            <path vectorEffect="non-scaling-stroke" d="M10 280C80 200 120 150 170 170S300 120 360 80 460 20 500 40 640 160 700 170 860 120 990 40" />
          </svg>
          <ul className="quests">
            {PROGRAMMES.map((p, i) => (
              <li key={p.id} className="isle rv" style={{ '--c': p.c }}>
                <div className="art" onClick={e => show(p, e.currentTarget.closest('.isle').querySelector('button'))} aria-hidden="true">
                  <div className="lift">
                    <span className="lvl">Quest {i + 1}</span>
                    <IsleArt obj={p.obj} isl={p.isl} />
                  </div>
                  <div className="shd" />
                </div>
                <div className="cc">
                  <h3>{p.name}</h3>
                  <p className="tag">{p.tag}</p>
                  <p className="short">{p.short}</p>
                  <button type="button" className="btn gl sm" onClick={e => show(p, e.currentTarget)} aria-haspopup="dialog">
                    Open the quest <span aria-hidden="true">→</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="wipe" ref={wipe} aria-hidden="true">
        {PUFFS.map(([x, y, s], i) => (
          <i key={i} style={{ left: `${x}%`, top: `${y}%`, width: `${s}vmax`, height: `${s}vmax`, transitionDelay: `${i * 22}ms` }} />
        ))}
      </div>

      <dialog className="sheet" ref={dlg} aria-labelledby="sheet-h" style={open ? { '--wx': open.wx, '--sink': open.ink, '--c': open.c } : undefined}>
        {open && (
          <div className="sh">
            <button type="button" className="sheet-x" onClick={() => hide()} autoFocus>
              Close <span aria-hidden="true">✕</span>
            </button>
            <div className="sheet-top">
              <div>
                <p className="sheet-k">{open.k === open.name ? 'Programme' : open.k}</p>
                <h2 id="sheet-h">{open.name}</h2>
                {open.gloss && (
                  <p className="gloss" lang="ml">
                    {open.gloss}
                  </p>
                )}
                <p className="sheet-tag">{open.tag}</p>
                <p className="sheet-lead">
                  {open.short} {open.desc}
                </p>
              </div>
              <IsleArt className="sheet-art" obj={open.obj} isl={open.isl} />
            </div>
            <div className="sheet-grid">
              <figure className="sheet-photo">
                <img src={open.photo} alt={open.photoAlt} loading="lazy" decoding="async" />
              </figure>
              <div className="sp">
                <h3>Skills it builds</h3>
                <ul className="chips">
                  {open.skills.map(i => (
                    <li key={i}>{SKILLS[i][0]}</li>
                  ))}
                </ul>
                <p className="sp-note">
                  Tap the stars in <a href="#skills" onClick={e => (e.preventDefault(), hide(() => scrollToTarget('#skills')))}>Skills we grow</a> to see what each one means.
                </p>
              </div>
            </div>
            <div className="sp">
              <h3>Good to know</h3>
              {GOOD_TO_KNOW.slice(0, 3).map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
            <div className="sheet-cta">
              <button type="button" className="btn pri" onClick={() => enquire(open)}>
                Enquire about {open.k === 'Art' ? 'The Art of Learning' : open.k} <span aria-hidden="true">✦</span>
              </button>
              <button type="button" className="btn ghost" onClick={() => hide()}>
                Back to the map
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
