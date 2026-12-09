import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { STATS } from '../../content/site.js';
import { useReveal } from './reveal.js';
import './Stats.css';

/* 1.2 km: altitude check. The numbers count up as they arrive; curiosity is an endless loop. */
const INF = 'M50 25C40 8 18 8 18 25S40 42 50 25 82 8 82 25 60 42 50 25Z';

export default function Stats() {
  const ref = useRef(null);
  useReveal(ref);
  useGSAP(
    () => {
      const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
      ref.current.querySelectorAll('[data-to]').forEach(el => {
        const to = +el.dataset.to;
        if (RM) return;
        const o = { v: 0 };
        el.textContent = '0';
        gsap.to(o, {
          v: to,
          duration: 1.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          onUpdate: () => (el.textContent = Math.round(o.v)),
        });
      });
    },
    { scope: ref }
  );
  return (
    <section className="alt stats-s" id="check" data-page aria-labelledby="check-h" ref={ref}>
      <div className="wrap">
        <p className="kick rv">
          <b>1.2 km</b> Altitude check
        </p>
        <h2 id="check-h" className="rv">
          Every big climb starts <em>small.</em>
        </h2>
        <ul className="stats">
          {STATS.map(s => (
            <li key={s.label} className="stat glass rv">
              {Number.isFinite(s.n) ? (
                <p className="num">
                  <span className="sr-only">
                    {s.n}
                    {s.suf}
                  </span>
                  <span aria-hidden="true">
                    <span data-to={s.n}>{s.n}</span>
                    {s.suf}
                  </span>
                </p>
              ) : (
                <p className="num">
                  <span className="sr-only">Infinite</span>
                  <svg viewBox="0 0 100 50" aria-hidden="true">
                    <path className="base" d={INF} />
                    <path className="run" d={INF} />
                  </svg>
                </p>
              )}
              <p className="stat-l">
                {s.label}
                <small>{s.sub}</small>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
