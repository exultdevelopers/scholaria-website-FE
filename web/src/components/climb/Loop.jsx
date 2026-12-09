import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { LOOP, LOOPX } from '../../content/site.js';
import { useReveal } from './reveal.js';
import './Loop.css';

/* 3.5 km: "How learning feels here." The section pins while a track of four frames
   (Wonder → Explore → Make → Share) slides past, one frame per scroll. Each frame is its own page
   for the pager, so one gesture moves exactly one frame. */
export default function Loop() {
  const ref = useRef(null);
  const track = useRef(null);
  const bar = useRef(null);
  useReveal(ref);

  useEffect(() => {
    const sec = ref.current;
    const tr = track.current;
    const frames = [...tr.children];
    let centers = [];
    let top = 0;
    let span = 1;
    const measure = () => {
      top = sec.getBoundingClientRect().top + scrollY;
      span = Math.max(1, sec.offsetHeight - innerHeight);
      // where the track must sit for each frame to be centred (or for the last to end at the edge)
      const max = Math.max(0, tr.scrollWidth - tr.clientWidth);
      centers = frames.map(f => Math.min(max, Math.max(0, f.offsetLeft + f.offsetWidth / 2 - tr.clientWidth / 2)));
      update();
    };
    let last = -1;
    const update = () => {
      const p = Math.min(1, Math.max(0, (scrollY - top) / span));
      const k = p * (frames.length - 1);
      const i = Math.min(frames.length - 2, Math.floor(k));
      const x = centers[i] + (centers[i + 1] - centers[i]) * (k - i);
      tr.style.transform = `translate3d(${-x.toFixed(1)}px,0,0)`;
      bar.current.style.transform = `scaleX(${(0.25 + p * 0.75).toFixed(3)})`;
      const on = Math.round(k);
      if (on !== last) {
        frames.forEach((f, j) => f.classList.toggle('on', j === on));
        last = on;
      }
    };
    measure();
    document.fonts.ready.then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    let live = false;
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting === live) return;
      live = en.isIntersecting;
      if (live) gsap.ticker.add(update);
      else gsap.ticker.remove(update);
    });
    io.observe(sec);
    return () => {
      gsap.ticker.remove(update);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <section className="loop" id="loop" aria-labelledby="loop-h" ref={ref} style={{ '--n': LOOP.length }}>
      <div className="pin">
        <div className="wrap">
          <p className="kick rv">
            <b>3.5 km</b> The learning loop
          </p>
          <h2 id="loop-h" className="rv">
            How learning <em>feels</em> here.
          </h2>
          <div className="prog" aria-hidden="true">
            <i ref={bar} />
          </div>
        </div>
        <ol className="track" ref={track}>
          {LOOP.map(([name, , art], i) => {
            const x = LOOPX[i];
            return (
              <li key={name} className="frame" style={{ '--fc': x.c, '--fbg': x.bg }}>
                <div className="fart" aria-hidden="true">
                  <svg viewBox="0 0 150 130" dangerouslySetInnerHTML={{ __html: art.replace(/font-family="[^"]*"/, 'font-family="Inter, system-ui, sans-serif"') }} />
                </div>
                <div>
                  <b className="fstep">
                    Step {i + 1} of {LOOP.length}
                  </b>
                  <h3>{name}</h3>
                  <p>{x.p}</p>
                  <ul>
                    {x.l.map(l => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                  <p className="why">{x.w}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      {/* one page per frame, for the pager */}
      {LOOP.map(([name], i) => (
        <div key={name} className="loop-pg" style={{ '--i': i }} data-page aria-hidden="true" />
      ))}
    </section>
  );
}
