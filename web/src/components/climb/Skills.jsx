import { useRef, useState } from 'react';
import { BRAND, EDGES, PROGRAMMES, SKILLS } from '../../content/site.js';
import { useReveal } from './reveal.js';
import './Skills.css';

/* 5 km, as night falls: "Seven skills. One constellation." Each life skill is a star; tap one to read
   what it means and which programmes build it. The stars you've visited turn gold. */
const pos = ([, , x, y]) => ({ left: `${6 + x * 88}%`, top: `${4 + y * 84}%` });

export default function Skills() {
  const ref = useRef(null);
  const [cur, setCur] = useState(0);
  const [seen, setSeen] = useState(() => new Set([0]));
  useReveal(ref);
  const go = i => {
    const n = (i + SKILLS.length) % SKILLS.length;
    setCur(n);
    setSeen(s => new Set(s).add(n));
  };
  const [name, def] = SKILLS[cur];
  const builtIn = PROGRAMMES.filter(p => p.skills.includes(cur));

  return (
    <section className="alt night skills-s" id="skills" data-page aria-labelledby="skills-h" ref={ref}>
      <div className="wrap">
        <p className="kick rv">
          <b>5 km</b> Skills we grow
        </p>
        <h2 id="skills-h" className="rv">
          Seven skills. One <em>constellation.</em>
        </h2>
        <p className="lead rv">{BRAND.skillsLead} Tap a star.</p>
        <div className="sky2">
          <div className="fig rv">
            <svg className="lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {EDGES.map(([a, b]) => {
                const A = pos(SKILLS[a]);
                const B = pos(SKILLS[b]);
                const lit = a === cur || b === cur;
                return <line key={`${a}-${b}`} className={lit ? 'lit' : ''} x1={parseFloat(A.left)} y1={parseFloat(A.top)} x2={parseFloat(B.left)} y2={parseFloat(B.top)} vectorEffect="non-scaling-stroke" />;
              })}
            </svg>
            <ul className="stars">
              {SKILLS.map((s, i) => (
                <li key={s[0]} style={pos(s)}>
                  <button type="button" className={`node${seen.has(i) ? ' seen' : ''}`} aria-pressed={cur === i} aria-controls="skill-pop" onClick={() => go(i)}>
                    <i aria-hidden="true" />
                    <span>{s[0]}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="pop rv" id="skill-pop" aria-live="polite">
            <p className="pop-k">
              <span>
                Skill {cur + 1} of {SKILLS.length}
              </span>
              <span>
                {seen.size} of {SKILLS.length} explored
              </span>
            </p>
            <h3 key={cur} className="pop-h">
              {name}
            </h3>
            <p className="pop-d">{def}</p>
            <p className="pop-in">
              Built in
              {builtIn.map(p => (
                <span key={p.id}>{p.name}</span>
              ))}
            </p>
            <div className="pop-nx">
              <button type="button" onClick={() => go(cur - 1)}>
                <span aria-hidden="true">←</span> Previous skill
              </button>
              <button type="button" onClick={() => go(cur + 1)}>
                Next skill <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
