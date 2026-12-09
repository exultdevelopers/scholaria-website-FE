import { useEffect, useRef } from 'react';
import { PROGRAMMES, SCRAPBOOK, SKILLS, SPECTRUM } from '../../content/site.js';
import { scrollToTarget } from '../../lib/scroll.js';
import './Scrapbook.css';

/**
 * The programmes scrapbook. A real 3D book made of leaves (each with a front and a back face) that turn
 * around the spine. `spread` = -1 closed, 0..n-1 the programme shown.
 *
 * Desktop (two pages per spread):
 *   leaf 0      front: cover            back: programme 0, left page
 *   leaf i      front: programme i-1,   back: programme i, left page
 *               right page
 *   under all   right page of the last programme
 * Phone (one page at a time): leaf 0 is the cover, leaf i+1 is programme i (photo and text on one page).
 * A leaf is turned once spread >= its index.
 */
const pad = v => String(v).padStart(2, '0');

function Doodle({ kind, className }) {
  const d = {
    sprout: 'M30 58c0-14 0-22 0-30M30 34c-10 0-17-6-18-16 10 0 17 6 18 16zM30 28c2-11 10-17 21-16-1 11-9 17-21 16z',
    heart: 'M30 52C16 43 9 35 12 26c3-8 13-8 18-1 5-7 15-7 18 1 3 9-4 17-18 26z',
    brush: 'M14 50c6 0 9-4 10-9l22-25c2-2 5-2 6 0s1 4-1 6L27 44c-4 2-6 6-13 6zM24 41l6 6',
    star: 'M30 10l5 13 14 1-11 9 4 14-12-8-12 8 4-14-11-9 14-1z',
    arrow: 'M8 40c12-14 26-20 44-18M44 14l9 8-11 6',
    swirl: 'M30 30c0-4 6-4 6 0 0 7-12 7-12-1 0-10 18-10 18 2 0 14-24 14-24-2',
  }[kind];
  return (
    <svg viewBox="0 0 60 60" className={`sb-doodle ${className || ''}`} aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Stickers({ p }) {
  return (
    <ul className="sb-stickers" aria-label="Skills it builds">
      {p.skills.map((k, j) => (
        <li key={k} style={{ '--c': SPECTRUM[k], '--r': `${((j * 37) % 11) - 5}deg` }}>
          {SKILLS[k][0]}
        </li>
      ))}
    </ul>
  );
}

function Cta({ p, live }) {
  return (
    <a
      className="sb-ticket"
      href="#contact"
      tabIndex={-1}
      onClick={e => {
        e.preventDefault();
        scrollToTarget('#contact');
      }}
    >
      <span>Enquire about {p.short || p.name}</span>
      <b aria-hidden="true">→</b>
    </a>
  );
}

function Cover() {
  return (
    <div className="sb-cover">
      <span className="sb-ribbon" aria-hidden="true">
        {SPECTRUM.map(c => (
          <i key={c} style={{ background: c }} />
        ))}
      </span>
      <div className="sb-label">
        <span className="sb-tape" />
        <p className="sb-label-t">{SCRAPBOOK.title}</p>
        <p className="sb-label-s">{SCRAPBOOK.sub}</p>
      </div>
      <p className="sb-stamp">{SCRAPBOOK.count}</p>
      <Doodle kind="star" className="sb-cover-star" />
    </div>
  );
}

function LeftPage({ p }) {
  return (
    <div className="sb-page sb-left">
      <figure className="sb-polaroid">
        <span className="sb-tape" />
        <img src={p.photo} alt={`${p.name}: children in a session`} draggable="false" decoding="async" />
        <figcaption>{p.note}</figcaption>
      </figure>
      <Doodle kind={p.doodle} className="sb-d1" />
      <Doodle kind="arrow" className="sb-d2" />
      <Stickers p={p} />
    </div>
  );
}

function RightPage({ p, i, live }) {
  return (
    <div className="sb-page sb-right" style={{ '--hl': SPECTRUM[p.skills[0]] }}>
      <p className="sb-chapter">chapter {pad(i + 1)}</p>
      <h3 className="sb-title">
        <span>{p.name}</span>
      </h3>
      {p.short && <p className="sb-short">({p.short})</p>}
      {p.gloss && (
        <p className="sb-gloss" lang="ml">
          {p.gloss}
        </p>
      )}
      <p className="sb-tag">{p.tagline}</p>
      <div className="sb-card">
        <span className="sb-tape" />
        <p>{p.desc}</p>
      </div>
      <Cta p={p} live={live} />
      <Doodle kind={i % 2 ? 'swirl' : 'star'} className="sb-d3" />
      <span className="sb-pno">{(i + 1) * 2}</span>
    </div>
  );
}

/** phones: the whole programme on one page */
function SinglePage({ p, i, live }) {
  return (
    <div className="sb-page sb-single" style={{ '--hl': SPECTRUM[p.skills[0]] }}>
      <p className="sb-chapter">chapter {pad(i + 1)}</p>
      <figure className="sb-polaroid">
        <span className="sb-tape" />
        <img src={p.photo} alt={`${p.name}: children in a session`} draggable="false" decoding="async" />
        <figcaption>{p.note}</figcaption>
      </figure>
      <h3 className="sb-title">
        <span>{p.name}</span>
      </h3>
      <p className="sb-tag">{p.tagline}</p>
      <p className="sb-desc">{p.desc}</p>
      <Stickers p={p} />
      <Cta p={p} live={live} />
    </div>
  );
}

export default function Scrapbook({ spread, show, narrow }) {
  const leaves = useRef([]);
  const prev = useRef(spread);

  // a leaf that is turning goes on top of everything until it lands
  useEffect(() => {
    const from = prev.current;
    prev.current = spread;
    const timers = [];
    leaves.current.forEach((el, j) => {
      if (!el) return;
      const turned = spread >= j;
      const settled = turned ? 10 + j : 10 - j;
      const moving = from >= j !== turned;
      if (moving) {
        el.style.zIndex = 40;
        timers.push(setTimeout(() => (el.style.zIndex = settled), 1250));
      } else el.style.zIndex = settled;
    });
    return () => timers.forEach(clearTimeout);
  }, [spread, narrow]);

  const n = PROGRAMMES.length;
  const leafCount = narrow ? n + 1 : n;
  const cls = `sb${show ? ' show' : ''}${spread < 0 ? ' closed' : ''}${narrow ? ' narrow' : ''}`;

  return (
    <div className={cls} aria-hidden="true">
      <div className="sb-book">
        {!narrow && (
          <>
            <div className="sb-base sb-base-l">
              <div className="sb-page sb-endpaper" />
            </div>
            <div className="sb-base sb-base-r">
              <RightPage p={PROGRAMMES[n - 1]} i={n - 1} live={show && spread === n - 1} />
            </div>
          </>
        )}
        {Array.from({ length: leafCount }, (_, j) => {
          const turned = spread >= j;
          let front;
          let back;
          if (narrow) {
            front = j === 0 ? <Cover /> : <SinglePage p={PROGRAMMES[j - 1]} i={j - 1} live={show && spread === j - 1} />;
            back = <div className="sb-page sb-endpaper" />;
          } else {
            front = j === 0 ? <Cover /> : <RightPage p={PROGRAMMES[j - 1]} i={j - 1} live={show && spread === j - 1} />;
            back = <LeftPage p={PROGRAMMES[j]} />;
          }
          return (
            <div className={`sb-leaf${turned ? ' turned' : ''}`} key={`${narrow}-${j}`} ref={el => (leaves.current[j] = el)}>
              <div className="sb-face sb-front">{front}</div>
              <div className="sb-face sb-back">{back}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
