import { NOTES, NOTES_HEAD, PRISM_HEADS, PROGRAMMES, SKILLS, ABOUT } from '../content/site.js';

/* Complete text versions of the pinned, scroll-driven sections, for screen readers (WCAG 1.3.1 / 1.3.2).
   Sighted visitors see the animated stages; assistive technology reads these, in order, instead.
   The visual-only layers they stand in for are aria-hidden. */
const strip = html => html.replace(/<[^>]+>/g, '');
const plain = text => text.replace(/\{(heart|smile)\}/g, '').replace(/\s+/g, ' ').trim();

export function NotesText() {
  return (
    <div className="sr-only">
      <h2 id="notes-h">{strip(NOTES_HEAD.h)}</h2>
      <p>{NOTES_HEAD.kick}</p>
      <ul>
        {NOTES.map(n => (
          <li key={n.id}>
            <blockquote lang={n.lang || 'en'}>{n.kind === 'photo' ? n.original : plain(n.text)}</blockquote>
            {n.kind === 'photo' && <p>Translation: {n.pull}</p>}
            <p>
              {n.who}. {n.via}.
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProgrammesText() {
  return (
    <div className="sr-only">
      <h2 id="prog-h">
        {PRISM_HEADS[0].kick} {strip(PRISM_HEADS[0].h)}
      </h2>
      <p>{PRISM_HEADS[0].lead}</p>
      <p>
        {strip(PRISM_HEADS[1].h)} {PRISM_HEADS[1].lead} The seven skills: {SKILLS.map(s => s[0]).join(', ')}.
      </p>
      <h3>Our programmes</h3>
      {PROGRAMMES.map(p => (
        <article key={p.id}>
          <h4>
            {p.name}
            {p.short ? ` (${p.short})` : ''}
          </h4>
          <p>{p.tagline}</p>
          <p>{p.desc}</p>
          <p>Skills it builds: {p.skills.map(k => SKILLS[k][0]).join(', ')}.</p>
        </article>
      ))}
    </div>
  );
}

export function AboutText() {
  const [who, values, sofar] = ABOUT;
  return (
    <div className="sr-only">
      <h2 id="about-h">
        {who.kick}: {strip(who.h)}
      </h2>
      <p>{who.lead}</p>
      <h3>{values.kick}</h3>
      <ul>
        {values.pillars.map(([verb, noun, line]) => (
          <li key={noun}>
            {noun} ({verb}): {line}
          </li>
        ))}
      </ul>
      <h3>
        {sofar.kick}: {strip(sofar.h)}
      </h3>
      <ul>
        {sofar.stats.map(([v, label]) => (
          <li key={label}>
            {v === '∞' ? 'Endless' : v} {label.toLowerCase()}
          </li>
        ))}
      </ul>
    </div>
  );
}
