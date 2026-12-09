import { useRef, useState } from 'react';
import { BRAND, PILLARS } from '../../content/site.js';
import { useReveal } from './reveal.js';
import './WhoWeAre.css';

/* 500 m: who we are. Three trading cards, Education · Creation · Exploration. Each one flips to tell more;
   a holographic sheen follows the pointer across the front. */
function Card({ p, i }) {
  const [flipped, setFlipped] = useState(false);
  const tilt = useRef(null);
  const onMove = e => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    const el = tilt.current;
    el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    el.style.transform = `rotateY(${((x - 0.5) * 14).toFixed(2)}deg) rotateX(${((0.5 - y) * 12).toFixed(2)}deg)`;
  };
  const onLeave = () => (tilt.current.style.transform = '');
  const id = `pillar-${i}`;
  return (
    <li className="tc rv" style={{ '--c': p.c, '--g': p.g, '--gb': p.gb }} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="tl" ref={tilt}>
        <div className={`tin${flipped ? ' flipped' : ''}`}>
          <div className="face front" aria-hidden={flipped} inert={flipped || undefined}>
            <span className="tbar">
              <b>{p.n}</b>
              <small>{p.v}</small>
            </span>
            <span className="win" aria-hidden="true">
              <svg viewBox="0 0 160 112" dangerouslySetInnerHTML={{ __html: p.art }} />
            </span>
            <span className="pow">{p.pow}</span>
          </div>
          <div className="face back" id={id} aria-hidden={!flipped} inert={!flipped || undefined}>
            <span className="bh">{p.n}</span>
            <span className="bp">{p.back}</span>
            <ul className="bl">
              {p.list.map(l => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <button type="button" className="flip" aria-pressed={flipped} aria-controls={id} onClick={() => setFlipped(f => !f)}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M4 8a6 6 0 0 1 10.5-3.5L16 6M16 2v4h-4M16 12a6 6 0 0 1-10.5 3.5L4 14m0 4v-4h4" />
        </svg>
        {flipped ? 'Flip back' : `More about ${p.n.toLowerCase()}`}
      </button>
    </li>
  );
}

export default function WhoWeAre() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <section className="alt who" id="us" data-page aria-labelledby="us-h" ref={ref}>
      <div className="wrap">
        <div className="who-copy">
          <p className="kick rv">
            <b>500 m</b> Who we are
          </p>
          <h2 id="us-h" className="rv" dangerouslySetInnerHTML={{ __html: BRAND.about.h }} />
          <p className="lead rv">{BRAND.about.lead}</p>
        </div>
        <ul className="deck" data-hscroll>
          {PILLARS.map((p, i) => (
            <Card key={p.n} p={p} i={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
