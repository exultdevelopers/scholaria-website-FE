import { useRef } from 'react';
import { VOICES } from '../../content/site.js';
import { useReveal } from './reveal.js';
import './Voices.css';

/* 8 km, among the stars: "Their words." What our scholars wrote after class, in their own words:
   messages from the class groups, and two handwritten notes (in Malayalam, translated). */
export default function Voices() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <section className="alt night voices" id="stories" data-page aria-labelledby="stories-h" ref={ref}>
      <div className="wrap">
        <p className="kick rv">
          <b>8 km</b> Their words
        </p>
        <h2 id="stories-h" className="rv">
          Curious why? <em>Ask them.</em>
        </h2>
        <p className="lead rv">Notes our scholars wrote after class, in their own words.</p>
        <ul className="posts" data-hscroll tabIndex={0} aria-label="Notes from our scholars">
          {VOICES.map(v => (
            <li key={v.id} className={`post glass rv${v.photo ? ' has-photo' : ''}${v.text.length < 40 ? ' short' : ''}`} style={{ '--r': `${v.r}deg` }}>
              <figure>
                {v.photo && (
                  <img className="note-img" src={v.photo} width={v.w} height={v.h} alt="" loading="lazy" decoding="async" />
                )}
                {v.photo && (
                  <blockquote className="sr-only" lang={v.lang}>
                    {v.original}
                  </blockquote>
                )}
                <blockquote>
                  {v.photo && <span className="sr-only">Translation: </span>}
                  <p>“{v.text}”</p>
                </blockquote>
                <figcaption>
                  <b>{v.who}</b>
                  <span>{v.via}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
