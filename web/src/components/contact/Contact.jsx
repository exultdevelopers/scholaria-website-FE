import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { BRAND, CONTACT, CONTACT_HEAD, FAQ_HEAD, FOOTER, GOOD_TO_KNOW, NAV, POSTCARD, POSTCARD_TO, PROGRAMMES, SPECTRUM, WHATSAPP } from '../../content/site.js';
import { scrollToTarget } from '../../lib/scroll.js';
import './Contact.css';
import MotionToggle from '../MotionToggle.jsx';

/**
 * Contact: the day ends with the visitor sending Scholaria a postcard.
 * Typing appears in handwriting, like the children's notes. "Send" delivers it by email through FormSubmit
 * (a free form-to-email service), postmarks the card and sends it flying. WhatsApp is offered alongside.
 */
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const EMAIL = CONTACT.find(c => c.k === 'email');

const ICONS = {
  call: <path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z" fill="currentColor" />,
  email: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </>
  ),
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" />
    </>
  ),
  youtube: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M10 9.2v5.6l5-2.8z" fill="currentColor" />
    </>
  ),
};
const Icon = ({ k }) => (
  <svg viewBox="0 0 24 24" className="ct-ico" aria-hidden="true">
    {ICONS[k]}
  </svg>
);

function Postmark({ className, center = 'EDUZONE' }) {
  return (
    <svg viewBox="0 0 220 120" className={className} aria-hidden="true">
      <defs>
        <path id={`ring-${className}`} d="M60 60m-42 0a42 42 0 1 1 84 0a42 42 0 1 1-84 0" />
      </defs>
      <circle cx="60" cy="60" r="50" />
      <circle cx="60" cy="60" r="33" />
      <text>
        <textPath href={`#ring-${className}`}>BUILDING SCHOLARS OF THE FUTURE · </textPath>
      </text>
      <text x="60" y="64" textAnchor="middle" className="pm-c">
        {center}
      </text>
      {[30, 46, 62, 78, 94].map(y => (
        <path key={y} d={`M118 ${y}c12-6 22 6 34 0s22 6 34 0s22 6 30 0`} />
      ))}
    </svg>
  );
}

export default function Contact() {
  const card = useRef(null);
  const sentMark = useRef(null);
  const msgRef = useRef(null);
  const [msg, setMsg] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [picked, setPicked] = useState([]);
  const [reach, setReach] = useState('');
  const [honey, setHoney] = useState(''); // a field only bots fill in
  const [note, setNote] = useState('');
  const [noteKind, setNoteKind] = useState('');
  const [sending, setSending] = useState(false);
  const [invalid, setInvalid] = useState(''); // which field the current error is about
  const reachRef = useRef(null);
  const say = (text, kind = '') => {
    setNote(text);
    setNoteKind(kind);
  };

  // the postcard leans gently towards the pointer
  const onMove = e => {
    if (e.pointerType !== 'mouse' || RM()) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.current.style.setProperty('--ry', `${(x * 6).toFixed(2)}deg`);
    card.current.style.setProperty('--rx', `${(-y * 5).toFixed(2)}deg`);
  };
  const onLeave = () => {
    card.current.style.setProperty('--ry', '0deg');
    card.current.style.setProperty('--rx', '0deg');
  };

  const toggle = id => setPicked(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id]));

  const compose = () => {
    const interest = PROGRAMMES.filter(p => picked.includes(p.id)).map(p => p.name);
    return [
      POSTCARD.dear,
      '',
      msg.trim(),
      '',
      interest.length ? `Curious about: ${interest.join(', ')}` : '',
      age.trim() ? `Child's age: ${age.trim()}` : '',
      name.trim() ? `— ${name.trim()}` : '',
      reach.trim() ? `Reach me at: ${reach.trim()}` : '',
    ]
      .filter((l, i, a) => l || (a[i - 1] && i < a.length - 1))
      .join('\n');
  };

  const shake = (text, field) => {
    say(text, 'error'); // a field to fix (no fallback link: that's only for when sending fails)
    setInvalid(field?.id || '');
    gsap.fromTo(card.current, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1.2, 0.3)' });
    field?.focus();
  };

  // the postcard is stamped and flies off, then a fresh one floats back
  const flyAway = () => {
    if (RM()) return;
    const tl = gsap.timeline();
    tl.fromTo(sentMark.current, { autoAlpha: 0, scale: 1.8, rotation: -30 }, { autoAlpha: 1, scale: 1, rotation: -14, duration: 0.35, ease: 'back.out(2)' })
      .to(card.current, { x: '55vw', y: '-70vh', rotation: 18, scale: 0.5, autoAlpha: 0, duration: 1.1, ease: 'power2.in', delay: 0.45 })
      .set(card.current, { x: 0, y: 80, rotation: 0, scale: 1 })
      .set(sentMark.current, { autoAlpha: 0 })
      .to(card.current, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'power3.out', delay: 0.3 });
  };

  const subject = () => `A postcard to Scholaria${name.trim() ? ' from ' + name.trim() : ''}`;
  const mailtoHref = () => `mailto:${POSTCARD_TO}?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(compose())}`;

  const send = async (e, via = 'mail') => {
    e.preventDefault();
    if (sending) return;
    setInvalid('');
    if (!msg.trim()) return shake(POSTCARD.empty, msgRef.current);

    if (via === 'whatsapp') {
      // opened inside the click, so browsers allow it
      window.open(`https://wa.me/${WHATSAPP.number}?text=${encodeURIComponent(compose())}`, '_blank', 'noopener');
      say('');
      return flyAway();
    }

    if (!reach.trim()) return shake(POSTCARD.needReach, reachRef.current);
    if (honey) return say(POSTCARD.sent, 'ok'); // a bot: pretend all went well

    setSending(true);
    say(POSTCARD.sending);
    const interest = PROGRAMMES.filter(p => picked.includes(p.id)).map(p => p.name);
    const isEmail = /\S+@\S+\.\S+/.test(reach.trim());
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${POSTCARD_TO}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: subject(),
          _template: 'box',
          _captcha: 'false',
          ...(isEmail ? { _replyto: reach.trim() } : {}),
          Name: name.trim() || '(not given)',
          'Reach at': reach.trim(),
          "Child's age": age.trim() || '–',
          'Curious about': interest.join(', ') || '–',
          Message: msg.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && String(data.success) === 'true') {
        say(POSTCARD.sent, 'ok');
        setMsg('');
        setPicked([]);
        flyAway();
      } else if (/activat/i.test(data.message || '')) {
        say(POSTCARD.activate, 'info');
      } else {
        say(POSTCARD.failed, 'fail');
      }
    } catch {
      say(POSTCARD.failed, 'fail');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="ct" id="contact" data-page aria-labelledby="ct-h">
      <div className="ct-in">
        <div className="ct-copy">
          <p className="ct-kick">{CONTACT_HEAD.kick}</p>
          <h2 id="ct-h" dangerouslySetInnerHTML={{ __html: CONTACT_HEAD.h }} />
          <p className="ct-lead">{CONTACT_HEAD.lead}</p>
          <ul className="ct-ways">
            {CONTACT.map(c => (
              <li key={c.k}>
                <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" style={{ '--c': c.color }}>
                  <Icon k={c.k} />
                  <span>
                    <b>{c.label}</b>
                    {c.value}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="ct-desk" onPointerMove={onMove} onPointerLeave={onLeave}>
          <form className="pcard" ref={card} onSubmit={send} aria-label="Send Scholaria a postcard" noValidate>
            {/* the message side */}
            <div className="pcard-msg">
              <label className="pcard-dear" htmlFor="pc-msg">
                {POSTCARD.dear}
              </label>
              <textarea
                id="pc-msg"
                required
                aria-invalid={invalid === 'pc-msg' || undefined}
                aria-describedby={invalid === 'pc-msg' ? 'ct-note' : undefined} ref={msgRef} value={msg} onChange={e => setMsg(e.target.value)} placeholder={POSTCARD.placeholder} rows={4} maxLength={1200} />
              <div className="pcard-curious">
                <span>{POSTCARD.curious}</span>
                {PROGRAMMES.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={picked.includes(p.id)}
                    style={{ '--c': SPECTRUM[p.skills[0]] }}
                    onClick={() => toggle(p.id)}
                  >
                    {p.short || p.name}
                  </button>
                ))}
              </div>
              <div className="pcard-sign">
                <label className="pcard-lab" htmlFor="pc-name">
                  from
                </label>
                <input id="pc-name" value={name} onChange={e => setName(e.target.value)} placeholder={POSTCARD.from} autoComplete="name" maxLength={80} />
                <label className="pcard-lab" htmlFor="pc-age">
                  age
                </label>
                <input id="pc-age" className="pcard-age" value={age} onChange={e => setAge(e.target.value)} placeholder={POSTCARD.age} maxLength={20} />
              </div>
              <div className="pcard-sign pcard-reach">
                <label className="pcard-lab" htmlFor="pc-reach">
                  reply to
                </label>
                <input
                  id="pc-reach"
                  ref={reachRef}
                  required
                  aria-invalid={invalid === 'pc-reach' || undefined}
                  aria-describedby={invalid === 'pc-reach' ? 'ct-note' : 'pc-reach-hint'} value={reach} onChange={e => setReach(e.target.value)} placeholder={POSTCARD.reach} autoComplete="email" maxLength={120} />
              </div>
              <span id="pc-reach-hint" className="sr-only">
                A phone number or email address, so Scholaria can reply.
              </span>
              <input className="pcard-honey" type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" value={honey} onChange={e => setHoney(e.target.value)} />
            </div>

            {/* the address side */}
            <div className="pcard-addr">
              <div className="pcard-stamp" aria-hidden="true">
                <span className="stamp-edge" />
                <span className="stamp-art">
                  <i className="stamp-val">∞</i>
                  <svg viewBox="0 0 60 50" className="stamp-prism">
                    <path d="M2 34L22 26" stroke="#fff" strokeWidth="2" />
                    <path d="M30 8L44 40H16z" fill="rgba(255,255,255,.25)" stroke="#fff" strokeWidth="1.5" />
                    {SPECTRUM.map((c, k) => (
                      <path key={c} d={`M37 24L60 ${16 + k * 4}`} stroke={c} strokeWidth="2.4" />
                    ))}
                  </svg>
                  <i className="stamp-name">{BRAND.wordmark}</i>
                </span>
              </div>
              <Postmark className="pcard-pm" />
              <div className="pcard-sent" ref={sentMark} aria-hidden="true">
                <Postmark className="pcard-pm2" center="SENT ✓" />
              </div>
              <p className="pcard-to">To,</p>
              <ul className="pcard-lines">
                <li className="pcard-name">{POSTCARD.to}</li>
                {CONTACT.map(c => (
                  <li key={c.k}>
                    <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                      <Icon k={c.k} />
                      {c.value}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="pcard-actions">
                <button type="submit" className="pcard-send" disabled={sending} aria-busy={sending}>
                  {sending ? POSTCARD.sending : POSTCARD.send} {!sending && <span aria-hidden="true">→</span>}
                </button>
                <button type="button" className="pcard-wa" onClick={e => send(e, 'whatsapp')}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l4.8-1.3A9.5 9.5 0 1 0 12 2.5zm0 17.3a7.8 7.8 0 0 1-4-1.1l-.3-.2-2.8.8.8-2.8-.2-.3A7.8 7.8 0 1 1 12 19.8zm4.3-5.8c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.7.9-.3.2-.5.1a6.4 6.4 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.7c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.8 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .2-1.2c-.1-.1-.2-.2-.4-.3z" fill="currentColor" />
                  </svg>
                  {WHATSAPP.label}
                </button>
              </div>
            </div>
          </form>
          <p id="ct-note" className={`ct-note ${noteKind}`} role="status">
            {note}
            {noteKind === 'fail' && (
              <>
                {' '}
                <a href={mailtoHref()}>{POSTCARD_TO}</a>
              </>
            )}
          </p>
        </div>
      </div>

      <div className="ct-faq">
        <h3>{FAQ_HEAD}</h3>
        <div className="ct-faq-list">
          {GOOD_TO_KNOW.map(([q, a], i) => (
            <details key={q} open={i === 0}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>

      <footer className="ct-foot">
        <a className="ct-wm" href="#top" onClick={e => (e.preventDefault(), scrollToTarget('#top'))}>
          {BRAND.wordmark}
          <span>{BRAND.sub}</span>
        </a>
        <nav aria-label="Footer">
          {NAV.map(n => (
            <a key={n.href} href={n.href} onClick={e => (e.preventDefault(), scrollToTarget(n.href))}>
              {n.label}
            </a>
          ))}
        </nav>
        <MotionToggle className="foot-motion" />
        <p>
          {BRAND.pillars.join(' · ')}
          <br />
          {FOOTER.copy}
          <br />
          <span className="ct-credit">
            {FOOTER.credit} <b>{FOOTER.by}</b>
          </span>
        </p>
      </footer>
    </section>
  );
}
